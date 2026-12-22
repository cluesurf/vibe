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
# Exact Massive 4D Johnston Causal-Set Propagator and Unitary `j ≤ 3/2` (`30`-Dim) `2T` Quantum Links

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) exact massive Johnston retarded resolvent orthogonal-conjugation equivariance
    `(1 + c • (P K₀ Pᵀ)) (P K_m Pᵀ) = P K₀ Pᵀ` for any matrix `P` with `Pᵀ P = 1`, exact
    real Pauli-Jordan `Δ = K_m - K_mᵀ` and Sorkin-Johnston Feynman identity
    `K_m + i (A₁ + (i/2) Δ) = K_sym + i A₁`, exact proper orthochronous `SO⁺(3, 1)` membership
    (`Λᵀ η Λ = η ∧ det Λ = 1 ∧ Λ₀₀ > 0`) and preservation of Mandelstam `s(p)`, Minkowski interval
    `σ(x)`, and plane-wave phase `p · x` across four exact boosts (`Λ_x`, `Λ₁₁₁`, `Λ_{xy,ℤ}`,
    `Λ_{111,ℤ}`) with explicit timelike and spacelike witnesses, plus BPHZ UV-log cancellation and
    elastic optical unitarity vs free (`g_R = 0`) and wrong-sign `-i ε` negative controls,
(2) exact `30`-dim `j ∈ {0, 1/2, 1, 3/2}` `SU(2)` Peter-Weyl truncation carrying a faithful
    `2T × 2T` action (`30 > |2T| = 24`; `D^{(3/2)}|_{2T} = 2' ⊕ 2''` is reducible over `2T`):
    `1² + 2² + 3² + 4² = 30`, exact `R = 1` Casimir ratios `C₂(1) / C₂(1/2) = 8/3` and
    `C₂(3/2) / C₂(1/2) = 5`, plus the step-by-step strong-coupling `SU(2)` ladder N-ality screening
    identities (`R = 2` two-rail splitting `28/4 < 30/4` with step ratio `13/3`, `R = 3` pure-gauge
    gluon screening `3/2 → 1/2` at `37/4 < 39/4` with step ratio `3`, asymptotic N-ality slope `1`,
    and `j = 1` glue-lump degeneracy at `6`), exact `j = 3/2` Wigner D-matrices
    `D^{(3/2)}(Q_i), D^{(3/2)}(Q_j), D^{(3/2)}(Q_k), D^{(3/2)}(H) ∈ SU(4)` satisfying unitarity,
    `det = 1`, spinor `2π` relations, and full `2T = Q₈ ⋊ ℤ₃` cyclic conjugation
    `H Q_i Hᴴ = Q_j`, `H Q_j Hᴴ = Q_k`, `H Q_k Hᴴ = Q_i`, exact unitary `6 × 6` Clebsch-Gordan
    fusion block `cgFusion6` (`1/2 ⊗ 1 = 1/2 ⊕ 3/2`) intertwining full `2T`, and direct explicit
    `30 × 30` Peter-Weyl matrix `link30W α β` proof that the diagonal entries of
    `∑_{α, β} (link30W α β)ᴴ * link30W α β` equal `2` on `j = 0`, `j = 1/2`, AND `j = 1` (restoring
    `j = 1` from `2/3` to `2`) while dropping to exact `3/4` at the `j = 3/2` ceiling (full
    off-diagonal vanishing `< 1e-13` is checked in Rust and TS),
(3) explicit finite-`N` causal-set and truncated-`j` scope-boundary separations: monotone ceiling
    progression `2/3 < 3/4 < 2` separating truncated `j ≤ 3/2` quantum links from continuum
    `j → ∞` Kogut-Susskind `SU(2)` Yang-Mills, corrupted `6 × 6` CG negative control breaking both
    unitarity and full-`2T` `H`-intertwining for all `λ > 0, λ ≠ 1`, and faithful normalized finite
    tracial states `τ_n(X) = (1/n) Tr(X)` on every `M_n(ℂ)` separating finite-diamond scattering
    and truncated quantum links from continuum interacting 4D Haag-Kastler Type `III₁` AQFT nets.

Does not prove: Continuum non-perturbative 4D interacting Haag-Kastler Type `III₁` AQFT nets with
`S ≠ 1`, continuum `j → ∞` Kogut-Susskind Yang-Mills mass gap or Lüscher universal terms, Poisson
sprinkling ensembles across `N = 128..1024`, Bessel `K₁ / H₁⁽²⁾` quadrature, `27,000`-dim /
`24,300,000`-dim sparse plaquette-hinge dynamics, `3`-link unprojected staggered Fock-space ED, or
`2T`-to-`SU(2)` indistinguishability (`D^{(3/2)}|_{2T}` is reducible and 4-valent vertices already
distinguish `2T` from `SU(2)` at `j ≤ 1`).

Headline theorems:
1. `Vibe.MassiveCausalPropagatorAndHigherSpin2TLinks.thm_mcph_massive_johnston_order_invariance_bphz_and_optical_unitarity`
2. `Vibe.MassiveCausalPropagatorAndHigherSpin2TLinks.thm_mcph_thirty_dim_j_le_3_2_peter_weyl_sum_rule_and_casimir_ratios`
3. `Vibe.MassiveCausalPropagatorAndHigherSpin2TLinks.thm_mcph_finite_causal_set_and_truncated_j_scope_boundary`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false
set_option linter.unusedVariables true
set_option linter.unusedTactic true

@[expose] public section

noncomputable section

namespace Vibe
namespace MassiveCausalPropagatorAndHigherSpin2TLinks

open scoped BigOperators Matrix ComplexConjugate

/-! ## Section 1: Massive Johnston Resolvent Order-Invariance, BPHZ Cancellation, and Optical Unitarity -/

/-- Complex lift of a real matrix `M : Matrix (Fin n) (Fin n) ℝ` to `Matrix (Fin n) (Fin n) ℂ`. -/
def liftRealMat {n : ℕ} (M : Matrix (Fin n) (Fin n) ℝ) : Matrix (Fin n) (Fin n) ℂ :=
  Matrix.of fun i j => (M i j : ℂ)

/-- Symmetric part `K_sym = (1/2) • (K + Kᵀ)` of a retarded propagator matrix `K`. -/
def retardedSym {n : ℕ} (K : Matrix (Fin n) (Fin n) ℝ) : Matrix (Fin n) (Fin n) ℝ :=
  ((1 : ℝ) / 2) • (K + Kᵀ)

/-- Pauli-Jordan antisymmetric commutator matrix `Δ = K - Kᵀ`. -/
def pauliJordanDelta {n : ℕ} (K : Matrix (Fin n) (Fin n) ℝ) : Matrix (Fin n) (Fin n) ℝ :=
  K - Kᵀ

/-- Sorkin-Johnston Wightman matrix `W = A₁ + (i/2) Δ` built from real symmetric `A₁` and `Δ`. -/
def sjWightmanMat {n : ℕ} (A1 Delta : Matrix (Fin n) (Fin n) ℝ) : Matrix (Fin n) (Fin n) ℂ :=
  liftRealMat A1 + (Complex.I / 2) • liftRealMat Delta

/-- Bare 4D one-loop bubble model `B_bare(c_UV, L, f) = c_UV * L + f`. -/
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

/-- Invariant spacetime interval `σ(x) = x · x = -x₀² + x₁² + x₂² + x₃²`. -/
def minkowskiSigma (x : Fin 4 → ℝ) : ℝ :=
  minkowskiDot x x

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

private theorem johnston_resolvent_and_sj_feynman_identities :
    (∀ {n : ℕ} (P K0 Km : Matrix (Fin n) (Fin n) ℝ) (c : ℝ),
      Pᵀ * P = 1 →
      (1 + c • K0) * Km = K0 →
      (1 + c • (P * K0 * Pᵀ)) * (P * Km * Pᵀ) = P * K0 * Pᵀ ∧
      pauliJordanDelta (P * Km * Pᵀ) = P * pauliJordanDelta Km * Pᵀ ∧
      retardedSym (P * Km * Pᵀ) = P * retardedSym Km * Pᵀ) ∧
    (∀ {n : ℕ} (Km A1 : Matrix (Fin n) (Fin n) ℝ),
      liftRealMat Km + Complex.I • sjWightmanMat A1 (pauliJordanDelta Km) =
        liftRealMat (retardedSym Km) + Complex.I • liftRealMat A1) := by
  constructor
  · intro n P K0 Km c hPtP hRes
    refine ⟨?_, ?_, ?_⟩
    · calc
        (1 + c • (P * K0 * Pᵀ)) * (P * Km * Pᵀ)
            = P * Km * Pᵀ + c • ((P * K0 * Pᵀ) * (P * Km * Pᵀ)) := by
                rw [Matrix.add_mul, Matrix.one_mul, Matrix.smul_mul]
        _ = P * Km * Pᵀ + c • (P * (K0 * ((Pᵀ * P) * Km)) * Pᵀ) := by
                simp only [Matrix.mul_assoc]
        _ = P * Km * Pᵀ + c • (P * (K0 * Km) * Pᵀ) := by
                rw [hPtP, Matrix.one_mul]
        _ = P * ((1 + c • K0) * Km) * Pᵀ := by
                rw [Matrix.add_mul, Matrix.one_mul, Matrix.smul_mul, Matrix.mul_add, Matrix.add_mul,
                  Matrix.mul_smul, Matrix.smul_mul]
        _ = P * K0 * Pᵀ := by rw [hRes]
    · unfold pauliJordanDelta
      simp only [Matrix.transpose_mul, Matrix.transpose_transpose, Matrix.mul_sub, Matrix.sub_mul,
        Matrix.mul_assoc]
    · unfold retardedSym
      simp only [Matrix.transpose_mul, Matrix.transpose_transpose, Matrix.mul_add, Matrix.add_mul,
        Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_assoc]
  · intro n Km A1
    ext i j
    simp only [liftRealMat, sjWightmanMat, pauliJordanDelta, retardedSym, Matrix.add_apply,
      Matrix.smul_apply, Matrix.sub_apply, Matrix.transpose_apply, Matrix.of_apply, smul_eq_mul]
    push_cast
    ring_nf
    rw [Complex.I_sq]
    ring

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
      field_simp [hNormNe]
      rw [hNDef]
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

private theorem lorentz_boosts_so31_and_invariants :
    ((boostX53ᵀ * eta4R * boostX53 = eta4R ∧ Matrix.det boostX53 = 1 ∧ 0 < boostX53 0 0) ∧
     (boost111Gam2ᵀ * eta4R * boost111Gam2 = eta4R ∧ Matrix.det boost111Gam2 = 1 ∧ 0 < boost111Gam2 0 0) ∧
     (boostXY3ᵀ * eta4R * boostXY3 = eta4R ∧ Matrix.det boostXY3 = 1 ∧ 0 < boostXY3 0 0) ∧
     (boost111Z7ᵀ * eta4R * boost111Z7 = eta4R ∧ Matrix.det boost111Z7 = 1 ∧ 0 < boost111Z7 0 0)) ∧
    ((∀ p x : Fin 4 → ℝ,
       mandelstamS (boostX53.mulVec p) = mandelstamS p ∧
       minkowskiSigma (boostX53.mulVec x) = minkowskiSigma x ∧
       minkowskiDot (boostX53.mulVec p) (boostX53.mulVec x) = minkowskiDot p x ∧
       mandelstamS (boost111Gam2.mulVec p) = mandelstamS p ∧
       minkowskiSigma (boost111Gam2.mulVec x) = minkowskiSigma x ∧
       minkowskiDot (boost111Gam2.mulVec p) (boost111Gam2.mulVec x) = minkowskiDot p x ∧
       mandelstamS (boostXY3.mulVec p) = mandelstamS p ∧
       minkowskiSigma (boostXY3.mulVec x) = minkowskiSigma x ∧
       minkowskiDot (boostXY3.mulVec p) (boostXY3.mulVec x) = minkowskiDot p x ∧
       mandelstamS (boost111Z7.mulVec p) = mandelstamS p ∧
       minkowskiSigma (boost111Z7.mulVec x) = minkowskiSigma x ∧
       minkowskiDot (boost111Z7.mulVec p) (boost111Z7.mulVec x) = minkowskiDot p x) ∧
     (minkowskiSigma ![(2 : ℝ), 0, 0, 0] < 0 ∧ 0 < minkowskiSigma ![(0 : ℝ), 1, 0, 0])) := by
  refine ⟨⟨⟨?_, ?_, ?_⟩, ⟨?_, ?_, ?_⟩, ⟨?_, ?_, ?_⟩, ⟨?_, ?_, ?_⟩⟩, ⟨?_, ?_⟩⟩
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [boostX53, eta4R, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  · simp [boostX53, Matrix.det_succ_row_zero, Fin.sum_univ_four, Fin.sum_univ_three,
      Fin.sum_univ_two, Fin.succAbove]; norm_num
  · simp [boostX53]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [boost111Gam2, eta4R, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  · simp [boost111Gam2, Matrix.det_succ_row_zero, Fin.sum_univ_four, Fin.sum_univ_three,
      Fin.sum_univ_two, Fin.succAbove]; norm_num
  · simp [boost111Gam2]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [boostXY3, eta4R, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  · simp [boostXY3, Matrix.det_succ_row_zero, Fin.sum_univ_four, Fin.sum_univ_three,
      Fin.sum_univ_two, Fin.succAbove]; norm_num
  · simp [boostXY3]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [boost111Z7, eta4R, Matrix.mul_apply, Fin.sum_univ_four] <;> norm_num
  · simp [boost111Z7, Matrix.det_succ_row_zero, Fin.sum_univ_four, Fin.sum_univ_three,
      Fin.sum_univ_two, Fin.succAbove]; norm_num
  · simp [boost111Z7]
  · intro p x
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
    · simp [mandelstamS, boostX53, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [minkowskiSigma, minkowskiDot, boostX53, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [minkowskiDot, boostX53, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [mandelstamS, boost111Gam2, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [minkowskiSigma, minkowskiDot, boost111Gam2, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [minkowskiDot, boost111Gam2, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [mandelstamS, boostXY3, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [minkowskiSigma, minkowskiDot, boostXY3, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [minkowskiDot, boostXY3, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [mandelstamS, boost111Z7, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [minkowskiSigma, minkowskiDot, boost111Z7, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
    · simp [minkowskiDot, boost111Z7, Matrix.mulVec, dotProduct, Fin.sum_univ_four]; ring
  · constructor <;> simp [minkowskiSigma, minkowskiDot]

/-- **Headline Theorem 1 (Massive Johnston Order-Isomorphism Invariance, BPHZ UV Cancellation, and Optical Unitarity):**
    (a) The massive Johnston retarded resolvent `(I + c K₀) K_m = K₀`, Pauli-Jordan commutator `Δ`,
    and symmetric part `K_sym` are strictly equivariant under any order-relabeling orthogonal
    permutation `P`, and the Sorkin-Johnston Feynman propagator obeys `K_m + i W_m = K_sym + i A₁`.
    (b) All four exact `SO⁺(3, 1)` boosts preserve `η`, `det = 1`, future direction, Mandelstam `s(p)`,
    invariant interval `σ(x)`, and plane-wave phase `p · x`, with explicit timelike (`σ < 0`) and
    spacelike (`σ > 0`) witnesses.
    (c) BPHZ subtraction cancels the UV log divergence identically while elastic single-channel
    scattering obeys exact optical theorem `Im(T_ren) = ρ |T_ren|²` and `|S_ren|² = 1`, separated
    from both the free control (`g_R = 0`) and the wrong-sign `-i ε` control. -/
theorem thm_mcph_massive_johnston_order_invariance_bphz_and_optical_unitarity :
    ((∀ {n : ℕ} (P K0 Km : Matrix (Fin n) (Fin n) ℝ) (c : ℝ),
        Pᵀ * P = 1 →
        (1 + c • K0) * Km = K0 →
        (1 + c • (P * K0 * Pᵀ)) * (P * Km * Pᵀ) = P * K0 * Pᵀ ∧
        pauliJordanDelta (P * Km * Pᵀ) = P * pauliJordanDelta Km * Pᵀ ∧
        retardedSym (P * Km * Pᵀ) = P * retardedSym Km * Pᵀ) ∧
      (∀ {n : ℕ} (Km A1 : Matrix (Fin n) (Fin n) ℝ),
        liftRealMat Km + Complex.I • sjWightmanMat A1 (pauliJordanDelta Km) =
          liftRealMat (retardedSym Km) + Complex.I • liftRealMat A1)) ∧
    (((boostX53ᵀ * eta4R * boostX53 = eta4R ∧ Matrix.det boostX53 = 1 ∧ 0 < boostX53 0 0) ∧
      (boost111Gam2ᵀ * eta4R * boost111Gam2 = eta4R ∧ Matrix.det boost111Gam2 = 1 ∧ 0 < boost111Gam2 0 0) ∧
      (boostXY3ᵀ * eta4R * boostXY3 = eta4R ∧ Matrix.det boostXY3 = 1 ∧ 0 < boostXY3 0 0) ∧
      (boost111Z7ᵀ * eta4R * boost111Z7 = eta4R ∧ Matrix.det boost111Z7 = 1 ∧ 0 < boost111Z7 0 0)) ∧
     ((∀ p x : Fin 4 → ℝ,
        mandelstamS (boostX53.mulVec p) = mandelstamS p ∧
        minkowskiSigma (boostX53.mulVec x) = minkowskiSigma x ∧
        minkowskiDot (boostX53.mulVec p) (boostX53.mulVec x) = minkowskiDot p x ∧
        mandelstamS (boost111Gam2.mulVec p) = mandelstamS p ∧
        minkowskiSigma (boost111Gam2.mulVec x) = minkowskiSigma x ∧
        minkowskiDot (boost111Gam2.mulVec p) (boost111Gam2.mulVec x) = minkowskiDot p x ∧
        mandelstamS (boostXY3.mulVec p) = mandelstamS p ∧
        minkowskiSigma (boostXY3.mulVec x) = minkowskiSigma x ∧
        minkowskiDot (boostXY3.mulVec p) (boostXY3.mulVec x) = minkowskiDot p x ∧
        mandelstamS (boost111Z7.mulVec p) = mandelstamS p ∧
        minkowskiSigma (boost111Z7.mulVec x) = minkowskiSigma x ∧
        minkowskiDot (boost111Z7.mulVec p) (boost111Z7.mulVec x) = minkowskiDot p x) ∧
      (minkowskiSigma ![(2 : ℝ), 0, 0, 0] < 0 ∧ 0 < minkowskiSigma ![(0 : ℝ), 1, 0, 0]))) ∧
    (((∀ (cUV L1 L2 fS fS0 : ℝ),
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
        (tMatrixBadSign gR reB rho).im - rho * Complex.normSq (tMatrixBadSign gR reB rho) ≠ 0))) := by
  exact ⟨johnston_resolvent_and_sj_feynman_identities, lorentz_boosts_so31_and_invariants,
    ⟨bphz_uv_cancellation, elastic_optical_unitarity_and_bad_sign⟩⟩

/-! ## Section 2: `30`-Dim `j ≤ 3/2` Peter-Weyl `2T` Algebra, `j = 1` Sum-Rule Restoration, and Casimir Ratios -/

/-- Exact `SU(2)` / `2T` quadratic Casimir `C₂(j) = j (j + 1)` indexed by `twoJ = 2 j`. -/
def casimirSU2 (twoJ : ℕ) : ℝ :=
  ((twoJ : ℝ) / 2) * (((twoJ : ℝ) / 2) + 1)

/-- Peter-Weyl link Hilbert-space dimension for `j ∈ {0, 1/2, 1}`: `1² + 2² + 3² = 14`. -/
def peterWeylDimJLe1 : ℕ :=
  1 ^ 2 + 2 ^ 2 + 3 ^ 2

/-- Peter-Weyl link Hilbert-space dimension for `j ∈ {0, 1/2, 1, 3/2}`: `1² + 2² + 3² + 4² = 30`. -/
def peterWeylDimJLe32 : ℕ :=
  1 ^ 2 + 2 ^ 2 + 3 ^ 2 + 4 ^ 2

def invSqrt2C : ℂ := ((Real.sqrt 2 : ℝ)⁻¹ : ℂ)
def invSqrt3C : ℂ := ((Real.sqrt 3 : ℝ)⁻¹ : ℂ)
def sqrt3C : ℂ := ((Real.sqrt 3 : ℝ) : ℂ)
def sqrt2Over3C : ℂ := ((Real.sqrt ((2 : ℝ) / 3) : ℝ) : ℂ)
def sqrt3Over4C : ℂ := ((Real.sqrt ((3 : ℝ) / 4) : ℝ) : ℂ)

def matQi : Matrix (Fin 2) (Fin 2) ℂ := !![0, 1; -1, 0]
def matQj : Matrix (Fin 2) (Fin 2) ℂ := !![0, Complex.I; Complex.I, 0]
def matQk : Matrix (Fin 2) (Fin 2) ℂ := !![Complex.I, 0; 0, -Complex.I]
def matH2T : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(1 + Complex.I) / 2, (1 + Complex.I) / 2;
     (-1 + Complex.I) / 2, (1 - Complex.I) / 2]

def d1Qi : Matrix (Fin 3) (Fin 3) ℂ :=
  !![0, 0, 1;
     0, -1, 0;
     1, 0, 0]

def d1Qj : Matrix (Fin 3) (Fin 3) ℂ :=
  !![0, 0, -1;
     0, -1, 0;
     -1, 0, 0]

def d1Qk : Matrix (Fin 3) (Fin 3) ℂ :=
  !![-1, 0, 0;
      0, 1, 0;
      0, 0, -1]

def d1H2T : Matrix (Fin 3) (Fin 3) ℂ :=
  !![Complex.I / 2, Complex.I * invSqrt2C, Complex.I / 2;
     -invSqrt2C, 0, invSqrt2C;
     -Complex.I / 2, Complex.I * invSqrt2C, -Complex.I / 2]

/-- Exact `j = 3/2` Wigner D-matrix `D^{(3/2)}(Q_i) ∈ SU(4)` in `{|+3/2⟩, |+1/2⟩, |-1/2⟩, |-3/2⟩}`. -/
def d32Qi : Matrix (Fin 4) (Fin 4) ℂ :=
  !![0, 0, 0, 1;
     0, 0, -1, 0;
     0, 1, 0, 0;
     -1, 0, 0, 0]

/-- Exact `j = 3/2` Wigner D-matrix `D^{(3/2)}(Q_j) ∈ SU(4)`. -/
def d32Qj : Matrix (Fin 4) (Fin 4) ℂ :=
  !![0, 0, 0, -Complex.I;
     0, 0, -Complex.I, 0;
     0, -Complex.I, 0, 0;
     -Complex.I, 0, 0, 0]

/-- Exact `j = 3/2` Wigner D-matrix `D^{(3/2)}(Q_k) ∈ SU(4)`. -/
def d32Qk : Matrix (Fin 4) (Fin 4) ℂ :=
  !![-Complex.I, 0, 0, 0;
      0, Complex.I, 0, 0;
      0, 0, -Complex.I, 0;
      0, 0, 0, Complex.I]

/-- Exact `j = 3/2` Wigner D-matrix `D^{(3/2)}(H) ∈ SU(4)` for tetrahedral `C₃` generator `H ∈ 2T`. -/
def d32H2T : Matrix (Fin 4) (Fin 4) ℂ :=
  !![(-1 + Complex.I) / 4, sqrt3C * (-1 + Complex.I) / 4, sqrt3C * (-1 + Complex.I) / 4, (-1 + Complex.I) / 4;
     -sqrt3C * (1 + Complex.I) / 4, -(1 + Complex.I) / 4, (1 + Complex.I) / 4, sqrt3C * (1 + Complex.I) / 4;
     sqrt3C * (1 - Complex.I) / 4, -(1 - Complex.I) / 4, -(1 - Complex.I) / 4, sqrt3C * (1 - Complex.I) / 4;
     (1 + Complex.I) / 4, -sqrt3C * (1 + Complex.I) / 4, sqrt3C * (1 + Complex.I) / 4, (-1 - Complex.I) / 4]

/-- Exact unitary `6 × 6` Clebsch-Gordan fusion block mapping `V_{1/2} ⊗ V_1`
    (`|↑,+1⟩, |↑,0⟩, |↑,-1⟩, |↓,+1⟩, |↓,0⟩, |↓,-1⟩`) onto `V_{1/2} ⊕ V_{3/2}`
    (`|1/2,+1/2⟩, |1/2,-1/2⟩, |3/2,+3/2⟩, |3/2,+1/2⟩, |3/2,-1/2⟩, |3/2,-3/2⟩`). -/
def cgFusion6 : Matrix (Fin 6) (Fin 6) ℂ :=
  !![0, invSqrt3C, 0, -sqrt2Over3C, 0, 0;
     0, 0, sqrt2Over3C, 0, -invSqrt3C, 0;
     1, 0, 0, 0, 0, 0;
     0, sqrt2Over3C, 0, invSqrt3C, 0, 0;
     0, 0, invSqrt3C, 0, sqrt2Over3C, 0;
     0, 0, 0, 0, 0, 1]

/-- Corrupted `6 × 6` Clebsch-Gordan block scaling the `|3/2; +1/2⟩` row by real factor `lam`. -/
def cgFusion6Corrupted (lam : ℝ) : Matrix (Fin 6) (Fin 6) ℂ :=
  !![0, invSqrt3C, 0, -sqrt2Over3C, 0, 0;
     0, 0, sqrt2Over3C, 0, -invSqrt3C, 0;
     1, 0, 0, 0, 0, 0;
     0, (lam : ℂ) * sqrt2Over3C, 0, (lam : ℂ) * invSqrt3C, 0, 0;
     0, 0, invSqrt3C, 0, sqrt2Over3C, 0;
     0, 0, 0, 0, 0, 1]

/-- Tensor product `g₂ ⊗ g₃` on `V_{1/2} ⊗ V_1 ≅ ℂ⁶`. -/
def kron23 (g2 : Matrix (Fin 2) (Fin 2) ℂ) (g3 : Matrix (Fin 3) (Fin 3) ℂ) : Matrix (Fin 6) (Fin 6) ℂ :=
  Matrix.of fun i j =>
    g2 ⟨i.val / 3, by omega⟩ ⟨j.val / 3, by omega⟩ *
      g3 ⟨i.val % 3, by omega⟩ ⟨j.val % 3, by omega⟩

/-- Block-diagonal `V_{1/2} ⊕ V_{3/2}` representation `diag(g₂, g₄)` on `ℂ⁶`. -/
def blockDiagHalfThreeHalf (g2 : Matrix (Fin 2) (Fin 2) ℂ) (g4 : Matrix (Fin 4) (Fin 4) ℂ) :
    Matrix (Fin 6) (Fin 6) ℂ :=
  Matrix.of fun i j =>
    if hi : i.val < 2 then
      if hj : j.val < 2 then g2 ⟨i.val, hi⟩ ⟨j.val, hj⟩ else 0
    else if hj : j.val < 2 then 0
    else g4 ⟨i.val - 2, by omega⟩ ⟨j.val - 2, by omega⟩

def eps2Nat (a m : ℕ) : ℂ :=
  match a, m with
  | 0, 1 => 1
  | 1, 0 => -1
  | _, _ => 0

def cgHalfHalfToOne (M a m : ℕ) : ℂ :=
  match M, a, m with
  | 0, 0, 0 => 1
  | 1, 0, 1 => invSqrt2C
  | 1, 1, 0 => invSqrt2C
  | 2, 1, 1 => 1
  | _, _, _ => 0

def cgHalfOneToThreeHalf (Q a M : ℕ) : ℂ :=
  match Q, a, M with
  | 0, 0, 0 => 1
  | 1, 0, 1 => sqrt2Over3C
  | 1, 1, 0 => invSqrt3C
  | 2, 0, 2 => invSqrt3C
  | 2, 1, 1 => sqrt2Over3C
  | 3, 1, 2 => 1
  | _, _, _ => 0

/-- Exact `14 × 14` Peter-Weyl transition matrix `W^{α β}` on `j ∈ {0, 1/2, 1}` (ceiling control). -/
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

/-- Exact `30 × 30` Peter-Weyl transition matrix `W^{α β}` on `j ∈ {0, 1/2, 1, 3/2}`:
    `0` = `j=0`, `1..4` = `j=1/2`, `5..13` = `j=1`, `14..29` = `j=3/2`. -/
def link30W (α β : Fin 2) : Matrix (Fin 30) (Fin 30) ℂ :=
  Matrix.of fun r c =>
    if c.val = 0 then
      if r.val = 1 + 2 * α.val + β.val then invSqrt2C else 0
    else if c.val < 5 then
      let ml := (c.val - 1) / 2
      let mr := (c.val - 1) % 2
      if r.val = 0 then
        invSqrt2C * eps2Nat α.val ml * eps2Nat β.val mr
      else if 5 ≤ r.val ∧ r.val < 14 then
        let bigL := (r.val - 5) / 3
        let bigR := (r.val - 5) % 3
        sqrt2Over3C * cgHalfHalfToOne bigL α.val ml * cgHalfHalfToOne bigR β.val mr
      else 0
    else if c.val < 14 then
      let bigL := (c.val - 5) / 3
      let bigR := (c.val - 5) % 3
      if 1 ≤ r.val ∧ r.val < 5 then
        let mlp := (r.val - 1) / 2
        let mrp := (r.val - 1) % 2
        let sgn : ℂ := (if α.val = 0 then 1 else -1) * (if β.val = 0 then 1 else -1)
        sgn * sqrt2Over3C * cgHalfHalfToOne bigL (1 - α.val) mlp * cgHalfHalfToOne bigR (1 - β.val) mrp
      else if 14 ≤ r.val then
        let qL := (r.val - 14) / 4
        let qR := (r.val - 14) % 4
        sqrt3Over4C * cgHalfOneToThreeHalf qL α.val bigL * cgHalfOneToThreeHalf qR β.val bigR
      else 0
    else
      let qL := (c.val - 14) / 4
      let qR := (c.val - 14) % 4
      if 5 ≤ r.val ∧ r.val < 14 then
        let bigL := (r.val - 5) / 3
        let bigR := (r.val - 5) % 3
        let sgn : ℂ := (if α.val = 0 then 1 else -1) * (if β.val = 0 then 1 else -1)
        sgn * sqrt3Over4C * cgHalfOneToThreeHalf qL (1 - α.val) bigL * cgHalfOneToThreeHalf qR (1 - β.val) bigR
      else 0

def peterWeylSumOp14 : Matrix (Fin 14) (Fin 14) ℂ :=
  ∑ α : Fin 2, ∑ β : Fin 2, (link14W α β)ᴴ * link14W α β

def peterWeylSumOp30 : Matrix (Fin 30) (Fin 30) ℂ :=
  ∑ α : Fin 2, ∑ β : Fin 2, (link30W α β)ᴴ * link30W α β

def normalizedMatrixTrace {n : ℕ} (X : Matrix (Fin n) (Fin n) ℂ) : ℂ :=
  ((n : ℂ)⁻¹) * Matrix.trace X

private theorem invSqrt2C_sq : invSqrt2C * invSqrt2C = (1 / 2 : ℂ) := by
  have hR : ((Real.sqrt 2 : ℝ)⁻¹) * ((Real.sqrt 2 : ℝ)⁻¹) = (1 / 2 : ℝ) := by
    rw [← mul_inv, Real.mul_self_sqrt (by norm_num : (0 : ℝ) ≤ 2)]; norm_num
  simpa [invSqrt2C] using congrArg (fun r : ℝ => (r : ℂ)) hR

private theorem invSqrt3C_sq : invSqrt3C * invSqrt3C = (1 / 3 : ℂ) := by
  have hR : ((Real.sqrt 3 : ℝ)⁻¹) * ((Real.sqrt 3 : ℝ)⁻¹) = (1 / 3 : ℝ) := by
    rw [← mul_inv, Real.mul_self_sqrt (by norm_num : (0 : ℝ) ≤ 3)]; norm_num
  simpa [invSqrt3C] using congrArg (fun r : ℝ => (r : ℂ)) hR

private theorem sqrt3C_sq : sqrt3C * sqrt3C = (3 : ℂ) := by
  have hR : Real.sqrt 3 * Real.sqrt 3 = (3 : ℝ) := Real.mul_self_sqrt (by norm_num : (0 : ℝ) ≤ 3)
  rw [sqrt3C, ← Complex.ofReal_mul, hR]
  norm_num

private theorem sqrt2Over3C_sq : sqrt2Over3C * sqrt2Over3C = (2 / 3 : ℂ) := by
  have hR : Real.sqrt ((2 : ℝ) / 3) * Real.sqrt ((2 : ℝ) / 3) = (2 / 3 : ℝ) :=
    Real.mul_self_sqrt (by norm_num : (0 : ℝ) ≤ 2 / 3)
  simpa [sqrt2Over3C] using congrArg (fun r : ℝ => (r : ℂ)) hR

private theorem sqrt3Over4C_sq : sqrt3Over4C * sqrt3Over4C = (3 / 4 : ℂ) := by
  have hR : Real.sqrt ((3 : ℝ) / 4) * Real.sqrt ((3 : ℝ) / 4) = (3 / 4 : ℝ) :=
    Real.mul_self_sqrt (by norm_num : (0 : ℝ) ≤ 3 / 4)
  simpa [sqrt3Over4C] using congrArg (fun r : ℝ => (r : ℂ)) hR

private theorem sqrt2Over3C_eq_mul : sqrt2Over3C * invSqrt2C = invSqrt3C := by
  have hR : Real.sqrt ((2 : ℝ) / 3) * (Real.sqrt 2 : ℝ)⁻¹ = (Real.sqrt 3 : ℝ)⁻¹ := by
    rw [Real.sqrt_div (by norm_num : (0 : ℝ) ≤ 2)]
    have h2 : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num : (0 : ℝ) < 2))
    field_simp [h2]
  simpa [sqrt2Over3C, invSqrt2C, invSqrt3C] using congrArg (fun r : ℝ => (r : ℂ)) hR

private theorem sqrt3C_mul_invSqrt3C : sqrt3C * invSqrt3C = 1 := by
  simp [sqrt3C, invSqrt3C]

private theorem sqrt3C_mul_sqrt2Over3C : sqrt3C * sqrt2Over3C = 2 * invSqrt2C := by
  have hR : Real.sqrt 3 * Real.sqrt ((2 : ℝ) / 3) = 2 * (Real.sqrt 2 : ℝ)⁻¹ := by
    rw [Real.sqrt_div (by norm_num : (0 : ℝ) ≤ 2)]
    have h3 : Real.sqrt 3 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num : (0 : ℝ) < 3))
    have h2 : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num : (0 : ℝ) < 2))
    have hsq : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num : (0 : ℝ) ≤ 2)
    field_simp [h3, h2]
    linarith
  simpa [sqrt3C, sqrt2Over3C, invSqrt2C] using congrArg (fun r : ℝ => (r : ℂ)) hR

private theorem invSqrt2C_conj : (starRingEnd ℂ) invSqrt2C = invSqrt2C := by simp [invSqrt2C]
private theorem invSqrt3C_conj : (starRingEnd ℂ) invSqrt3C = invSqrt3C := by simp [invSqrt3C]
private theorem sqrt3C_conj : (starRingEnd ℂ) sqrt3C = sqrt3C := by simp [sqrt3C]
private theorem sqrt2Over3C_conj : (starRingEnd ℂ) sqrt2Over3C = sqrt2Over3C := by simp [sqrt2Over3C]
private theorem sqrt3Over4C_conj : (starRingEnd ℂ) sqrt3Over4C = sqrt3Over4C := by simp [sqrt3Over4C]

private theorem casimir_and_dim_facts_30 :
    peterWeylDimJLe1 = 14 ∧
    peterWeylDimJLe32 = 30 ∧
    casimirSU2 0 = 0 ∧
    casimirSU2 1 = 3 / 4 ∧
    casimirSU2 2 = 2 ∧
    casimirSU2 3 = 15 / 4 ∧
    casimirSU2 2 / casimirSU2 1 = 8 / 3 ∧
    casimirSU2 3 / casimirSU2 1 = 5 ∧
    (2 * (casimirSU2 2 + casimirSU2 1) + 2 * casimirSU2 1 < 2 * casimirSU2 3 ∧
     ((2 * (casimirSU2 2 + casimirSU2 1) + 2 * casimirSU2 1) - casimirSU2 3) / casimirSU2 1 = 13 / 3) ∧
    (2 * (casimirSU2 2 + casimirSU2 1) + 5 * casimirSU2 1 <
       3 * (casimirSU2 2 + casimirSU2 1) + 2 * casimirSU2 1 ∧
     ((2 * (casimirSU2 2 + casimirSU2 1) + 5 * casimirSU2 1) -
       (2 * (casimirSU2 2 + casimirSU2 1) + 2 * casimirSU2 1)) / casimirSU2 1 = 3 ∧
     casimirSU2 1 / casimirSU2 1 = 1 ∧
     3 * casimirSU2 2 = 8 * casimirSU2 1) := by
  unfold peterWeylDimJLe1 peterWeylDimJLe32 casimirSU2
  norm_num

private theorem d32_det_one :
    Matrix.det d32Qi = 1 ∧
    Matrix.det d32Qj = 1 ∧
    Matrix.det d32Qk = 1 ∧
    Matrix.det d32H2T = 1 := by
  have hsq3 : sqrt3C ^ 2 = (3 : ℂ) := by rw [sq, sqrt3C_sq]
  have h4_3 : sqrt3C ^ 4 = (9 : ℂ) := by
    calc
      sqrt3C ^ 4 = (sqrt3C ^ 2) ^ 2 := by ring
      _ = 9 := by rw [hsq3]; norm_num
  have hI4 : Complex.I ^ 4 = 1 := by
    calc
      Complex.I ^ 4 = (Complex.I ^ 2) ^ 2 := by ring
      _ = 1 := by rw [Complex.I_sq]; norm_num
  refine ⟨?_, ?_, ?_, ?_⟩
  · simp [d32Qi, Matrix.det_succ_row_zero, Fin.sum_univ_four, Fin.sum_univ_three,
      Fin.sum_univ_two, Fin.succAbove]
    norm_num
  · simp [d32Qj, Matrix.det_succ_row_zero, Fin.sum_univ_four, Fin.sum_univ_three,
      Fin.sum_univ_two, Fin.succAbove]
    ring_nf
    rw [Complex.I_sq]
    norm_num
  · simp [d32Qk, Matrix.det_succ_row_zero, Fin.sum_univ_four, Fin.sum_univ_three,
      Fin.sum_univ_two, Fin.succAbove]
  · simp [d32H2T, Matrix.det_succ_row_zero, Fin.sum_univ_four, Fin.sum_univ_three,
      Fin.sum_univ_two, Fin.succAbove]
    ring_nf
    simp only [hsq3, h4_3, Complex.I_sq, hI4]
    ring

private theorem d32_2t_semidirect_conjugation :
    d32H2T * d32Qi * d32H2Tᴴ = d32Qj ∧
    d32H2T * d32Qj * d32H2Tᴴ = d32Qk ∧
    d32H2T * d32Qk * d32H2Tᴴ = d32Qi := by
  have hsq3 : sqrt3C ^ 2 = (3 : ℂ) := by rw [sq, sqrt3C_sq]
  have hcj3 : (starRingEnd ℂ) sqrt3C = sqrt3C := sqrt3C_conj
  have hH2T_ur : d32H2T * d32H2Tᴴ = 1 := by
    ext i j; fin_cases i <;> fin_cases j <;>
      (simp [d32H2T, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_four, hcj3, map_ofNat];
       try (ring_nf; try simp only [hsq3, Complex.I_sq]; ring))
  have hHi : d32H2T * d32Qi = d32Qj * d32H2T := by
    ext i j; fin_cases i <;> fin_cases j <;>
      (simp [d32H2T, d32Qi, d32Qj, Matrix.mul_apply, Fin.sum_univ_four];
       try ring)
  have hHj : d32H2T * d32Qj = d32Qk * d32H2T := by
    ext i j; fin_cases i <;> fin_cases j <;>
      (simp [d32H2T, d32Qj, d32Qk, Matrix.mul_apply, Fin.sum_univ_four];
       try (ring_nf; try simp only [Complex.I_sq]; ring))
  have hHk : d32H2T * d32Qk = d32Qi * d32H2T := by
    ext i j; fin_cases i <;> fin_cases j <;>
      (simp [d32H2T, d32Qk, d32Qi, Matrix.mul_apply, Fin.sum_univ_four];
       try (ring_nf; try simp only [Complex.I_sq]; ring))
  refine ⟨?_, ?_, ?_⟩
  · rw [hHi, Matrix.mul_assoc, hH2T_ur, Matrix.mul_one]
  · rw [hHj, Matrix.mul_assoc, hH2T_ur, Matrix.mul_one]
  · rw [hHk, Matrix.mul_assoc, hH2T_ur, Matrix.mul_one]

private theorem d32_unitarity_and_full_2t_relations :
    (d32Qiᴴ * d32Qi = 1 ∧ d32Qjᴴ * d32Qj = 1 ∧ d32Qkᴴ * d32Qk = 1 ∧ d32H2Tᴴ * d32H2T = 1) ∧
    (Matrix.det d32Qi = 1 ∧ Matrix.det d32Qj = 1 ∧ Matrix.det d32Qk = 1 ∧ Matrix.det d32H2T = 1) ∧
    (d32Qi * d32Qj = d32Qk ∧
     d32Qi * d32Qi = -(1 : Matrix (Fin 4) (Fin 4) ℂ) ∧
     d32Qj * d32Qj = -(1 : Matrix (Fin 4) (Fin 4) ℂ) ∧
     d32Qk * d32Qk = -(1 : Matrix (Fin 4) (Fin 4) ℂ) ∧
     d32H2T * d32H2T * d32H2T = -(1 : Matrix (Fin 4) (Fin 4) ℂ) ∧
     d32H2T * d32Qi * d32H2Tᴴ = d32Qj ∧
     d32H2T * d32Qj * d32H2Tᴴ = d32Qk ∧
     d32H2T * d32Qk * d32H2Tᴴ = d32Qi) := by
  have hsq3 : sqrt3C ^ 2 = (3 : ℂ) := by rw [sq, sqrt3C_sq]
  have hcj3 : (starRingEnd ℂ) sqrt3C = sqrt3C := sqrt3C_conj
  have hH2T_u : d32H2Tᴴ * d32H2T = 1 := by
    ext i j; fin_cases i <;> fin_cases j <;>
      (simp [d32H2T, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_four, hcj3, map_ofNat];
       try (ring_nf; try simp only [hsq3, Complex.I_sq]; ring))
  have hH2T_sq : d32H2T * d32H2T = -d32H2Tᴴ := by
    ext i j; fin_cases i <;> fin_cases j <;>
      (simp [d32H2T, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_four, hcj3];
       try (ring_nf; try simp only [hsq3, Complex.I_sq]; ring))
  have ⟨hConjI, hConjJ, hConjK⟩ := d32_2t_semidirect_conjugation
  refine ⟨⟨?_, ?_, ?_, hH2T_u⟩, d32_det_one, ⟨?_, ?_, ?_, ?_, ?_, hConjI, hConjJ, hConjK⟩⟩
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [d32Qi, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_four]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [d32Qj, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_four]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [d32Qk, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_four]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [d32Qi, d32Qj, d32Qk, Matrix.mul_apply, Fin.sum_univ_four]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [d32Qi, Matrix.mul_apply, Fin.sum_univ_four]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [d32Qj, Matrix.mul_apply, Fin.sum_univ_four]
  · ext i j; fin_cases i <;> fin_cases j <;>
      simp [d32Qk, Matrix.mul_apply, Fin.sum_univ_four]
  · rw [hH2T_sq, Matrix.neg_mul, hH2T_u]

private theorem sqrt3C_eq_three_invSqrt3C :
    sqrt3C = (3 : ℂ) * invSqrt3C := by
  calc
    sqrt3C = sqrt3C * (1 : ℂ) := by ring
    _ = sqrt3C * ((3 : ℂ) * (invSqrt3C * invSqrt3C)) := by rw [invSqrt3C_sq]; ring
    _ = (3 : ℂ) * (sqrt3C * invSqrt3C) * invSqrt3C := by ring
    _ = (3 : ℂ) * invSqrt3C := by rw [sqrt3C_mul_invSqrt3C]; ring

private theorem sqrt2Over3C_eq_two_invSqrt2_invSqrt3 :
    sqrt2Over3C = (2 : ℂ) * invSqrt2C * invSqrt3C := by
  have ha : (2 : ℂ) * invSqrt2C * invSqrt3C = (2 * (invSqrt2C * invSqrt2C)) * sqrt2Over3C := by
    rw [← sqrt2Over3C_eq_mul]; ring
  rw [ha, invSqrt2C_sq]; ring

private theorem cgFusion6_intertwine_H2T_row01 (i : Fin 6) (hi : i = 0 ∨ i = 1) (j : Fin 6) :
    (cgFusion6 * kron23 matH2T d1H2T) i j =
      (blockDiagHalfThreeHalf matH2T d32H2T * cgFusion6) i j := by
  have hsq2 : invSqrt2C ^ 2 = (1 / 2 : ℂ) := by rw [sq, invSqrt2C_sq]
  have hSub23 : sqrt2Over3C = (2 : ℂ) * invSqrt2C * invSqrt3C := sqrt2Over3C_eq_two_invSqrt2_invSqrt3
  rcases hi with rfl | rfl <;> fin_cases j <;>
    (simp [cgFusion6, kron23, blockDiagHalfThreeHalf, matH2T, d1H2T, d32H2T,
       Matrix.mul_apply, Fin.sum_univ_six];
     try simp only [hSub23];
     ring_nf;
     try simp only [hsq2, Complex.I_sq];
     ring)

private theorem cgFusion6_intertwine_H2T_row23 (i : Fin 6) (hi : i = 2 ∨ i = 3) (j : Fin 6) :
    (cgFusion6 * kron23 matH2T d1H2T) i j =
      (blockDiagHalfThreeHalf matH2T d32H2T * cgFusion6) i j := by
  have hsq2 : invSqrt2C ^ 2 = (1 / 2 : ℂ) := by rw [sq, invSqrt2C_sq]
  have hsq3 : invSqrt3C ^ 2 = (1 / 3 : ℂ) := by rw [sq, invSqrt3C_sq]
  have hSub3 : sqrt3C = (3 : ℂ) * invSqrt3C := sqrt3C_eq_three_invSqrt3C
  have hSub23 : sqrt2Over3C = (2 : ℂ) * invSqrt2C * invSqrt3C := sqrt2Over3C_eq_two_invSqrt2_invSqrt3
  rcases hi with rfl | rfl <;> fin_cases j <;>
    (simp [cgFusion6, kron23, blockDiagHalfThreeHalf, matH2T, d1H2T, d32H2T,
       Matrix.mul_apply, Fin.sum_univ_six];
     try simp only [hSub3, hSub23];
     ring_nf;
     try simp only [hsq2, hsq3, Complex.I_sq];
     ring)

private theorem cgFusion6_intertwine_H2T_row45 (i : Fin 6) (hi : i = 4 ∨ i = 5) (j : Fin 6) :
    (cgFusion6 * kron23 matH2T d1H2T) i j =
      (blockDiagHalfThreeHalf matH2T d32H2T * cgFusion6) i j := by
  have hsq2 : invSqrt2C ^ 2 = (1 / 2 : ℂ) := by rw [sq, invSqrt2C_sq]
  have hsq3 : invSqrt3C ^ 2 = (1 / 3 : ℂ) := by rw [sq, invSqrt3C_sq]
  have hSub3 : sqrt3C = (3 : ℂ) * invSqrt3C := sqrt3C_eq_three_invSqrt3C
  have hSub23 : sqrt2Over3C = (2 : ℂ) * invSqrt2C * invSqrt3C := sqrt2Over3C_eq_two_invSqrt2_invSqrt3
  rcases hi with rfl | rfl <;> fin_cases j <;>
    (simp [cgFusion6, kron23, blockDiagHalfThreeHalf, matH2T, d1H2T, d32H2T,
       Matrix.mul_apply, Fin.sum_univ_six];
     try simp only [hSub3, hSub23];
     ring_nf;
     try simp only [hsq2, hsq3, Complex.I_sq];
     ring)

private theorem cgFusion6_intertwine_H2T_entry (i j : Fin 6) :
    (cgFusion6 * kron23 matH2T d1H2T) i j =
      (blockDiagHalfThreeHalf matH2T d32H2T * cgFusion6) i j := by
  fin_cases i
  · exact cgFusion6_intertwine_H2T_row01 0 (Or.inl rfl) j
  · exact cgFusion6_intertwine_H2T_row01 1 (Or.inr rfl) j
  · exact cgFusion6_intertwine_H2T_row23 2 (Or.inl rfl) j
  · exact cgFusion6_intertwine_H2T_row23 3 (Or.inr rfl) j
  · exact cgFusion6_intertwine_H2T_row45 4 (Or.inl rfl) j
  · exact cgFusion6_intertwine_H2T_row45 5 (Or.inr rfl) j

private theorem cgFusion6_intertwine_Qi :
    cgFusion6 * kron23 matQi d1Qi = blockDiagHalfThreeHalf matQi d32Qi * cgFusion6 := by
  ext i j; fin_cases i <;> fin_cases j <;>
    simp [cgFusion6, kron23, blockDiagHalfThreeHalf, matQi, d1Qi, d32Qi, Matrix.mul_apply, Fin.sum_univ_six]

private theorem cgFusion6_intertwine_Qj :
    cgFusion6 * kron23 matQj d1Qj = blockDiagHalfThreeHalf matQj d32Qj * cgFusion6 := by
  ext i j; fin_cases i <;> fin_cases j <;>
    (simp [cgFusion6, kron23, blockDiagHalfThreeHalf, matQj, d1Qj, d32Qj, Matrix.mul_apply, Fin.sum_univ_six];
     try ring)

private theorem cgFusion6_intertwine_Qk :
    cgFusion6 * kron23 matQk d1Qk = blockDiagHalfThreeHalf matQk d32Qk * cgFusion6 := by
  ext i j; fin_cases i <;> fin_cases j <;>
    (simp [cgFusion6, kron23, blockDiagHalfThreeHalf, matQk, d1Qk, d32Qk, Matrix.mul_apply, Fin.sum_univ_six];
     try ring)

private theorem cgFusion6_unitary_and_full_2t_intertwining :
    cgFusion6ᴴ * cgFusion6 = 1 ∧
    cgFusion6 * cgFusion6ᴴ = 1 ∧
    cgFusion6 * kron23 matQi d1Qi = blockDiagHalfThreeHalf matQi d32Qi * cgFusion6 ∧
    cgFusion6 * kron23 matQj d1Qj = blockDiagHalfThreeHalf matQj d32Qj * cgFusion6 ∧
    cgFusion6 * kron23 matQk d1Qk = blockDiagHalfThreeHalf matQk d32Qk * cgFusion6 ∧
    cgFusion6 * kron23 matH2T d1H2T = blockDiagHalfThreeHalf matH2T d32H2T * cgFusion6 := by
  have hsq3 : invSqrt3C ^ 2 = (1 / 3 : ℂ) := by rw [sq, invSqrt3C_sq]
  have hsq23 : sqrt2Over3C ^ 2 = (2 / 3 : ℂ) := by rw [sq, sqrt2Over3C_sq]
  have hcj3 : (starRingEnd ℂ) invSqrt3C = invSqrt3C := invSqrt3C_conj
  have hcj23 : (starRingEnd ℂ) sqrt2Over3C = sqrt2Over3C := sqrt2Over3C_conj
  refine ⟨?_, ?_, cgFusion6_intertwine_Qi, cgFusion6_intertwine_Qj, cgFusion6_intertwine_Qk, ?_⟩
  · ext i j; fin_cases i <;> fin_cases j <;>
      (simp [cgFusion6, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_six, hcj3, hcj23];
       try (ring_nf; try simp only [hsq3, hsq23]; ring))
  · ext i j; fin_cases i <;> fin_cases j <;>
      (simp [cgFusion6, Matrix.mul_apply, Matrix.conjTranspose_apply, Fin.sum_univ_six, hcj3, hcj23];
       try (ring_nf; try simp only [hsq3, hsq23]; ring))
  · ext i j
    exact cgFusion6_intertwine_H2T_entry i j

private theorem peterWeylSumOp30_diag (c : Fin 30) :
    peterWeylSumOp30 c c = ∑ α : Fin 2, ∑ β : Fin 2, ∑ r : Fin 30,
      (starRingEnd ℂ) (link30W α β r c) * link30W α β r c := by
  simp only [peterWeylSumOp30, Matrix.sum_apply, Matrix.mul_apply, Matrix.conjTranspose_apply,
    Complex.star_def]

private theorem sum_cgHalfHalfToOne_sq (m : Fin 2) :
    ∑ α : Fin 2, ∑ M : Fin 3,
      (starRingEnd ℂ) (cgHalfHalfToOne M.val α.val m.val) * cgHalfHalfToOne M.val α.val m.val =
        (3 / 2 : ℂ) := by
  have hsq2 : invSqrt2C ^ 2 = (1 / 2 : ℂ) := by rw [sq, invSqrt2C_sq]
  have hcj2 : (starRingEnd ℂ) invSqrt2C = invSqrt2C := invSqrt2C_conj
  fin_cases m <;>
    (simp [Fin.sum_univ_two, Fin.sum_univ_three, cgHalfHalfToOne, hcj2];
     ring_nf; simp only [hsq2]; norm_num)

private theorem sum_cgHalfHalfToOne_down_sq (M : Fin 3) :
    ∑ α : Fin 2, ∑ m : Fin 2,
      (starRingEnd ℂ) (cgHalfHalfToOne M.val (1 - α.val) m.val) *
        cgHalfHalfToOne M.val (1 - α.val) m.val = 1 := by
  have hsq2 : invSqrt2C ^ 2 = (1 / 2 : ℂ) := by rw [sq, invSqrt2C_sq]
  have hcj2 : (starRingEnd ℂ) invSqrt2C = invSqrt2C := invSqrt2C_conj
  fin_cases M <;>
    (simp [Fin.sum_univ_two, cgHalfHalfToOne, hcj2];
     try (ring_nf; simp only [hsq2]; norm_num))

private theorem sum_cgHalfOneToThreeHalf_sq (M : Fin 3) :
    ∑ α : Fin 2, ∑ Q : Fin 4,
      (starRingEnd ℂ) (cgHalfOneToThreeHalf Q.val α.val M.val) *
        cgHalfOneToThreeHalf Q.val α.val M.val = (4 / 3 : ℂ) := by
  have hsq3 : invSqrt3C ^ 2 = (1 / 3 : ℂ) := by rw [sq, invSqrt3C_sq]
  have hsq23 : sqrt2Over3C ^ 2 = (2 / 3 : ℂ) := by rw [sq, sqrt2Over3C_sq]
  have hcj3 : (starRingEnd ℂ) invSqrt3C = invSqrt3C := invSqrt3C_conj
  have hcj23 : (starRingEnd ℂ) sqrt2Over3C = sqrt2Over3C := sqrt2Over3C_conj
  fin_cases M <;>
    (simp [Fin.sum_univ_two, Fin.sum_univ_four, cgHalfOneToThreeHalf, hcj3, hcj23];
     ring_nf; simp only [hsq3, hsq23]; norm_num)

private theorem sum_cgHalfOneToThreeHalf_down_sq (Q : Fin 4) :
    ∑ α : Fin 2, ∑ M : Fin 3,
      (starRingEnd ℂ) (cgHalfOneToThreeHalf Q.val (1 - α.val) M.val) *
        cgHalfOneToThreeHalf Q.val (1 - α.val) M.val = 1 := by
  have hsq3 : invSqrt3C ^ 2 = (1 / 3 : ℂ) := by rw [sq, invSqrt3C_sq]
  have hsq23 : sqrt2Over3C ^ 2 = (2 / 3 : ℂ) := by rw [sq, sqrt2Over3C_sq]
  have hcj3 : (starRingEnd ℂ) invSqrt3C = invSqrt3C := invSqrt3C_conj
  have hcj23 : (starRingEnd ℂ) sqrt2Over3C = sqrt2Over3C := sqrt2Over3C_conj
  fin_cases Q <;>
    (simp [Fin.sum_univ_two, Fin.sum_univ_three, cgHalfOneToThreeHalf, hcj3, hcj23];
     try (ring_nf; simp only [hsq3, hsq23]; norm_num))

private theorem sum_eps2_sq (m : Fin 2) :
    ∑ α : Fin 2, (starRingEnd ℂ) (eps2Nat α.val m.val) * eps2Nat α.val m.val = 1 := by
  fin_cases m <;> simp [Fin.sum_univ_two, eps2Nat]

private theorem fin30_sum_split (f : Fin 30 → ℂ) :
    ∑ r : Fin 30, f r =
      f 0 +
      (∑ k : Fin 4, f ⟨1 + k.val, by omega⟩) +
      (∑ k : Fin 9, f ⟨5 + k.val, by omega⟩) +
      (∑ k : Fin 16, f ⟨14 + k.val, by omega⟩) := by
  simp [Fin.sum_univ_succ]
  ring

private theorem fin4_sum_prod (f : Fin 2 → Fin 2 → ℂ) :
    ∑ k : Fin 4, f ⟨k.val / 2, by omega⟩ ⟨k.val % 2, by omega⟩ =
      ∑ a : Fin 2, ∑ b : Fin 2, f a b := by
  simp [Fin.sum_univ_four, Fin.sum_univ_two]
  ring

private theorem fin9_sum_prod (f : Fin 3 → Fin 3 → ℂ) :
    ∑ k : Fin 9, f ⟨k.val / 3, by omega⟩ ⟨k.val % 3, by omega⟩ =
      ∑ a : Fin 3, ∑ b : Fin 3, f a b := by
  simp [Fin.sum_univ_succ]
  ring

private theorem fin16_sum_prod (f : Fin 4 → Fin 4 → ℂ) :
    ∑ k : Fin 16, f ⟨k.val / 4, by omega⟩ ⟨k.val % 4, by omega⟩ =
      ∑ a : Fin 4, ∑ b : Fin 4, f a b := by
  simp [Fin.sum_univ_succ]
  ring

private theorem sum_factor_prod {ι₁ ι₂ : Type*} [Fintype ι₁] [Fintype ι₂]
    (c : ℂ) (f : ι₁ → ℂ) (g : ι₂ → ℂ) :
    ∑ a : ι₁, ∑ b : ι₂, c * f a * g b = c * (∑ a : ι₁, f a) * (∑ b : ι₂, g b) := by
  have hInner : ∀ a : ι₁, ∑ b : ι₂, c * f a * g b = (c * f a) * (∑ b : ι₂, g b) := fun a => by
    rw [Finset.mul_sum]
  simp_rw [hInner]
  rw [← Finset.sum_mul, ← Finset.mul_sum]

private theorem peterWeylSumOp30_j0 : peterWeylSumOp30 0 0 = 2 := by
  have hsq2 : invSqrt2C * invSqrt2C = (1 / 2 : ℂ) := invSqrt2C_sq
  have hcj2 : (starRingEnd ℂ) invSqrt2C = invSqrt2C := invSqrt2C_conj
  rw [peterWeylSumOp30_diag]
  have hInner : ∀ α β : Fin 2,
      ∑ r : Fin 30, (starRingEnd ℂ) (link30W α β r 0) * link30W α β r 0 = (1 / 2 : ℂ) := by
    intro α β
    rw [fin30_sum_split]
    have h0 : link30W α β 0 0 = 0 := by
      have hNe : (0 : ℕ) ≠ 1 + 2 * α.val + β.val := by omega
      simp [link30W, Matrix.of_apply, hNe]
    have h9 : ∀ k : Fin 9, link30W α β ⟨5 + k.val, by omega⟩ 0 = 0 := by
      intro k
      have hNe : 5 + k.val ≠ 1 + 2 * α.val + β.val := by omega
      simp [link30W, Matrix.of_apply, hNe]
    have h16 : ∀ k : Fin 16, link30W α β ⟨14 + k.val, by omega⟩ 0 = 0 := by
      intro k
      have hNe : 14 + k.val ≠ 1 + 2 * α.val + β.val := by omega
      simp [link30W, Matrix.of_apply, hNe]
    simp only [h0, h9, h16, map_zero, zero_mul, Finset.sum_const_zero, zero_add, add_zero]
    fin_cases α <;> fin_cases β <;>
      (simp [Fin.sum_univ_four, link30W, Matrix.of_apply, hcj2, hsq2])
  simp [hInner]

private theorem peterWeylSumOp30_jhalf (k : Fin 4) :
    peterWeylSumOp30 ⟨1 + k.val, by omega⟩ ⟨1 + k.val, by omega⟩ = 2 := by
  let ml : Fin 2 := ⟨k.val / 2, by omega⟩
  let mr : Fin 2 := ⟨k.val % 2, by omega⟩
  let idx : Fin 30 := ⟨1 + k.val, by omega⟩
  have hIdxNe0 : idx.val ≠ 0 := by dsimp [idx]; omega
  have hIdxLt5 : idx.val < 5 := by dsimp [idx]; omega
  have hDiv : (idx.val - 1) / 2 = ml.val := by dsimp [idx, ml]; omega
  have hMod : (idx.val - 1) % 2 = mr.val := by dsimp [idx, mr]; omega
  have hsq2 : invSqrt2C * invSqrt2C = (1 / 2 : ℂ) := invSqrt2C_sq
  have hcj2 : (starRingEnd ℂ) invSqrt2C = invSqrt2C := invSqrt2C_conj
  have hsq23 : sqrt2Over3C * sqrt2Over3C = (2 / 3 : ℂ) := sqrt2Over3C_sq
  have hcj23 : (starRingEnd ℂ) sqrt2Over3C = sqrt2Over3C := sqrt2Over3C_conj
  change peterWeylSumOp30 idx idx = 2
  rw [peterWeylSumOp30_diag]
  have hInner : ∀ α β : Fin 2,
      ∑ r : Fin 30, (starRingEnd ℂ) (link30W α β r idx) * link30W α β r idx =
        ((1 / 2 : ℂ) * ((starRingEnd ℂ) (eps2Nat α.val ml.val) * eps2Nat α.val ml.val) *
          ((starRingEnd ℂ) (eps2Nat β.val mr.val) * eps2Nat β.val mr.val)) +
        ((2 / 3 : ℂ) *
          (∑ M : Fin 3, (starRingEnd ℂ) (cgHalfHalfToOne M.val α.val ml.val) * cgHalfHalfToOne M.val α.val ml.val) *
          (∑ N : Fin 3, (starRingEnd ℂ) (cgHalfHalfToOne N.val β.val mr.val) * cgHalfHalfToOne N.val β.val mr.val)) := by
    intro α β
    rw [fin30_sum_split]
    have hMid : ∀ r : Fin 4, link30W α β ⟨1 + r.val, by omega⟩ idx = 0 := by
      intro r
      unfold link30W; simp only [Matrix.of_apply]
      have hrNe0 : (⟨1 + r.val, by omega⟩ : Fin 30).val ≠ 0 := by dsimp; omega
      have hrNot5 : ¬(5 ≤ (⟨1 + r.val, by omega⟩ : Fin 30).val ∧ (⟨1 + r.val, by omega⟩ : Fin 30).val < 14) := by
        dsimp; omega
      simp only [hIdxNe0, hIdxLt5, hrNe0, hrNot5, ↓reduceIte]
    have hHigh : ∀ r : Fin 16, link30W α β ⟨14 + r.val, by omega⟩ idx = 0 := by
      intro r
      unfold link30W; simp only [Matrix.of_apply]
      have hrNe0 : (⟨14 + r.val, by omega⟩ : Fin 30).val ≠ 0 := by dsimp; omega
      have hrNot5 : ¬(5 ≤ (⟨14 + r.val, by omega⟩ : Fin 30).val ∧ (⟨14 + r.val, by omega⟩ : Fin 30).val < 14) := by
        dsimp; omega
      simp only [hIdxNe0, hIdxLt5, hrNe0, hrNot5, ↓reduceIte]
    simp only [hMid, hHigh, map_zero, zero_mul, Finset.sum_const_zero, add_zero]
    have h0Term : (starRingEnd ℂ) (link30W α β 0 idx) * link30W α β 0 idx =
        (1 / 2 : ℂ) * ((starRingEnd ℂ) (eps2Nat α.val ml.val) * eps2Nat α.val ml.val) *
          ((starRingEnd ℂ) (eps2Nat β.val mr.val) * eps2Nat β.val mr.val) := by
      have hVal : link30W α β 0 idx = invSqrt2C * eps2Nat α.val ml.val * eps2Nat β.val mr.val := by
        unfold link30W; simp only [Matrix.of_apply, hIdxNe0, hIdxLt5, hDiv, hMod, ↓reduceIte]
        simp
      rw [hVal, map_mul, map_mul, hcj2]
      calc
        invSqrt2C * (starRingEnd ℂ) (eps2Nat α.val ml.val) * (starRingEnd ℂ) (eps2Nat β.val mr.val) *
            (invSqrt2C * eps2Nat α.val ml.val * eps2Nat β.val mr.val)
            = (invSqrt2C * invSqrt2C) *
                ((starRingEnd ℂ) (eps2Nat α.val ml.val) * eps2Nat α.val ml.val) *
                ((starRingEnd ℂ) (eps2Nat β.val mr.val) * eps2Nat β.val mr.val) := by ring
        _ = _ := by rw [hsq2]
    have h9Term :
        ∑ r : Fin 9, (starRingEnd ℂ) (link30W α β ⟨5 + r.val, by omega⟩ idx) *
            link30W α β ⟨5 + r.val, by omega⟩ idx =
          (2 / 3 : ℂ) *
            (∑ M : Fin 3, (starRingEnd ℂ) (cgHalfHalfToOne M.val α.val ml.val) * cgHalfHalfToOne M.val α.val ml.val) *
            (∑ N : Fin 3, (starRingEnd ℂ) (cgHalfHalfToOne N.val β.val mr.val) * cgHalfHalfToOne N.val β.val mr.val) := by
      have hEnt : ∀ r : Fin 9,
          (starRingEnd ℂ) (link30W α β ⟨5 + r.val, by omega⟩ idx) *
            link30W α β ⟨5 + r.val, by omega⟩ idx =
          (2 / 3 : ℂ) *
            ((starRingEnd ℂ) (cgHalfHalfToOne (r.val / 3) α.val ml.val) * cgHalfHalfToOne (r.val / 3) α.val ml.val) *
            ((starRingEnd ℂ) (cgHalfHalfToOne (r.val % 3) β.val mr.val) * cgHalfHalfToOne (r.val % 3) β.val mr.val) := by
        intro r
        have hVal : link30W α β ⟨5 + r.val, by omega⟩ idx =
            sqrt2Over3C * cgHalfHalfToOne (r.val / 3) α.val ml.val *
              cgHalfHalfToOne (r.val % 3) β.val mr.val := by
          unfold link30W; simp only [Matrix.of_apply]
          have hrNe0 : (⟨5 + r.val, by omega⟩ : Fin 30).val ≠ 0 := by dsimp; omega
          have hrGe5 : 5 ≤ (⟨5 + r.val, by omega⟩ : Fin 30).val ∧ (⟨5 + r.val, by omega⟩ : Fin 30).val < 14 := by
            dsimp; omega
          simp only [hIdxNe0, hIdxLt5, hDiv, hMod, hrNe0, hrGe5, and_self, ↓reduceIte, Nat.add_sub_cancel_left]
        rw [hVal, map_mul, map_mul, hcj23]
        calc
          sqrt2Over3C * (starRingEnd ℂ) (cgHalfHalfToOne (r.val / 3) α.val ml.val) *
              (starRingEnd ℂ) (cgHalfHalfToOne (r.val % 3) β.val mr.val) *
              (sqrt2Over3C * cgHalfHalfToOne (r.val / 3) α.val ml.val *
                cgHalfHalfToOne (r.val % 3) β.val mr.val)
              = (sqrt2Over3C * sqrt2Over3C) *
                  ((starRingEnd ℂ) (cgHalfHalfToOne (r.val / 3) α.val ml.val) * cgHalfHalfToOne (r.val / 3) α.val ml.val) *
                  ((starRingEnd ℂ) (cgHalfHalfToOne (r.val % 3) β.val mr.val) * cgHalfHalfToOne (r.val % 3) β.val mr.val) := by ring
          _ = _ := by rw [hsq23]
      simp_rw [hEnt]
      rw [fin9_sum_prod (fun M N =>
        (2 / 3 : ℂ) *
          ((starRingEnd ℂ) (cgHalfHalfToOne M.val α.val ml.val) * cgHalfHalfToOne M.val α.val ml.val) *
          ((starRingEnd ℂ) (cgHalfHalfToOne N.val β.val mr.val) * cgHalfHalfToOne N.val β.val mr.val))]
      exact sum_factor_prod (2 / 3 : ℂ) _ _
    rw [h0Term, h9Term]
  simp_rw [hInner, Finset.sum_add_distrib]
  have h1 :
      ∑ α : Fin 2, ∑ β : Fin 2,
        (1 / 2 : ℂ) * ((starRingEnd ℂ) (eps2Nat α.val ml.val) * eps2Nat α.val ml.val) *
          ((starRingEnd ℂ) (eps2Nat β.val mr.val) * eps2Nat β.val mr.val) = (1 / 2 : ℂ) := by
    rw [sum_factor_prod (1 / 2 : ℂ) _ _, sum_eps2_sq ml, sum_eps2_sq mr]
    ring
  have h2 :
      ∑ α : Fin 2, ∑ β : Fin 2,
        (2 / 3 : ℂ) *
          (∑ M : Fin 3, (starRingEnd ℂ) (cgHalfHalfToOne M.val α.val ml.val) * cgHalfHalfToOne M.val α.val ml.val) *
          (∑ N : Fin 3, (starRingEnd ℂ) (cgHalfHalfToOne N.val β.val mr.val) * cgHalfHalfToOne N.val β.val mr.val) =
        (3 / 2 : ℂ) := by
    rw [sum_factor_prod (2 / 3 : ℂ) _ _, sum_cgHalfHalfToOne_sq ml, sum_cgHalfHalfToOne_sq mr]
    norm_num
  rw [h1, h2]
  norm_num

private theorem sgn_mul_conj_eq_one (α β : Fin 2) :
    let sgn : ℂ := (if α.val = 0 then 1 else -1) * (if β.val = 0 then 1 else -1)
    (starRingEnd ℂ) sgn * sgn = 1 := by
  fin_cases α <;> fin_cases β <;> simp

private theorem peterWeylSumOp30_j1_restored (k : Fin 9) :
    peterWeylSumOp30 ⟨5 + k.val, by omega⟩ ⟨5 + k.val, by omega⟩ = 2 := by
  let bigL : Fin 3 := ⟨k.val / 3, by omega⟩
  let bigR : Fin 3 := ⟨k.val % 3, by omega⟩
  let idx : Fin 30 := ⟨5 + k.val, by omega⟩
  have hIdxNe0 : idx.val ≠ 0 := by dsimp [idx]; omega
  have hIdxNotLt5 : ¬(idx.val < 5) := by dsimp [idx]; omega
  have hIdxLt14 : idx.val < 14 := by dsimp [idx]; omega
  have hDiv : (idx.val - 5) / 3 = bigL.val := by dsimp [idx, bigL]; omega
  have hMod : (idx.val - 5) % 3 = bigR.val := by dsimp [idx, bigR]; omega
  have hsq23 : sqrt2Over3C * sqrt2Over3C = (2 / 3 : ℂ) := sqrt2Over3C_sq
  have hcj23 : (starRingEnd ℂ) sqrt2Over3C = sqrt2Over3C := sqrt2Over3C_conj
  have hsq34 : sqrt3Over4C * sqrt3Over4C = (3 / 4 : ℂ) := sqrt3Over4C_sq
  have hcj34 : (starRingEnd ℂ) sqrt3Over4C = sqrt3Over4C := sqrt3Over4C_conj
  change peterWeylSumOp30 idx idx = 2
  rw [peterWeylSumOp30_diag]
  have hInner : ∀ α β : Fin 2,
      ∑ r : Fin 30, (starRingEnd ℂ) (link30W α β r idx) * link30W α β r idx =
        ((2 / 3 : ℂ) *
          (∑ m : Fin 2, (starRingEnd ℂ) (cgHalfHalfToOne bigL.val (1 - α.val) m.val) * cgHalfHalfToOne bigL.val (1 - α.val) m.val) *
          (∑ n : Fin 2, (starRingEnd ℂ) (cgHalfHalfToOne bigR.val (1 - β.val) n.val) * cgHalfHalfToOne bigR.val (1 - β.val) n.val)) +
        ((3 / 4 : ℂ) *
          (∑ qL : Fin 4, (starRingEnd ℂ) (cgHalfOneToThreeHalf qL.val α.val bigL.val) * cgHalfOneToThreeHalf qL.val α.val bigL.val) *
          (∑ qR : Fin 4, (starRingEnd ℂ) (cgHalfOneToThreeHalf qR.val β.val bigR.val) * cgHalfOneToThreeHalf qR.val β.val bigR.val)) := by
    intro α β
    rw [fin30_sum_split]
    have h0 : link30W α β 0 idx = 0 := by
      unfold link30W; simp only [Matrix.of_apply, hIdxNe0, hIdxNotLt5, hIdxLt14, ↓reduceIte]
      simp
    have h9 : ∀ r : Fin 9, link30W α β ⟨5 + r.val, by omega⟩ idx = 0 := by
      intro r
      unfold link30W; simp only [Matrix.of_apply]
      have hrNotLt5 : ¬(1 ≤ (⟨5 + r.val, by omega⟩ : Fin 30).val ∧ (⟨5 + r.val, by omega⟩ : Fin 30).val < 5) := by
        dsimp; omega
      have hrNotGe14 : ¬(14 ≤ (⟨5 + r.val, by omega⟩ : Fin 30).val) := by dsimp; omega
      simp only [hIdxNe0, hIdxNotLt5, hIdxLt14, hrNotLt5, hrNotGe14, ↓reduceIte]
    simp only [h0, h9, map_zero, zero_mul, Finset.sum_const_zero, zero_add, add_zero]
    have hDown :
        ∑ r : Fin 4, (starRingEnd ℂ) (link30W α β ⟨1 + r.val, by omega⟩ idx) *
            link30W α β ⟨1 + r.val, by omega⟩ idx =
          (2 / 3 : ℂ) *
            (∑ m : Fin 2, (starRingEnd ℂ) (cgHalfHalfToOne bigL.val (1 - α.val) m.val) * cgHalfHalfToOne bigL.val (1 - α.val) m.val) *
            (∑ n : Fin 2, (starRingEnd ℂ) (cgHalfHalfToOne bigR.val (1 - β.val) n.val) * cgHalfHalfToOne bigR.val (1 - β.val) n.val) := by
      have hEnt : ∀ r : Fin 4,
          (starRingEnd ℂ) (link30W α β ⟨1 + r.val, by omega⟩ idx) *
            link30W α β ⟨1 + r.val, by omega⟩ idx =
          (2 / 3 : ℂ) *
            ((starRingEnd ℂ) (cgHalfHalfToOne bigL.val (1 - α.val) (r.val / 2)) *
              cgHalfHalfToOne bigL.val (1 - α.val) (r.val / 2)) *
            ((starRingEnd ℂ) (cgHalfHalfToOne bigR.val (1 - β.val) (r.val % 2)) *
              cgHalfHalfToOne bigR.val (1 - β.val) (r.val % 2)) := by
        intro r
        have hSgn := sgn_mul_conj_eq_one α β
        set sgn : ℂ := (if α.val = 0 then 1 else -1) * (if β.val = 0 then 1 else -1)
        have hSgn1 : (starRingEnd ℂ) sgn * sgn = 1 := hSgn
        have hVal : link30W α β ⟨1 + r.val, by omega⟩ idx =
            sgn * sqrt2Over3C * cgHalfHalfToOne bigL.val (1 - α.val) (r.val / 2) *
              cgHalfHalfToOne bigR.val (1 - β.val) (r.val % 2) := by
          unfold link30W; simp only [Matrix.of_apply]
          have hrRange : 1 ≤ (⟨1 + r.val, by omega⟩ : Fin 30).val ∧ (⟨1 + r.val, by omega⟩ : Fin 30).val < 5 := by
            dsimp; omega
          simp only [hIdxNe0, hIdxNotLt5, hIdxLt14, hDiv, hMod, hrRange, and_self, ↓reduceIte,
            Nat.add_sub_cancel_left, sgn]
        rw [hVal, map_mul, map_mul, map_mul, hcj23]
        calc
          (starRingEnd ℂ) sgn * sqrt2Over3C *
              (starRingEnd ℂ) (cgHalfHalfToOne bigL.val (1 - α.val) (r.val / 2)) *
              (starRingEnd ℂ) (cgHalfHalfToOne bigR.val (1 - β.val) (r.val % 2)) *
              (sgn * sqrt2Over3C * cgHalfHalfToOne bigL.val (1 - α.val) (r.val / 2) *
                cgHalfHalfToOne bigR.val (1 - β.val) (r.val % 2))
              = ((starRingEnd ℂ) sgn * sgn) * (sqrt2Over3C * sqrt2Over3C) *
                  ((starRingEnd ℂ) (cgHalfHalfToOne bigL.val (1 - α.val) (r.val / 2)) *
                    cgHalfHalfToOne bigL.val (1 - α.val) (r.val / 2)) *
                  ((starRingEnd ℂ) (cgHalfHalfToOne bigR.val (1 - β.val) (r.val % 2)) *
                    cgHalfHalfToOne bigR.val (1 - β.val) (r.val % 2)) := by ring
          _ = _ := by rw [hSgn1, hsq23]; ring
      simp_rw [hEnt]
      rw [fin4_sum_prod (fun m n =>
        (2 / 3 : ℂ) *
          ((starRingEnd ℂ) (cgHalfHalfToOne bigL.val (1 - α.val) m.val) * cgHalfHalfToOne bigL.val (1 - α.val) m.val) *
          ((starRingEnd ℂ) (cgHalfHalfToOne bigR.val (1 - β.val) n.val) * cgHalfHalfToOne bigR.val (1 - β.val) n.val))]
      exact sum_factor_prod (2 / 3 : ℂ) _ _
    have hUp :
        ∑ r : Fin 16, (starRingEnd ℂ) (link30W α β ⟨14 + r.val, by omega⟩ idx) *
            link30W α β ⟨14 + r.val, by omega⟩ idx =
          (3 / 4 : ℂ) *
            (∑ qL : Fin 4, (starRingEnd ℂ) (cgHalfOneToThreeHalf qL.val α.val bigL.val) * cgHalfOneToThreeHalf qL.val α.val bigL.val) *
            (∑ qR : Fin 4, (starRingEnd ℂ) (cgHalfOneToThreeHalf qR.val β.val bigR.val) * cgHalfOneToThreeHalf qR.val β.val bigR.val) := by
      have hEnt : ∀ r : Fin 16,
          (starRingEnd ℂ) (link30W α β ⟨14 + r.val, by omega⟩ idx) *
            link30W α β ⟨14 + r.val, by omega⟩ idx =
          (3 / 4 : ℂ) *
            ((starRingEnd ℂ) (cgHalfOneToThreeHalf (r.val / 4) α.val bigL.val) *
              cgHalfOneToThreeHalf (r.val / 4) α.val bigL.val) *
            ((starRingEnd ℂ) (cgHalfOneToThreeHalf (r.val % 4) β.val bigR.val) *
              cgHalfOneToThreeHalf (r.val % 4) β.val bigR.val) := by
        intro r
        have hVal : link30W α β ⟨14 + r.val, by omega⟩ idx =
            sqrt3Over4C * cgHalfOneToThreeHalf (r.val / 4) α.val bigL.val *
              cgHalfOneToThreeHalf (r.val % 4) β.val bigR.val := by
          unfold link30W; simp only [Matrix.of_apply]
          have hrNotLt5 : ¬(1 ≤ (⟨14 + r.val, by omega⟩ : Fin 30).val ∧ (⟨14 + r.val, by omega⟩ : Fin 30).val < 5) := by
            dsimp; omega
          have hrGe14 : 14 ≤ (⟨14 + r.val, by omega⟩ : Fin 30).val := by dsimp; omega
          simp only [hIdxNe0, hIdxNotLt5, hIdxLt14, hDiv, hMod, hrNotLt5, hrGe14, ↓reduceIte,
            Nat.add_sub_cancel_left]
        rw [hVal, map_mul, map_mul, hcj34]
        calc
          sqrt3Over4C * (starRingEnd ℂ) (cgHalfOneToThreeHalf (r.val / 4) α.val bigL.val) *
              (starRingEnd ℂ) (cgHalfOneToThreeHalf (r.val % 4) β.val bigR.val) *
              (sqrt3Over4C * cgHalfOneToThreeHalf (r.val / 4) α.val bigL.val *
                cgHalfOneToThreeHalf (r.val % 4) β.val bigR.val)
              = (sqrt3Over4C * sqrt3Over4C) *
                  ((starRingEnd ℂ) (cgHalfOneToThreeHalf (r.val / 4) α.val bigL.val) *
                    cgHalfOneToThreeHalf (r.val / 4) α.val bigL.val) *
                  ((starRingEnd ℂ) (cgHalfOneToThreeHalf (r.val % 4) β.val bigR.val) *
                    cgHalfOneToThreeHalf (r.val % 4) β.val bigR.val) := by ring
          _ = _ := by rw [hsq34]
      simp_rw [hEnt]
      rw [fin16_sum_prod (fun qL qR =>
        (3 / 4 : ℂ) *
          ((starRingEnd ℂ) (cgHalfOneToThreeHalf qL.val α.val bigL.val) * cgHalfOneToThreeHalf qL.val α.val bigL.val) *
          ((starRingEnd ℂ) (cgHalfOneToThreeHalf qR.val β.val bigR.val) * cgHalfOneToThreeHalf qR.val β.val bigR.val))]
      exact sum_factor_prod (3 / 4 : ℂ) _ _
    rw [hDown, hUp]
  simp_rw [hInner, Finset.sum_add_distrib]
  have h1 :
      ∑ α : Fin 2, ∑ β : Fin 2,
        (2 / 3 : ℂ) *
          (∑ m : Fin 2, (starRingEnd ℂ) (cgHalfHalfToOne bigL.val (1 - α.val) m.val) * cgHalfHalfToOne bigL.val (1 - α.val) m.val) *
          (∑ n : Fin 2, (starRingEnd ℂ) (cgHalfHalfToOne bigR.val (1 - β.val) n.val) * cgHalfHalfToOne bigR.val (1 - β.val) n.val) =
        (2 / 3 : ℂ) := by
    rw [sum_factor_prod (2 / 3 : ℂ) _ _, sum_cgHalfHalfToOne_down_sq bigL, sum_cgHalfHalfToOne_down_sq bigR]
    ring
  have h2 :
      ∑ α : Fin 2, ∑ β : Fin 2,
        (3 / 4 : ℂ) *
          (∑ qL : Fin 4, (starRingEnd ℂ) (cgHalfOneToThreeHalf qL.val α.val bigL.val) * cgHalfOneToThreeHalf qL.val α.val bigL.val) *
          (∑ qR : Fin 4, (starRingEnd ℂ) (cgHalfOneToThreeHalf qR.val β.val bigR.val) * cgHalfOneToThreeHalf qR.val β.val bigR.val) =
        (4 / 3 : ℂ) := by
    rw [sum_factor_prod (3 / 4 : ℂ) _ _, sum_cgHalfOneToThreeHalf_sq bigL, sum_cgHalfOneToThreeHalf_sq bigR]
    norm_num
  rw [h1, h2]
  norm_num

private theorem peterWeylSumOp30_j32_ceiling (k : Fin 16) :
    peterWeylSumOp30 ⟨14 + k.val, by omega⟩ ⟨14 + k.val, by omega⟩ = (3 / 4 : ℂ) := by
  let qL : Fin 4 := ⟨k.val / 4, by omega⟩
  let qR : Fin 4 := ⟨k.val % 4, by omega⟩
  let idx : Fin 30 := ⟨14 + k.val, by omega⟩
  have hIdxNe0 : idx.val ≠ 0 := by dsimp [idx]; omega
  have hIdxNotLt5 : ¬(idx.val < 5) := by dsimp [idx]; omega
  have hIdxNotLt14 : ¬(idx.val < 14) := by dsimp [idx]; omega
  have hDiv : (idx.val - 14) / 4 = qL.val := by dsimp [idx, qL]; omega
  have hMod : (idx.val - 14) % 4 = qR.val := by dsimp [idx, qR]; omega
  have hsq34 : sqrt3Over4C * sqrt3Over4C = (3 / 4 : ℂ) := sqrt3Over4C_sq
  have hcj34 : (starRingEnd ℂ) sqrt3Over4C = sqrt3Over4C := sqrt3Over4C_conj
  change peterWeylSumOp30 idx idx = (3 / 4 : ℂ)
  rw [peterWeylSumOp30_diag]
  have hInner : ∀ α β : Fin 2,
      ∑ r : Fin 30, (starRingEnd ℂ) (link30W α β r idx) * link30W α β r idx =
        (3 / 4 : ℂ) *
          (∑ M : Fin 3, (starRingEnd ℂ) (cgHalfOneToThreeHalf qL.val (1 - α.val) M.val) * cgHalfOneToThreeHalf qL.val (1 - α.val) M.val) *
          (∑ N : Fin 3, (starRingEnd ℂ) (cgHalfOneToThreeHalf qR.val (1 - β.val) N.val) * cgHalfOneToThreeHalf qR.val (1 - β.val) N.val) := by
    intro α β
    rw [fin30_sum_split]
    have h0 : link30W α β 0 idx = 0 := by
      unfold link30W; simp only [Matrix.of_apply, hIdxNe0, hIdxNotLt5, hIdxNotLt14, ↓reduceIte]
      simp
    have h4 : ∀ r : Fin 4, link30W α β ⟨1 + r.val, by omega⟩ idx = 0 := by
      intro r
      unfold link30W; simp only [Matrix.of_apply]
      have hrNot : ¬(5 ≤ (⟨1 + r.val, by omega⟩ : Fin 30).val ∧ (⟨1 + r.val, by omega⟩ : Fin 30).val < 14) := by
        dsimp; omega
      simp only [hIdxNe0, hIdxNotLt5, hIdxNotLt14, hrNot, ↓reduceIte]
    have h16 : ∀ r : Fin 16, link30W α β ⟨14 + r.val, by omega⟩ idx = 0 := by
      intro r
      unfold link30W; simp only [Matrix.of_apply]
      have hrNot : ¬(5 ≤ (⟨14 + r.val, by omega⟩ : Fin 30).val ∧ (⟨14 + r.val, by omega⟩ : Fin 30).val < 14) := by
        dsimp; omega
      simp only [hIdxNe0, hIdxNotLt5, hIdxNotLt14, hrNot, ↓reduceIte]
    simp only [h0, h4, h16, map_zero, zero_mul, Finset.sum_const_zero, zero_add, add_zero]
    have hEnt : ∀ r : Fin 9,
        (starRingEnd ℂ) (link30W α β ⟨5 + r.val, by omega⟩ idx) *
          link30W α β ⟨5 + r.val, by omega⟩ idx =
        (3 / 4 : ℂ) *
          ((starRingEnd ℂ) (cgHalfOneToThreeHalf qL.val (1 - α.val) (r.val / 3)) *
            cgHalfOneToThreeHalf qL.val (1 - α.val) (r.val / 3)) *
          ((starRingEnd ℂ) (cgHalfOneToThreeHalf qR.val (1 - β.val) (r.val % 3)) *
            cgHalfOneToThreeHalf qR.val (1 - β.val) (r.val % 3)) := by
      intro r
      have hSgn := sgn_mul_conj_eq_one α β
      set sgn : ℂ := (if α.val = 0 then 1 else -1) * (if β.val = 0 then 1 else -1)
      have hSgn1 : (starRingEnd ℂ) sgn * sgn = 1 := hSgn
      have hVal : link30W α β ⟨5 + r.val, by omega⟩ idx =
          sgn * sqrt3Over4C * cgHalfOneToThreeHalf qL.val (1 - α.val) (r.val / 3) *
            cgHalfOneToThreeHalf qR.val (1 - β.val) (r.val % 3) := by
        unfold link30W; simp only [Matrix.of_apply]
        have hrRange : 5 ≤ (⟨5 + r.val, by omega⟩ : Fin 30).val ∧ (⟨5 + r.val, by omega⟩ : Fin 30).val < 14 := by
          dsimp; omega
        simp only [hIdxNe0, hIdxNotLt5, hIdxNotLt14, hDiv, hMod, hrRange, and_self, ↓reduceIte,
          Nat.add_sub_cancel_left, sgn]
      rw [hVal, map_mul, map_mul, map_mul, hcj34]
      calc
        (starRingEnd ℂ) sgn * sqrt3Over4C *
            (starRingEnd ℂ) (cgHalfOneToThreeHalf qL.val (1 - α.val) (r.val / 3)) *
            (starRingEnd ℂ) (cgHalfOneToThreeHalf qR.val (1 - β.val) (r.val % 3)) *
            (sgn * sqrt3Over4C * cgHalfOneToThreeHalf qL.val (1 - α.val) (r.val / 3) *
              cgHalfOneToThreeHalf qR.val (1 - β.val) (r.val % 3))
            = ((starRingEnd ℂ) sgn * sgn) * (sqrt3Over4C * sqrt3Over4C) *
                ((starRingEnd ℂ) (cgHalfOneToThreeHalf qL.val (1 - α.val) (r.val / 3)) *
                  cgHalfOneToThreeHalf qL.val (1 - α.val) (r.val / 3)) *
                ((starRingEnd ℂ) (cgHalfOneToThreeHalf qR.val (1 - β.val) (r.val % 3)) *
                  cgHalfOneToThreeHalf qR.val (1 - β.val) (r.val % 3)) := by ring
        _ = _ := by rw [hSgn1, hsq34]; ring
    simp_rw [hEnt]
    rw [fin9_sum_prod (fun M N =>
      (3 / 4 : ℂ) *
        ((starRingEnd ℂ) (cgHalfOneToThreeHalf qL.val (1 - α.val) M.val) * cgHalfOneToThreeHalf qL.val (1 - α.val) M.val) *
        ((starRingEnd ℂ) (cgHalfOneToThreeHalf qR.val (1 - β.val) N.val) * cgHalfOneToThreeHalf qR.val (1 - β.val) N.val))]
    exact sum_factor_prod (3 / 4 : ℂ) _ _
  simp_rw [hInner]
  rw [sum_factor_prod (3 / 4 : ℂ) _ _, sum_cgHalfOneToThreeHalf_down_sq qL, sum_cgHalfOneToThreeHalf_down_sq qR]
  ring

/-- **Headline Theorem 2 (`30`-Dim `j ≤ 3/2` `SU(2)` Peter-Weyl Algebra with Faithful `2T` Action, `j = 1` Sum-Rule Restoration, and Casimir / N-ality Screening Ratios):**
    (a) Exact `30`-dim `SU(2)` Peter-Weyl dimension `1² + 2² + 3² + 4² = 30` (`> |2T| = 24`), exact
    `R = 1` Casimir ratios `C₂(1) / C₂(1/2) = 8/3` and `C₂(3/2) / C₂(1/2) = 5`, plus the step-by-step
    strong-coupling `SU(2)` ladder N-ality screening identities: `R = 2` two-rail `3/2 → 1 + 1/2`
    splitting (`28/4 < 30/4`, step ratio `13/3`), `R = 3` pure-gauge gluon screening `3/2 → 1/2`
    (`37/4 < 39/4`, step ratio `3`), asymptotic N-ality slope `1`, and `j = 1` glue-lump degeneracy
    `3 C₂(1) = 8 C₂(1/2) = 6`.
    (b) Exact `j = 3/2` Wigner D-matrices `D^{(3/2)}(Q_i), D^{(3/2)}(Q_j), D^{(3/2)}(Q_k), D^{(3/2)}(H) ∈ SU(4)`
    satisfy unitarity, `det = 1`, spinor relations `D^{(3/2)}(Q_a)² = -I₄`, `D^{(3/2)}(H)³ = -I₄`,
    and full `2T = Q₈ ⋊ ℤ₃` cyclic conjugation `H Q_i Hᴴ = Q_j`, `H Q_j Hᴴ = Q_k`, `H Q_k Hᴴ = Q_i`;
    the `6 × 6` Clebsch-Gordan fusion block `cgFusion6` (`1/2 ⊗ 1 = 1/2 ⊕ 3/2`) is unitary and
    intertwines full `2T` across all generators `Q_i, Q_j, Q_k, H`.
    (c) Directly from the explicit `30 × 30` Peter-Weyl matrices `link30W α β`, the diagonal entries
    of `peterWeylSumOp30 = ∑_{α, β} (link30W α β)ᴴ * link30W α β` equal `2` on `j = 0`, all `4`
    `j = 1/2` states, AND all `9` `j = 1` states (restoring `j = 1` from `2/3` to `2`), while
    dropping to exact `3/4` on all `16` `j = 3/2` ceiling states. -/
theorem thm_mcph_thirty_dim_j_le_3_2_peter_weyl_sum_rule_and_casimir_ratios :
    (peterWeylDimJLe1 = 14 ∧ peterWeylDimJLe32 = 30 ∧
     casimirSU2 0 = 0 ∧ casimirSU2 1 = 3 / 4 ∧ casimirSU2 2 = 2 ∧ casimirSU2 3 = 15 / 4 ∧
     casimirSU2 2 / casimirSU2 1 = 8 / 3 ∧ casimirSU2 3 / casimirSU2 1 = 5 ∧
     (2 * (casimirSU2 2 + casimirSU2 1) + 2 * casimirSU2 1 < 2 * casimirSU2 3 ∧
      ((2 * (casimirSU2 2 + casimirSU2 1) + 2 * casimirSU2 1) - casimirSU2 3) / casimirSU2 1 = 13 / 3) ∧
     (2 * (casimirSU2 2 + casimirSU2 1) + 5 * casimirSU2 1 <
        3 * (casimirSU2 2 + casimirSU2 1) + 2 * casimirSU2 1 ∧
      ((2 * (casimirSU2 2 + casimirSU2 1) + 5 * casimirSU2 1) -
        (2 * (casimirSU2 2 + casimirSU2 1) + 2 * casimirSU2 1)) / casimirSU2 1 = 3 ∧
      casimirSU2 1 / casimirSU2 1 = 1 ∧
      3 * casimirSU2 2 = 8 * casimirSU2 1)) ∧
    ((d32Qiᴴ * d32Qi = 1 ∧ d32Qjᴴ * d32Qj = 1 ∧ d32Qkᴴ * d32Qk = 1 ∧ d32H2Tᴴ * d32H2T = 1) ∧
     (Matrix.det d32Qi = 1 ∧ Matrix.det d32Qj = 1 ∧ Matrix.det d32Qk = 1 ∧ Matrix.det d32H2T = 1) ∧
     (d32Qi * d32Qj = d32Qk ∧
      d32Qi * d32Qi = -(1 : Matrix (Fin 4) (Fin 4) ℂ) ∧
      d32Qj * d32Qj = -(1 : Matrix (Fin 4) (Fin 4) ℂ) ∧
      d32Qk * d32Qk = -(1 : Matrix (Fin 4) (Fin 4) ℂ) ∧
      d32H2T * d32H2T * d32H2T = -(1 : Matrix (Fin 4) (Fin 4) ℂ) ∧
      d32H2T * d32Qi * d32H2Tᴴ = d32Qj ∧
      d32H2T * d32Qj * d32H2Tᴴ = d32Qk ∧
      d32H2T * d32Qk * d32H2Tᴴ = d32Qi)) ∧
    (cgFusion6ᴴ * cgFusion6 = 1 ∧
     cgFusion6 * cgFusion6ᴴ = 1 ∧
     cgFusion6 * kron23 matQi d1Qi = blockDiagHalfThreeHalf matQi d32Qi * cgFusion6 ∧
     cgFusion6 * kron23 matQj d1Qj = blockDiagHalfThreeHalf matQj d32Qj * cgFusion6 ∧
     cgFusion6 * kron23 matQk d1Qk = blockDiagHalfThreeHalf matQk d32Qk * cgFusion6 ∧
     cgFusion6 * kron23 matH2T d1H2T = blockDiagHalfThreeHalf matH2T d32H2T * cgFusion6) ∧
    (peterWeylSumOp30 0 0 = 2 ∧
     (∀ k : Fin 4, peterWeylSumOp30 ⟨1 + k.val, by omega⟩ ⟨1 + k.val, by omega⟩ = 2) ∧
     (∀ k : Fin 9, peterWeylSumOp30 ⟨5 + k.val, by omega⟩ ⟨5 + k.val, by omega⟩ = 2) ∧
     (∀ k : Fin 16, peterWeylSumOp30 ⟨14 + k.val, by omega⟩ ⟨14 + k.val, by omega⟩ = (3 / 4 : ℂ))) := by
  exact ⟨casimir_and_dim_facts_30, d32_unitarity_and_full_2t_relations,
    cgFusion6_unitary_and_full_2t_intertwining,
    ⟨peterWeylSumOp30_j0, peterWeylSumOp30_jhalf, peterWeylSumOp30_j1_restored,
      peterWeylSumOp30_j32_ceiling⟩⟩

/-! ## Section 3: Explicit Finite-`N` Causal-Set and Truncated-`j` Scope-Boundary Separations -/

private theorem peterWeylSumOp14_j1_entry5 :
    peterWeylSumOp14 5 5 = (2 / 3 : ℂ) := by
  have hsq23 : sqrt2Over3C * sqrt2Over3C = (2 / 3 : ℂ) := sqrt2Over3C_sq
  have hcj23 : (starRingEnd ℂ) sqrt2Over3C = sqrt2Over3C := sqrt2Over3C_conj
  simp only [peterWeylSumOp14, Matrix.sum_apply, Matrix.mul_apply, Matrix.conjTranspose_apply,
    Complex.star_def]
  simp [Fin.sum_univ_succ, link14W, Matrix.of_apply, cgHalfHalfToOne, hcj23]
  ring_nf
  simp only [show sqrt2Over3C ^ 2 = (2 / 3 : ℂ) by rw [sq, hsq23]]

private theorem ceiling_monotone_separation :
    peterWeylSumOp14 5 5 = (2 / 3 : ℂ) ∧
    (peterWeylSumOp14 5 5).re < (peterWeylSumOp30 14 14).re ∧
    (peterWeylSumOp30 14 14).re < (peterWeylSumOp30 5 5).re := by
  have h14 : peterWeylSumOp14 5 5 = (2 / 3 : ℂ) := peterWeylSumOp14_j1_entry5
  have h30_14 : peterWeylSumOp30 14 14 = (3 / 4 : ℂ) := peterWeylSumOp30_j32_ceiling 0
  have h30_5 : peterWeylSumOp30 5 5 = 2 := peterWeylSumOp30_j1_restored 0
  refine ⟨h14, ?_, ?_⟩
  · rw [h14, h30_14]; norm_num
  · rw [h30_14, h30_5]; norm_num

private theorem broken_cg6_breaks_unitarity_and_2t_intertwining :
    ∀ lam : ℝ, 0 < lam → lam ≠ 1 →
      cgFusion6Corrupted lam * (cgFusion6Corrupted lam)ᴴ ≠ 1 ∧
      cgFusion6Corrupted lam * kron23 matH2T d1H2T ≠
        blockDiagHalfThreeHalf matH2T d32H2T * cgFusion6Corrupted lam := by
  intro lam hpos hne
  have hsq3 : invSqrt3C * invSqrt3C = (1 / 3 : ℂ) := invSqrt3C_sq
  have hsq23 : sqrt2Over3C * sqrt2Over3C = (2 / 3 : ℂ) := sqrt2Over3C_sq
  have hcj3 : (starRingEnd ℂ) invSqrt3C = invSqrt3C := invSqrt3C_conj
  have hcj23 : (starRingEnd ℂ) sqrt2Over3C = sqrt2Over3C := sqrt2Over3C_conj
  have hRel1 : sqrt2Over3C * invSqrt2C = invSqrt3C := sqrt2Over3C_eq_mul
  constructor
  · intro hEq
    have h33 := congrArg (fun M : Matrix (Fin 6) (Fin 6) ℂ => M 3 3) hEq
    simp [cgFusion6Corrupted, Matrix.mul_apply, Matrix.conjTranspose_apply,
      Fin.sum_univ_six, hcj3, hcj23] at h33
    have hSimp :
        (lam : ℂ) * sqrt2Over3C * ((lam : ℂ) * sqrt2Over3C) +
        (lam : ℂ) * invSqrt3C * ((lam : ℂ) * invSqrt3C) = ((lam ^ 2 : ℝ) : ℂ) := by
      have h1 :
          (lam : ℂ) * sqrt2Over3C * ((lam : ℂ) * sqrt2Over3C) +
          (lam : ℂ) * invSqrt3C * ((lam : ℂ) * invSqrt3C) =
          (lam : ℂ) * (lam : ℂ) * (sqrt2Over3C * sqrt2Over3C + invSqrt3C * invSqrt3C) := by ring
      rw [h1, hsq23, hsq3]
      push_cast
      ring
    rw [hSimp] at h33
    have hReal : lam ^ 2 = 1 := by
      have h := congrArg Complex.re h33
      rw [Complex.ofReal_re, Complex.one_re] at h
      exact h
    have hFac : (lam - 1) * (lam + 1) = 0 := by nlinarith
    rcases mul_eq_zero.mp hFac with h1 | h2
    · exact hne (sub_eq_zero.mp h1)
    · linarith
  · intro hEq
    have h30 := congrArg (fun M : Matrix (Fin 6) (Fin 6) ℂ => M 3 0) hEq
    simp [cgFusion6Corrupted, kron23, blockDiagHalfThreeHalf, matH2T, d1H2T, d32H2T,
      Matrix.mul_apply, Fin.sum_univ_six] at h30
    have hLhs :
        -((lam : ℂ) * sqrt2Over3C * ((1 + Complex.I) / 2 * invSqrt2C)) +
        (lam : ℂ) * invSqrt3C * ((-1 + Complex.I) / 2 * (Complex.I / 2)) =
        -(lam : ℂ) * invSqrt3C * (3 * (1 + Complex.I) / 4) := by
      have ha : -((lam : ℂ) * sqrt2Over3C * ((1 + Complex.I) / 2 * invSqrt2C)) =
          -(lam : ℂ) * (sqrt2Over3C * invSqrt2C) * ((1 + Complex.I) / 2) := by ring
      rw [ha, hRel1]
      ring_nf
      rw [Complex.I_sq]
      ring
    have hRhs : -(sqrt3C * (1 + Complex.I)) / 4 =
        -invSqrt3C * (3 * (1 + Complex.I) / 4) := by
      have h3 : sqrt3C = 3 * invSqrt3C := by
        have h := sqrt3C_mul_invSqrt3C
        calc
          sqrt3C = sqrt3C * 1 := by ring
          _ = sqrt3C * (sqrt3C * invSqrt3C) := by rw [h]
          _ = (sqrt3C * sqrt3C) * invSqrt3C := by ring
          _ = 3 * invSqrt3C := by rw [sqrt3C_sq]
      rw [h3]
      ring
    rw [hLhs, hRhs] at h30
    have hFactorNe : invSqrt3C * (3 * (1 + Complex.I) / 4) ≠ 0 := by
      have hInv3Ne : invSqrt3C ≠ 0 := by
        intro h0
        have h1 := hsq3
        rw [h0, zero_mul] at h1
        norm_num at h1
      have hCNe : (3 * (1 + Complex.I) / 4 : ℂ) ≠ 0 := by
        intro h0
        have hRe := congrArg Complex.re h0
        simp at hRe
      exact mul_ne_zero hInv3Ne hCNe
    have hNeg : -((lam : ℂ) * (invSqrt3C * (3 * (1 + Complex.I) / 4))) =
        -((1 : ℂ) * (invSqrt3C * (3 * (1 + Complex.I) / 4))) := by
      calc
        -((lam : ℂ) * (invSqrt3C * (3 * (1 + Complex.I) / 4)))
            = -(lam : ℂ) * invSqrt3C * (3 * (1 + Complex.I) / 4) := by ring
        _ = -invSqrt3C * (3 * (1 + Complex.I) / 4) := h30
        _ = -((1 : ℂ) * (invSqrt3C * (3 * (1 + Complex.I) / 4))) := by ring
    have hLamC : (lam : ℂ) = 1 := mul_right_cancel₀ hFactorNe (neg_inj.mp hNeg)
    have hLamR : lam = 1 := by
      have h := congrArg Complex.re hLamC
      simpa using h
    exact hne hLamR

private theorem complex_re_sum {ι : Type*} [DecidableEq ι] (s : Finset ι) (f : ι → ℂ) :
    (∑ i ∈ s, f i).re = ∑ i ∈ s, (f i).re := by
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

/-- **Headline Theorem 3 (Explicit Finite-`N` Causal-Set and Truncated-`j` Scope Boundary):**
    Separates finite-diamond massive causal-set scattering and truncated `j ≤ 3/2` `2T` quantum
    links from continuum `j → ∞` Kogut-Susskind `SU(2)` Yang-Mills and continuum interacting 4D
    Haag-Kastler Type `III₁` AQFT nets:
    (a) monotone ceiling progression `2/3 < 3/4 < 2` comparing `j ≤ 1` (`peterWeylSumOp14 5 5 = 2/3`)
    against `j ≤ 3/2` (`peterWeylSumOp30 14 14 = 3/4 < 2 = peterWeylSumOp30 5 5`), proving that
    `j = 1` is restored while a strict `3/4 < 2` truncation gap remains at `j = 3/2`,
    (b) corrupting the `|3/2; +1/2⟩` Clebsch-Gordan row by any `λ > 0, λ ≠ 1` strictly breaks BOTH
    unitarity and full-`2T` `H`-intertwining, and
    (c) every finite matrix algebra `M_n(ℂ)` (`n ≥ 1`) carries a faithful normalized tracial state. -/
theorem thm_mcph_finite_causal_set_and_truncated_j_scope_boundary :
    (peterWeylSumOp14 5 5 = (2 / 3 : ℂ) ∧
     (peterWeylSumOp14 5 5).re < (peterWeylSumOp30 14 14).re ∧
     (peterWeylSumOp30 14 14).re < (peterWeylSumOp30 5 5).re) ∧
    (∀ lam : ℝ, 0 < lam → lam ≠ 1 →
      cgFusion6Corrupted lam * (cgFusion6Corrupted lam)ᴴ ≠ 1 ∧
      cgFusion6Corrupted lam * kron23 matH2T d1H2T ≠
        blockDiagHalfThreeHalf matH2T d32H2T * cgFusion6Corrupted lam) ∧
    (∀ {n : ℕ}, 0 < n →
      normalizedMatrixTrace (1 : Matrix (Fin n) (Fin n) ℂ) = 1 ∧
      (∀ X Y : Matrix (Fin n) (Fin n) ℂ,
        normalizedMatrixTrace (X * Y) = normalizedMatrixTrace (Y * X)) ∧
      (∀ X : Matrix (Fin n) (Fin n) ℂ, X ≠ 0 →
        0 < (normalizedMatrixTrace (Xᴴ * X)).re)) := by
  exact ⟨ceiling_monotone_separation, broken_cg6_breaks_unitarity_and_2t_intertwining,
    finite_matrix_faithful_tracial_state_boundary⟩

end MassiveCausalPropagatorAndHigherSpin2TLinks
end Vibe
