module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Finset.Card
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Dimension.Finrank
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.ToLin

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.SpecialFunctions.Log.Deriv
import Mathlib.Analysis.SpecialFunctions.Sqrt
import Mathlib.LinearAlgebra.Dimension.Constructions
import Mathlib.LinearAlgebra.Dimension.DivisionRing
import Mathlib.LinearAlgebra.Dimension.RankNullity
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Five-Dimensional BKLS Fluid-Gravity, Busemann Conformal Completion, and Fractal `D₄` Wavelet Bridge

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) exact 5D Poincaré `AdS₅` metric, `HasDerivAt` metric/Christoffel derivatives (`∑_a Γ^a_{a 4} = -5/z`),
    Ricci identity `R_{AB} = -(4/L²) g_{AB}`, 5D determinant/Weyl scaling (`√|det(Ω² M)| = Ω⁵ √|det M|`),
    Voss-Weyl `HasDerivAt` derivation of `θ̄ = Ω⁻¹(θ + 4 N(ln Ω))`, Busemann completion `Ω_θ = z/L`
    (`ḡ = η`, `θ̄ = 0`, `N̄^4 = -1`, `Ξ = L Ω_θ'(0) = 1`), 5D current 4-form invariance (`Ω > 0`), and
    discrete 5D cochain conservation `d_4 𝕁 = 0 ⟹ d_3 𝒥_brane = -𝒮_radial` (`d_3 𝒥_brane + 𝒮_radial = 0`).
(2) exact `D4Q25 → D3Q19` projection and rank-4 `SO(3)` isotropy vs cubic `D3Q7` anisotropy (`1/16`)
    and `Π_{ij} ≡ 0` no-go, plus the 5D BKLS (`1101.2451`) metric, exact cutoff inverse `g⁻¹`, `HasDerivAt`
    radial derivative `∂_r g`, unit normal `n^A`, exact `ε`-scaled `K_{μν}` and `T_{μν}^{BY}`, flat-cutoff
    Codazzi divergence `D^ν K_{iν} - D_i K = -(1/2) D^ν T_{iν}^{BY, hydro} = -E_i/(2 r_c^{3/2})`, and `Θ = 0` uniqueness.
(3) genuine `D₄ ⊂ ℤ⁴` lattice preservation under `π = 1 + i`, `π² D₄ = 2 D₄`, `D₄ / π D₄ ≅ ℤ₂ × ℤ₂`,
    4-channel Walsh-Hadamard wavelet defect balance, scale-neutral threshold `e^{-α_c} = b^{-1/2}`,
    and discrete harmonic bulk-to-boundary rank bound plus local and global maximum principles.

Does not prove: The full 5D curved Riemann-to-Codazzi identity `G_{Ai} n^A = D^ν K_{iν} - D_i K` or
`O(ε⁵)` higher-order remainders beyond the leading hydrodynamic `O(ε)`/`O(ε²)` extrinsic curvature
`K_{μν}`, Brown-York tensor `T_{μν}^{BY, hydro}`, and flat-cutoff Codazzi divergence (full 5D numerical
Riemann/Ricci/Einstein tensors and `O(ε⁵)` remainders are verified in the companion TypeScript lab);
nonlinear 5D vacuum Einstein dynamics outside `Ma ≪ 1`, 4D radiative gravitons, or dynamical bulk
backreaction; live `L ∈ {12, 16, 24}` lattice Boltzmann trajectories, `625`-cell and `1,736`-cell
spectral condition ratios, or the companion-lab shell ratio `b = 147 / 10 = 1617 / 110` of the
`1,736`-cell `{3, 3, 3, 4, 3}` half-space ball (verified in the companion deterministic TypeScript lab);
or any retracted/unverified external numerical claims, which are excluded from this formalization.

Headline theorems:
1. `Vibe.FiveDBKLSFluidGravityBusemannConformalAndD4WaveletBridge.thm_fbcb_ads5_busemann_conformal_xi_one_and_discrete_5d_cochain_balance`
2. `Vibe.FiveDBKLSFluidGravityBusemannConformalAndD4WaveletBridge.thm_fbcb_d4q25_to_d3q19_isotropy_d3q7_nogo_and_5d_bkls_vacuum_uniqueness`
3. `Vibe.FiveDBKLSFluidGravityBusemannConformalAndD4WaveletBridge.thm_fbcb_d4_walsh_wavelet_defect_balance_scale_threshold_and_harmonic_rank`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace FiveDBKLSFluidGravityBusemannConformalAndD4WaveletBridge

open scoped BigOperators Matrix

/-! ## Section 1: Continuous 5D Poincaré `AdS₅` Busemann Conformal Completion and Discrete 5D Cochain Conservation -/

/-- Flat 5D Minkowski diagonal signature `η = diag(-1, 1, 1, 1, 1)`. -/
def eta5Diag : Fin 5 → ℝ :=
  ![-1, 1, 1, 1, 1]

/-- Flat 5D Minkowski metric matrix `η_{AB}`. -/
def eta5Mat : Matrix (Fin 5) (Fin 5) ℝ :=
  Matrix.diagonal eta5Diag

/-- 5D Poincaré `AdS₅` metric `g_{AB}(z) = (L / z)² η_{AB}`. -/
def ads5Metric (L z : ℝ) : Matrix (Fin 5) (Fin 5) ℝ :=
  ((L / z) ^ 2) • eta5Mat

/-- Inverse 5D Poincaré `AdS₅` metric `g^{AB}(z) = (z / L)² η^{AB}`. -/
def ads5MetricInv (L z : ℝ) : Matrix (Fin 5) (Fin 5) ℝ :=
  ((z / L) ^ 2) • eta5Mat

/-- Coordinate derivatives `∂_k g_{AB}(z)` of the 5D Poincaré `AdS₅` metric (nonzero along `k = 4`,
    matching `d/dz ((L / z)²) = -2 L² / z³`). -/
def ads5DMetric (L z : ℝ) (k a b : Fin 5) : ℝ :=
  if k = 4 then (-2 * L ^ 2 / z ^ 3) * eta5Mat a b else 0

/-- Exact Levi-Civita Christoffel symbols `Γ^c_{a b}` computed directly from `g^{cd}` and `∂_k g_{ij}`. -/
def ads5Christoffel (L z : ℝ) (c a b : Fin 5) : ℝ :=
  (1 / 2 : ℝ) *
    ∑ d : Fin 5,
      ads5MetricInv L z c d *
        (ads5DMetric L z a b d + ads5DMetric L z b a d - ads5DMetric L z d a b)

/-- Exact 5D Poincaré `AdS₅` Ricci tensor `R_{ab}` assembled from `∂_c Γ^c_{ab} - ∂_b Γ^c_{ac} + ΓΓ`. -/
def ads5Ricci (L z : ℝ) (a b : Fin 5) : ℝ :=
  ∑ c : Fin 5,
    ((if c = 4 then -(1 / z) * ads5Christoffel L z c a b else 0) -
      (if b = 4 then -(1 / z) * ads5Christoffel L z c a c else 0) +
      ∑ d : Fin 5,
        (ads5Christoffel L z c c d * ads5Christoffel L z d a b -
          ads5Christoffel L z c a d * ads5Christoffel L z d b c))

/-- Outward boundary-directed (`z → 0`) spacelike Busemann unit normal `N = -∂_y = -(z / L) ∂_z`. -/
def busemannNormal (L z : ℝ) : Fin 5 → ℝ :=
  ![0, 0, 0, 0, -(z / L)]

/-- Covariant horosphere expansion `θ = ∂_A N^A + Γ^A_{A B} N^B` of the Busemann normal on `AdS₅`. -/
def horosphereExpansion (L z : ℝ) : ℝ :=
  (-(1 / L)) + ∑ a : Fin 5, ads5Christoffel L z a a 4 * busemannNormal L z 4

/-- Expansion-killing Busemann conformal factor `Ω_θ(z) = z / L = exp(y / L)`. -/
def busemannOmega (L z : ℝ) : ℝ :=
  z / L

/-- Weyl-transformed normal expansion `θ̄ = Ω⁻¹ (θ + 4 N(ln Ω))` in `d = 5` dimensions. -/
def conformalExpansion5D (Ω θ nLnΩ : ℝ) : ℝ :=
  Ω⁻¹ * (θ + 4 * nLnΩ)

/-- Conformal-completion boundary ratio `Ξ = L (dΩ_θ / dz)`. -/
def busemannXi (L dOmegaDz : ℝ) : ℝ :=
  L * dOmegaDz

/-- Rescaled 5D volume density `√|det ḡ| = Ω⁵ √|det g|` under `ḡ = Ω² g` in `d = 5`. -/
def volDensity5D (sqrtAbsG Ω : ℝ) : ℝ :=
  Ω ^ 5 * sqrtAbsG

/-- Conformal weight-`-5` 5D current vector `K̄^A = Ω⁻⁵ K^A` preserving the current 4-form `ι_K ε_g`. -/
def rescaledCurrent5D (Ω K : ℝ) : ℝ :=
  Ω⁻¹ ^ 5 * K

/-- Discrete cell divergence `div(J)(u) = ∑_{v ∈ V} J(u, v)` for an edge flux `J : V → V → ℝ`. -/
def discreteDiv {V : Type} [Fintype V] (J : V → V → ℝ) (u : V) : ℝ :=
  ∑ v : V, J u v

/-- Internal brane-to-brane flux sum `∑_{u ∈ B} ∑_{v ∈ B} J(u, v)`. -/
def internalBraneFlux {V : Type} [Fintype V] (B : Finset V) (J : V → V → ℝ) : ℝ :=
  ∑ u ∈ B, ∑ v ∈ B, J u v

/-- Net radial flux leaving brane `B` into bulk `Bᶜ`, `𝒮_radial = ∑_{u ∈ B} ∑_{v ∈ Bᶜ} J(u, v)`. -/
def radialBraneFlux {V : Type} [Fintype V] [DecidableEq V] (B : Finset V) (J : V → V → ℝ) : ℝ :=
  ∑ u ∈ B, ∑ v ∈ Bᶜ, J u v

private theorem eta5Mat_mul_self : eta5Mat * eta5Mat = (1 : Matrix (Fin 5) (Fin 5) ℝ) := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [eta5Mat, eta5Diag, Matrix.mul_apply, Fin.sum_univ_five]

private theorem eta5Mat_det : Matrix.det eta5Mat = -1 := by
  unfold eta5Mat
  rw [Matrix.det_diagonal]
  simp [eta5Diag, Fin.prod_univ_five]

private theorem ads5Metric_det (L z : ℝ) :
    Matrix.det (ads5Metric L z) = -(L / z) ^ 10 := by
  unfold ads5Metric
  rw [Matrix.det_smul, eta5Mat_det, Fintype.card_fin]
  ring

private theorem ads5Metric_sqrt_abs_det (L z : ℝ) (hL : 0 < L) (hz : 0 < z) :
    Real.sqrt |Matrix.det (ads5Metric L z)| = (L / z) ^ 5 := by
  rw [ads5Metric_det, abs_neg]
  have hNonneg : 0 ≤ (L / z) ^ 5 := by positivity
  have hAbs : |(L / z) ^ 10| = ((L / z) ^ 5) ^ 2 := by
    rw [abs_of_nonneg (by positivity)]
    ring
  rw [hAbs, Real.sqrt_sq hNonneg]

private theorem weyl_5d_det_scaling (M : Matrix (Fin 5) (Fin 5) ℝ) (Ω : ℝ) (hΩ : 0 < Ω) :
    Matrix.det ((Ω ^ 2) • M) = Ω ^ 10 * Matrix.det M ∧
    Real.sqrt |Matrix.det ((Ω ^ 2) • M)| = Ω ^ 5 * Real.sqrt |Matrix.det M| := by
  have hDet : Matrix.det ((Ω ^ 2) • M) = Ω ^ 10 * Matrix.det M := by
    rw [Matrix.det_smul, Fintype.card_fin]
    ring
  refine ⟨hDet, ?_⟩
  rw [hDet, abs_mul, abs_of_pos (pow_pos hΩ 10)]
  have hSq : Ω ^ 10 = (Ω ^ 5) ^ 2 := by ring
  rw [hSq, Real.sqrt_mul (sq_nonneg _), Real.sqrt_sq (pow_nonneg hΩ.le 5)]

private theorem ads5Metric_mul_inv (L z : ℝ) (hL : L ≠ 0) (hz : z ≠ 0) :
    ads5Metric L z * ads5MetricInv L z = (1 : Matrix (Fin 5) (Fin 5) ℝ) := by
  unfold ads5Metric ads5MetricInv
  rw [Matrix.smul_mul, Matrix.mul_smul, eta5Mat_mul_self, smul_smul]
  have hOne : (L / z) ^ 2 * (z / L) ^ 2 = 1 := by
    field_simp
  rw [hOne, one_smul]

private theorem hasDerivAt_ads5Scale (L z : ℝ) (hz : z ≠ 0) :
    HasDerivAt (fun w : ℝ => (L / w) ^ 2) (-2 * L ^ 2 / z ^ 3) z := by
  have hDiv : HasDerivAt (fun w : ℝ => L / w) (-(L / z ^ 2)) z := by
    have hInv : HasDerivAt (fun w : ℝ => w⁻¹) (-(z ^ 2)⁻¹) z := hasDerivAt_inv hz
    have hMul : HasDerivAt (fun w : ℝ => L * w⁻¹) (L * -(z ^ 2)⁻¹) z := hInv.const_mul L
    convert hMul using 1
    · ext w
      exact div_eq_mul_inv L w
    · field_simp
  have hPow := hDiv.pow 2
  convert hPow using 1
  simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]
  field_simp [hz]

private theorem hasDerivAt_ads5Metric (L z : ℝ) (hz : z ≠ 0) (a b : Fin 5) :
    HasDerivAt (fun w : ℝ => ads5Metric L w a b) (ads5DMetric L z 4 a b) z := by
  have hMul :
      HasDerivAt (fun w : ℝ => (L / w) ^ 2 * eta5Mat a b)
        ((-2 * L ^ 2 / z ^ 3) * eta5Mat a b) z :=
    (hasDerivAt_ads5Scale L z hz).mul_const (eta5Mat a b)
  simpa [ads5Metric, ads5DMetric, Matrix.smul_apply, smul_eq_mul] using hMul

private theorem hasDerivAt_busemannNormal4 (L z : ℝ) :
    HasDerivAt (fun w : ℝ => busemannNormal L w 4) (-(1 / L)) z := by
  change HasDerivAt (fun w : ℝ => -(w / L)) (-(1 / L)) z
  exact ((hasDerivAt_id z).div_const L).neg

private theorem ads5Christoffel_diag_four (L z : ℝ) (hL : L ≠ 0) (hz : z ≠ 0) (a : Fin 5) :
    ads5Christoffel L z a a 4 = -(1 / z) := by
  fin_cases a <;>
    (simp [ads5Christoffel, ads5MetricInv, ads5DMetric, eta5Mat, eta5Diag, Fin.sum_univ_five]
     field_simp [hL, hz])

private theorem ads5Christoffel_trace_four (L z : ℝ) (hL : L ≠ 0) (hz : z ≠ 0) :
    (∑ a : Fin 5, ads5Christoffel L z a a 4) = -(5 / z) := by
  have hTerm : ∀ a : Fin 5, ads5Christoffel L z a a 4 = -(1 / z) :=
    ads5Christoffel_diag_four L z hL hz
  simp [hTerm]
  ring

private theorem ads5Christoffel_explicit (L z : ℝ) (hL : L ≠ 0) (hz : z ≠ 0) (c a b : Fin 5) :
    ads5Christoffel L z c a b =
      if c = 4 ∧ a = 4 ∧ b = 4 then -(1 / z)
      else if c ≠ 4 ∧ ((a = c ∧ b = 4) ∨ (b = c ∧ a = 4)) then -(1 / z)
      else if c = 4 ∧ a = b ∧ a ≠ 4 then eta5Diag a / z
      else 0 := by
  fin_cases c <;> fin_cases a <;> fin_cases b <;>
    (simp [ads5Christoffel, ads5MetricInv, ads5DMetric, eta5Mat, eta5Diag, Fin.sum_univ_five]
     try field_simp [hL, hz])

private theorem hasDerivAt_ads5Christoffel (L z : ℝ) (hL : L ≠ 0) (hz : z ≠ 0) (c a b : Fin 5) :
    HasDerivAt (fun w : ℝ => ads5Christoffel L w c a b)
      (-(1 / z) * ads5Christoffel L z c a b) z := by
  have hEq :
      (fun w : ℝ => ads5Christoffel L w c a b) =ᶠ[nhds z]
        (fun w : ℝ =>
          (if c = 4 ∧ a = 4 ∧ b = 4 then (-1 : ℝ)
           else if c ≠ 4 ∧ ((a = c ∧ b = 4) ∨ (b = c ∧ a = 4)) then (-1 : ℝ)
           else if c = 4 ∧ a = b ∧ a ≠ 4 then eta5Diag a
           else (0 : ℝ)) * w⁻¹) := by
    filter_upwards [isOpen_ne.mem_nhds hz] with w hw
    rw [ads5Christoffel_explicit L w hL hw c a b]
    split_ifs <;> ring
  have hConst :
      HasDerivAt
        (fun w : ℝ =>
          (if c = 4 ∧ a = 4 ∧ b = 4 then (-1 : ℝ)
           else if c ≠ 4 ∧ ((a = c ∧ b = 4) ∨ (b = c ∧ a = 4)) then (-1 : ℝ)
           else if c = 4 ∧ a = b ∧ a ≠ 4 then eta5Diag a
           else (0 : ℝ)) * w⁻¹)
        ((if c = 4 ∧ a = 4 ∧ b = 4 then (-1 : ℝ)
          else if c ≠ 4 ∧ ((a = c ∧ b = 4) ∨ (b = c ∧ a = 4)) then (-1 : ℝ)
          else if c = 4 ∧ a = b ∧ a ≠ 4 then eta5Diag a
          else (0 : ℝ)) * -(z ^ 2)⁻¹) z :=
    (hasDerivAt_inv hz).const_mul _
  have hRes := hConst.congr_of_eventuallyEq hEq
  convert hRes using 1
  rw [ads5Christoffel_explicit L z hL hz c a b]
  split_ifs <;> (field_simp; try ring)

private theorem ads5Ricci_eq_einstein (L z : ℝ) (hL : L ≠ 0) (hz : z ≠ 0) (a b : Fin 5) :
    ads5Ricci L z a b = -(4 / L ^ 2) * ads5Metric L z a b := by
  have hChr := ads5Christoffel_explicit L z hL hz
  fin_cases a <;> fin_cases b <;>
    (simp [ads5Ricci, hChr, ads5Metric, eta5Mat, eta5Diag, Fin.sum_univ_five]
     try (field_simp; ring))

private theorem busemannNormal_unit_norm (L z : ℝ) (hL : L ≠ 0) (hz : z ≠ 0) :
    ∑ a : Fin 5, ∑ b : Fin 5,
        ads5Metric L z a b * busemannNormal L z a * busemannNormal L z b = 1 := by
  simp [ads5Metric, eta5Mat, eta5Diag, busemannNormal, Fin.sum_univ_five]
  field_simp

private theorem horosphereExpansion_eq_four_over_L (L z : ℝ) (hL : L ≠ 0) (hz : z ≠ 0) :
    horosphereExpansion L z = 4 / L := by
  unfold horosphereExpansion
  have hTrace : ∑ a : Fin 5, ads5Christoffel L z a a 4 * busemannNormal L z 4 = 5 / L := by
    have hTerm : ∀ a : Fin 5,
        ads5Christoffel L z a a 4 * busemannNormal L z 4 = 1 / L := by
      intro a
      rw [ads5Christoffel_diag_four L z hL hz a]
      simp [busemannNormal]
      field_simp
    simp [hTerm]
    ring
  rw [hTrace]
  ring

private theorem hasDerivAt_busemannOmega (L z : ℝ) :
    HasDerivAt (fun w : ℝ => busemannOmega L w) (1 / L) z := by
  unfold busemannOmega
  exact (hasDerivAt_id z).div_const L

private theorem busemannXi_at_zero (L : ℝ) (hL : L ≠ 0) :
    HasDerivAt (fun w : ℝ => busemannOmega L w) (1 / L) 0 ∧
    busemannXi L (deriv (busemannOmega L) 0) = 1 := by
  have hD0 : HasDerivAt (fun w : ℝ => busemannOmega L w) (1 / L) 0 := hasDerivAt_busemannOmega L 0
  refine ⟨hD0, ?_⟩
  rw [hD0.deriv]
  unfold busemannXi
  field_simp

private theorem hasDerivAt_log_busemannOmega (L z : ℝ) (hL : 0 < L) (hz : 0 < z) :
    HasDerivAt (fun w : ℝ => Real.log (busemannOmega L w)) (1 / z) z := by
  have hOmPos : 0 < busemannOmega L z := div_pos hz hL
  have hLog := (hasDerivAt_busemannOmega L z).log hOmPos.ne'
  convert hLog using 1
  unfold busemannOmega
  field_simp

private theorem hasDerivAt_ads5VolScale (L z : ℝ) (hz : z ≠ 0) :
    HasDerivAt (fun w : ℝ => (L / w) ^ 5) (-5 * L ^ 5 / z ^ 6) z := by
  have hDiv : HasDerivAt (fun w : ℝ => L / w) (-(L / z ^ 2)) z := by
    have hMul : HasDerivAt (fun w : ℝ => L * w⁻¹) (L * -(z ^ 2)⁻¹) z :=
      (hasDerivAt_inv hz).const_mul L
    convert hMul using 1
    · ext w
      exact div_eq_mul_inv L w
    · field_simp
  have hPow := hDiv.pow 5
  convert hPow using 1
  simp only [Nat.cast_ofNat, Nat.reduceSub]
  field_simp [hz]

private theorem voss_weyl_conformal_expansion_5d (L z : ℝ) (hL : 0 < L) (hz : 0 < z)
    (Ω : ℝ → ℝ) (Ω' : ℝ) (hΩPos : 0 < Ω z) (hΩ : HasDerivAt Ω Ω' z)
    (N4 : ℝ → ℝ) (N4' : ℝ) (hN4 : HasDerivAt N4 N4' z) :
    HasDerivAt
      (fun w : ℝ => volDensity5D ((L / w) ^ 5) (Ω w) * ((Ω w)⁻¹ * N4 w))
      (volDensity5D ((L / z) ^ 5) (Ω z) *
        conformalExpansion5D (Ω z)
          (N4' + (∑ a : Fin 5, ads5Christoffel L z a a 4) * N4 z)
          (N4 z * (Ω' / Ω z))) z ∧
    (volDensity5D ((L / z) ^ 5) (Ω z))⁻¹ *
      deriv (fun w : ℝ => volDensity5D ((L / w) ^ 5) (Ω w) * ((Ω w)⁻¹ * N4 w)) z =
      conformalExpansion5D (Ω z)
        (N4' + (∑ a : Fin 5, ads5Christoffel L z a a 4) * N4 z)
        (N4 z * (Ω' / Ω z)) := by
  have hLne : L ≠ 0 := hL.ne'
  have hzne : z ≠ 0 := hz.ne'
  have hΩne : Ω z ≠ 0 := hΩPos.ne'
  have hEq :
      (fun w : ℝ => volDensity5D ((L / w) ^ 5) (Ω w) * ((Ω w)⁻¹ * N4 w)) =ᶠ[nhds z]
        (fun w : ℝ => (Ω w) ^ 4 * ((L / w) ^ 5 * N4 w)) := by
    have hOpen : {w : ℝ | Ω w ≠ 0} ∈ nhds z :=
      hΩ.continuousAt.preimage_mem_nhds (isOpen_ne.mem_nhds hΩne)
    filter_upwards [hOpen] with w hw
    unfold volDensity5D
    field_simp [hw]
  have hOm4 : HasDerivAt (fun w : ℝ => (Ω w) ^ 4) (4 * (Ω z) ^ 3 * Ω') z := by
    have hC : HasDerivAt (fun w : ℝ => (Ω w) ^ 4) (((4 : ℕ) : ℝ) * (Ω z) ^ (4 - 1) * Ω') z :=
      (hasDerivAt_pow 4 (Ω z)).comp z hΩ
    have hEq4 : (((4 : ℕ) : ℝ) * (Ω z) ^ (4 - 1) * Ω') = 4 * (Ω z) ^ 3 * Ω' := by ring
    rwa [hEq4] at hC
  have hVolN : HasDerivAt (fun w : ℝ => (L / w) ^ 5 * N4 w)
      ((L / z) ^ 5 * (N4' - (5 / z) * N4 z)) z := by
    have hM := (hasDerivAt_ads5VolScale L z hzne).mul hN4
    convert hM using 1
    field_simp [hzne]
    ring
  have hProd :
      HasDerivAt (fun w : ℝ => (Ω w) ^ 4 * ((L / w) ^ 5 * N4 w))
        (volDensity5D ((L / z) ^ 5) (Ω z) *
          conformalExpansion5D (Ω z)
            (N4' + (∑ a : Fin 5, ads5Christoffel L z a a 4) * N4 z)
            (N4 z * (Ω' / Ω z))) z := by
    have hM := hOm4.mul hVolN
    convert hM using 1
    rw [ads5Christoffel_trace_four L z hLne hzne]
    unfold volDensity5D conformalExpansion5D
    field_simp [hΩne, hzne]
    ring
  have hD := hProd.congr_of_eventuallyEq hEq
  refine ⟨hD, ?_⟩
  rw [hD.deriv]
  have hVolPos : 0 < volDensity5D ((L / z) ^ 5) (Ω z) := by
    unfold volDensity5D
    positivity
  rw [inv_mul_cancel_left₀ hVolPos.ne']

private theorem busemann_conformal_completion_identities (L z : ℝ) (hL : 0 < L) (hz : 0 < z) :
    (busemannOmega L z) ^ 2 * (L / z) ^ 2 = 1 ∧
    ((busemannOmega L z) ^ 2) • ads5Metric L z = eta5Mat ∧
    Real.exp ((L * Real.log (z / L)) / L) = busemannOmega L z ∧
    busemannOmega L 0 = 0 ∧
    HasDerivAt (fun w : ℝ => busemannOmega L w) (1 / L) z ∧
    HasDerivAt (fun w : ℝ => busemannOmega L w) (1 / L) 0 ∧
    busemannXi L (1 / L) = 1 ∧
    busemannXi L (deriv (busemannOmega L) 0) = 1 ∧
    HasDerivAt (fun w : ℝ => Real.log (busemannOmega L w)) (1 / z) z ∧
    busemannNormal L z 4 * (1 / z) = -(1 / L) ∧
    conformalExpansion5D (busemannOmega L z) (horosphereExpansion L z)
      (busemannNormal L z 4 * (1 / z)) = 0 ∧
    (∀ w : ℝ, w ≠ 0 → (busemannOmega L w)⁻¹ * busemannNormal L w 4 = -1) ∧
    HasDerivAt (fun w : ℝ => (busemannOmega L w)⁻¹ * busemannNormal L w 4) 0 z ∧
    HasDerivAt
      (fun w : ℝ =>
        volDensity5D ((L / w) ^ 5) (busemannOmega L w) *
          ((busemannOmega L w)⁻¹ * busemannNormal L w 4)) 0 z := by
  have hLne : L ≠ 0 := hL.ne'
  have hzne : z ≠ 0 := hz.ne'
  have hSq : (busemannOmega L z) ^ 2 * (L / z) ^ 2 = 1 := by
    unfold busemannOmega
    field_simp
  have hFlat : ((busemannOmega L z) ^ 2) • ads5Metric L z = eta5Mat := by
    unfold ads5Metric
    rw [smul_smul, hSq, one_smul]
  have hExp : Real.exp ((L * Real.log (z / L)) / L) = busemannOmega L z := by
    have hCancel : (L * Real.log (z / L)) / L = Real.log (z / L) := by
      field_simp
    rw [hCancel, Real.exp_log (div_pos hz hL)]
    rfl
  have hZero : busemannOmega L 0 = 0 := by
    simp [busemannOmega]
  have hXi0 := busemannXi_at_zero L hLne
  have hXi : busemannXi L (1 / L) = 1 := by
    unfold busemannXi
    field_simp
  have hNLn : busemannNormal L z 4 * (1 / z) = -(1 / L) := by
    simp [busemannNormal]
    field_simp
  have hThetaBar :
      conformalExpansion5D (busemannOmega L z) (horosphereExpansion L z)
        (busemannNormal L z 4 * (1 / z)) = 0 := by
    unfold conformalExpansion5D
    rw [horosphereExpansion_eq_four_over_L L z hLne hzne, hNLn]
    ring
  have hBarNormConst : ∀ w : ℝ, w ≠ 0 → (busemannOmega L w)⁻¹ * busemannNormal L w 4 = -1 := by
    intro w hw
    simp [busemannOmega, busemannNormal]
    field_simp [hLne, hw]
  have hBarNormDeriv :
      HasDerivAt (fun w : ℝ => (busemannOmega L w)⁻¹ * busemannNormal L w 4) 0 z := by
    have hEq :
        (fun w : ℝ => (busemannOmega L w)⁻¹ * busemannNormal L w 4) =ᶠ[nhds z]
          (fun _ : ℝ => (-1 : ℝ)) := by
      filter_upwards [isOpen_ne.mem_nhds hzne] with w hw
      exact hBarNormConst w hw
    exact (hasDerivAt_const z (-1 : ℝ)).congr_of_eventuallyEq hEq
  have hBarDivZero :
      HasDerivAt
        (fun w : ℝ =>
          volDensity5D ((L / w) ^ 5) (busemannOmega L w) *
            ((busemannOmega L w)⁻¹ * busemannNormal L w 4)) 0 z := by
    have hEq :
        (fun w : ℝ =>
          volDensity5D ((L / w) ^ 5) (busemannOmega L w) *
            ((busemannOmega L w)⁻¹ * busemannNormal L w 4)) =ᶠ[nhds z]
          (fun _ : ℝ => (-1 : ℝ)) := by
      filter_upwards [isOpen_ne.mem_nhds hzne] with w hw
      rw [hBarNormConst w hw]
      unfold volDensity5D busemannOmega
      field_simp [hLne, hw]
    exact (hasDerivAt_const z (-1 : ℝ)).congr_of_eventuallyEq hEq
  exact ⟨hSq, hFlat, hExp, hZero, hasDerivAt_busemannOmega L z, hXi0.1, hXi, hXi0.2,
    hasDerivAt_log_busemannOmega L z hL hz, hNLn, hThetaBar, hBarNormConst, hBarNormDeriv,
    hBarDivZero⟩

private theorem current_4form_density_invariance (sqrtAbsG Ω K : ℝ) (hΩ : 0 < Ω) :
    volDensity5D sqrtAbsG Ω * rescaledCurrent5D Ω K = sqrtAbsG * K := by
  unfold volDensity5D rescaledCurrent5D
  have hΩne : Ω ≠ 0 := hΩ.ne'
  field_simp

private theorem current_4form_radial_deriv_invariance (L z : ℝ) (hL : 0 < L) (hz : 0 < z)
    (K : ℝ → ℝ) (K' : ℝ) (hK : HasDerivAt K K' z) :
    volDensity5D ((L / z) ^ 5) (busemannOmega L z) = 1 ∧
    HasDerivAt (fun w : ℝ => (L / w) ^ 5 * K w)
      ((L / z) ^ 5 * (K' + (∑ a : Fin 5, ads5Christoffel L z a a 4) * K z)) z ∧
    HasDerivAt
      (fun w : ℝ =>
        volDensity5D ((L / w) ^ 5) (busemannOmega L w) *
          rescaledCurrent5D (busemannOmega L w) (K w))
      ((L / z) ^ 5 * (K' + (∑ a : Fin 5, ads5Christoffel L z a a 4) * K z)) z ∧
    deriv
        (fun w : ℝ =>
          volDensity5D ((L / w) ^ 5) (busemannOmega L w) *
            rescaledCurrent5D (busemannOmega L w) (K w)) z =
      deriv (fun w : ℝ => (L / w) ^ 5 * K w) z := by
  have hLne : L ≠ 0 := hL.ne'
  have hzne : z ≠ 0 := hz.ne'
  have hVolOne : volDensity5D ((L / z) ^ 5) (busemannOmega L z) = 1 := by
    unfold volDensity5D busemannOmega
    field_simp
  have hOrig :
      HasDerivAt (fun w : ℝ => (L / w) ^ 5 * K w)
        ((L / z) ^ 5 * (K' + (∑ a : Fin 5, ads5Christoffel L z a a 4) * K z)) z := by
    have hMul := (hasDerivAt_ads5VolScale L z hzne).mul hK
    convert hMul using 1
    rw [ads5Christoffel_trace_four L z hLne hzne]
    field_simp
    ring
  have hEq :
      (fun w : ℝ =>
        volDensity5D ((L / w) ^ 5) (busemannOmega L w) *
          rescaledCurrent5D (busemannOmega L w) (K w)) =ᶠ[nhds z]
      (fun w : ℝ => (L / w) ^ 5 * K w) := by
    filter_upwards [Ioi_mem_nhds hz] with w hw
    have hOmPos : 0 < busemannOmega L w := div_pos hw hL
    exact current_4form_density_invariance ((L / w) ^ 5) (busemannOmega L w) (K w) hOmPos
  have hBar :
      HasDerivAt
        (fun w : ℝ =>
          volDensity5D ((L / w) ^ 5) (busemannOmega L w) *
            rescaledCurrent5D (busemannOmega L w) (K w))
        ((L / z) ^ 5 * (K' + (∑ a : Fin 5, ads5Christoffel L z a a 4) * K z)) z :=
    hOrig.congr_of_eventuallyEq hEq
  have hDerivEq :
      deriv
          (fun w : ℝ =>
            volDensity5D ((L / w) ^ 5) (busemannOmega L w) *
              rescaledCurrent5D (busemannOmega L w) (K w)) z =
        deriv (fun w : ℝ => (L / w) ^ 5 * K w) z := by
    rw [hBar.deriv, hOrig.deriv]
  exact ⟨hVolOne, hOrig, hBar, hDerivEq⟩

private theorem discrete_antisymmetric_diag_zero {V : Type}
    (J : V → V → ℝ) (hAnti : ∀ u v : V, J u v = -J v u) (u : V) :
    J u u = 0 := by
  have h := hAnti u u
  linarith

private theorem discrete_internal_brane_flux_zero {V : Type} [Fintype V]
    (B : Finset V) (J : V → V → ℝ) (hAnti : ∀ u v : V, J u v = -J v u) :
    internalBraneFlux B J = 0 := by
  have hNeg : internalBraneFlux B J = -internalBraneFlux B J := by
    calc
      internalBraneFlux B J
          = ∑ u ∈ B, ∑ v ∈ B, J u v := rfl
      _ = ∑ v ∈ B, ∑ u ∈ B, J u v := Finset.sum_comm
      _ = ∑ v ∈ B, ∑ u ∈ B, -J v u := by
            refine Finset.sum_congr rfl fun v _ => Finset.sum_congr rfl fun u _ => hAnti u v
      _ = ∑ v ∈ B, -(∑ u ∈ B, J v u) := by
            refine Finset.sum_congr rfl fun v _ => by rw [Finset.sum_neg_distrib]
      _ = -(∑ v ∈ B, ∑ u ∈ B, J v u) := by rw [Finset.sum_neg_distrib]
      _ = -internalBraneFlux B J := rfl
  linarith

private theorem discrete_cochain_balance {V : Type} [Fintype V] [DecidableEq V]
    (B : Finset V) (J : V → V → ℝ) (hAnti : ∀ u v : V, J u v = -J v u) (Δρ : V → ℝ) :
    (∀ u : V, J u u = 0) ∧
    internalBraneFlux B J = 0 ∧
    (∑ u : V, discreteDiv J u) = 0 ∧
    (∑ u ∈ B, discreteDiv J u) = radialBraneFlux B J ∧
    ((∀ u ∈ B, Δρ u + discreteDiv J u = 0) →
      (∑ u ∈ B, Δρ u) = -radialBraneFlux B J) ∧
    ((∀ u : V, Δρ u + discreteDiv J u = 0) →
      (∑ u : V, Δρ u) = 0 ∧ (∑ u ∈ Bᶜ, Δρ u) = radialBraneFlux B J) := by
  have hDiag : ∀ u : V, J u u = 0 := discrete_antisymmetric_diag_zero J hAnti
  have hInt : internalBraneFlux B J = 0 := discrete_internal_brane_flux_zero B J hAnti
  have hGlobFlux : (∑ u : V, discreteDiv J u) = 0 := by
    have hUniv := discrete_internal_brane_flux_zero (Finset.univ : Finset V) J hAnti
    simpa [internalBraneFlux, discreteDiv] using hUniv
  have hSplit : (∑ u ∈ B, discreteDiv J u) = radialBraneFlux B J := by
    have hEach : ∀ u ∈ B, discreteDiv J u = (∑ v ∈ B, J u v) + (∑ v ∈ Bᶜ, J u v) := by
      intro u _
      unfold discreteDiv
      exact (Finset.sum_add_sum_compl B (fun v => J u v)).symm
    calc
      ∑ u ∈ B, discreteDiv J u
          = ∑ u ∈ B, ((∑ v ∈ B, J u v) + (∑ v ∈ Bᶜ, J u v)) :=
            Finset.sum_congr rfl hEach
      _ = internalBraneFlux B J + radialBraneFlux B J := by
            rw [Finset.sum_add_distrib]
            rfl
      _ = radialBraneFlux B J := by
            rw [hInt, zero_add]
  have hBraneBal :
      (∀ u ∈ B, Δρ u + discreteDiv J u = 0) → (∑ u ∈ B, Δρ u) = -radialBraneFlux B J := by
    intro hCont
    have hSumZero : (∑ u ∈ B, (Δρ u + discreteDiv J u)) = 0 :=
      Finset.sum_eq_zero fun u hu => hCont u hu
    rw [Finset.sum_add_distrib, hSplit] at hSumZero
    linarith
  have hGlobal :
      (∀ u : V, Δρ u + discreteDiv J u = 0) →
        (∑ u : V, Δρ u) = 0 ∧ (∑ u ∈ Bᶜ, Δρ u) = radialBraneFlux B J := by
    intro hCont
    have hSumAll : (∑ u : V, (Δρ u + discreteDiv J u)) = 0 :=
      Finset.sum_eq_zero fun u _ => hCont u
    rw [Finset.sum_add_distrib, hGlobFlux, add_zero] at hSumAll
    have hBrane : (∑ u ∈ B, Δρ u) = -radialBraneFlux B J :=
      hBraneBal (fun u _ => hCont u)
    have hDecomp : (∑ u ∈ B, Δρ u) + (∑ u ∈ Bᶜ, Δρ u) = ∑ u : V, Δρ u :=
      Finset.sum_add_sum_compl B Δρ
    exact ⟨hSumAll, by linarith⟩
  exact ⟨hDiag, hInt, hGlobFlux, hSplit, hBraneBal, hGlobal⟩

/-- **Headline Theorem 1 (Continuous 5D Poincaré `AdS₅` Busemann Conformal Completion and Universal
    Discrete 5D Cochain Conservation).**

1. On 5D Poincaré `AdS₅` (`g_{AB} = (L / z)² η_{AB}`, `L > 0, z > 0`), proves exact metric
   inversion, exact 5D determinant (`det g = -(L / z)¹⁰`, `√|det g| = (L / z)⁵`) and general 5D
   Weyl scaling (`√|det(Ω² M)| = Ω⁵ √|det M|` for `Ω > 0`), exact `HasDerivAt` metric derivatives
   `∂_z g_{AB}` and Levi-Civita Christoffel derivatives (`∑_a Γ^a_{a 4} = -(5 / z)`), exact `AdS₅`
   Einstein curvature `R_{AB} = -(4 / L²) g_{AB}`, exact unit spacelike norm and expansion
   `θ = 4 / L` of the boundary-directed Busemann normal `N = -(z / L) ∂_z`, general `HasDerivAt`
   Voss-Weyl derivation of `θ̄ = Ω⁻¹(θ + 4 N(ln Ω))` for any differentiable `Ω > 0`, and exact
   expansion-killing conformal completion `Ω_θ(z) = z / L = exp(y / L)` giving `ḡ = η`, `θ̄ = 0`,
   `N̄^4 = -1` (constant, derivative `0`), `Ω_θ(0) = 0`, `HasDerivAt Ω_θ (1 / L) 0`, and
   `Ξ = L (deriv Ω_θ 0) = 1`.
2. Proves exact 5D current 4-form volume-density invariance `√|det ḡ| K̄^A = √|det g| K^A` for
   `Ω > 0` and `K̄^A = Ω⁻⁵ K^A`, and exact equality of radial derivatives
   `(d/dz)(√|det ḡ| K̄^z) = (d/dz)(√|det g| K^z) = (L / z)⁵ (K' + (∑_a Γ^a_{a 4}) K)`
   for every differentiable current component `K` via Mathlib `HasDerivAt`.
3. On any finite oriented graph `V` with brane subset `B ⊆ V` and antisymmetric edge flux
   `J(u, v) = -J(v, u)`, proves exact internal brane flux cancellation, exact discrete Gauss
   cochain balance `d_4 𝕁 = 0 ⟹ d_3 𝒥_brane = -𝒮_radial` (equivalently
   `d_3 𝒥_brane + 𝒮_radial = 0`, `∑_{u ∈ B} Δρ(u) = -𝒮_radial`), and exact global conservation
   `∑_{u ∈ V} Δρ(u) = 0`.

Does not prove: Dynamical gravitational backreaction of brane currents onto curved 5D bulk graphs
or discrete-to-continuous curvature convergence beyond the exact Poincaré `AdS₅` metric.
-/
theorem thm_fbcb_ads5_busemann_conformal_xi_one_and_discrete_5d_cochain_balance :
    -- (1) Continuous 5D Poincare AdS_5 geometry, 5D determinant/Weyl scaling, Voss-Weyl expansion, and flat conformal completion (Xi = 1)
    ((∀ (M : Matrix (Fin 5) (Fin 5) ℝ) (Ω : ℝ), 0 < Ω →
        Matrix.det ((Ω ^ 2) • M) = Ω ^ 10 * Matrix.det M ∧
        Real.sqrt |Matrix.det ((Ω ^ 2) • M)| = Ω ^ 5 * Real.sqrt |Matrix.det M|) ∧
     (∀ L z : ℝ, 0 < L → 0 < z →
      ads5Metric L z * ads5MetricInv L z = 1 ∧
      Matrix.det (ads5Metric L z) = -(L / z) ^ 10 ∧
      Real.sqrt |Matrix.det (ads5Metric L z)| = (L / z) ^ 5 ∧
      HasDerivAt (fun w : ℝ => (L / w) ^ 2) (-2 * L ^ 2 / z ^ 3) z ∧
      (∀ a b : Fin 5, HasDerivAt (fun w : ℝ => ads5Metric L w a b) (ads5DMetric L z 4 a b) z) ∧
      (∀ a : Fin 5, ads5Christoffel L z a a 4 = -(1 / z)) ∧
      (∑ a : Fin 5, ads5Christoffel L z a a 4) = -(5 / z) ∧
      (∀ c a b : Fin 5,
        HasDerivAt (fun w : ℝ => ads5Christoffel L w c a b)
          (-(1 / z) * ads5Christoffel L z c a b) z) ∧
      (∀ a b : Fin 5, ads5Ricci L z a b = -(4 / L ^ 2) * ads5Metric L z a b) ∧
      (∑ a : Fin 5, ∑ b : Fin 5,
        ads5Metric L z a b * busemannNormal L z a * busemannNormal L z b) = 1 ∧
      HasDerivAt (fun w : ℝ => busemannNormal L w 4) (-(1 / L)) z ∧
      horosphereExpansion L z = 4 / L ∧
      (busemannOmega L z) ^ 2 * (L / z) ^ 2 = 1 ∧
      ((busemannOmega L z) ^ 2) • ads5Metric L z = eta5Mat ∧
      Real.exp ((L * Real.log (z / L)) / L) = busemannOmega L z ∧
      busemannOmega L 0 = 0 ∧
      HasDerivAt (fun w : ℝ => busemannOmega L w) (1 / L) z ∧
      HasDerivAt (fun w : ℝ => busemannOmega L w) (1 / L) 0 ∧
      busemannXi L (1 / L) = 1 ∧
      busemannXi L (deriv (busemannOmega L) 0) = 1 ∧
      HasDerivAt (fun w : ℝ => Real.log (busemannOmega L w)) (1 / z) z ∧
      busemannNormal L z 4 * (1 / z) = -(1 / L) ∧
      conformalExpansion5D (busemannOmega L z) (horosphereExpansion L z)
        (busemannNormal L z 4 * (1 / z)) = 0 ∧
      (∀ w : ℝ, w ≠ 0 → (busemannOmega L w)⁻¹ * busemannNormal L w 4 = -1) ∧
      HasDerivAt (fun w : ℝ => (busemannOmega L w)⁻¹ * busemannNormal L w 4) 0 z ∧
      HasDerivAt
        (fun w : ℝ =>
          volDensity5D ((L / w) ^ 5) (busemannOmega L w) *
            ((busemannOmega L w)⁻¹ * busemannNormal L w 4)) 0 z ∧
      (∀ (Ω : ℝ → ℝ) (Ω' : ℝ), 0 < Ω z → HasDerivAt Ω Ω' z →
        ∀ (N4 : ℝ → ℝ) (N4' : ℝ), HasDerivAt N4 N4' z →
          HasDerivAt
            (fun w : ℝ => volDensity5D ((L / w) ^ 5) (Ω w) * ((Ω w)⁻¹ * N4 w))
            (volDensity5D ((L / z) ^ 5) (Ω z) *
              conformalExpansion5D (Ω z)
                (N4' + (∑ a : Fin 5, ads5Christoffel L z a a 4) * N4 z)
                (N4 z * (Ω' / Ω z))) z ∧
          (volDensity5D ((L / z) ^ 5) (Ω z))⁻¹ *
            deriv (fun w : ℝ => volDensity5D ((L / w) ^ 5) (Ω w) * ((Ω w)⁻¹ * N4 w)) z =
            conformalExpansion5D (Ω z)
              (N4' + (∑ a : Fin 5, ads5Christoffel L z a a 4) * N4 z)
              (N4 z * (Ω' / Ω z))))) ∧
    -- (2) Exact 5D current 4-form volume-density and radial divergence invariance under g_bar = Omega^2 g (Omega > 0)
    ((∀ sqrtAbsG Ω K : ℝ, 0 < Ω →
        volDensity5D sqrtAbsG Ω * rescaledCurrent5D Ω K = sqrtAbsG * K) ∧
     (∀ L z : ℝ, 0 < L → 0 < z → ∀ (K : ℝ → ℝ) (K' : ℝ), HasDerivAt K K' z →
        volDensity5D ((L / z) ^ 5) (busemannOmega L z) = 1 ∧
        HasDerivAt (fun w : ℝ => (L / w) ^ 5 * K w)
          ((L / z) ^ 5 * (K' + (∑ a : Fin 5, ads5Christoffel L z a a 4) * K z)) z ∧
        HasDerivAt
          (fun w : ℝ =>
            volDensity5D ((L / w) ^ 5) (busemannOmega L w) *
              rescaledCurrent5D (busemannOmega L w) (K w))
          ((L / z) ^ 5 * (K' + (∑ a : Fin 5, ads5Christoffel L z a a 4) * K z)) z ∧
        deriv
            (fun w : ℝ =>
              volDensity5D ((L / w) ^ 5) (busemannOmega L w) *
                rescaledCurrent5D (busemannOmega L w) (K w)) z =
          deriv (fun w : ℝ => (L / w) ^ 5 * K w) z)) ∧
    -- (3) Exact universal discrete 5D cochain conservation on arbitrary finite oriented graphs
    (∀ (V : Type) [Fintype V] [DecidableEq V] (B : Finset V) (J : V → V → ℝ),
      (∀ u v : V, J u v = -J v u) → ∀ (Δρ : V → ℝ),
        (∀ u : V, J u u = 0) ∧
        internalBraneFlux B J = 0 ∧
        (∑ u : V, discreteDiv J u) = 0 ∧
        (∑ u ∈ B, discreteDiv J u) = radialBraneFlux B J ∧
        ((∀ u ∈ B, Δρ u + discreteDiv J u = 0) →
          (∑ u ∈ B, Δρ u) = -radialBraneFlux B J) ∧
        ((∀ u : V, Δρ u + discreteDiv J u = 0) →
          (∑ u : V, Δρ u) = 0 ∧ (∑ u ∈ Bᶜ, Δρ u) = radialBraneFlux B J)) := by
  refine ⟨⟨fun M Ω hΩ => weyl_5d_det_scaling M Ω hΩ, ?_⟩, ?_, ?_⟩
  · intro L z hL hz
    have hComp := busemann_conformal_completion_identities L z hL hz
    exact ⟨ads5Metric_mul_inv L z hL.ne' hz.ne',
      ads5Metric_det L z,
      ads5Metric_sqrt_abs_det L z hL hz,
      hasDerivAt_ads5Scale L z hz.ne',
      hasDerivAt_ads5Metric L z hz.ne',
      ads5Christoffel_diag_four L z hL.ne' hz.ne',
      ads5Christoffel_trace_four L z hL.ne' hz.ne',
      hasDerivAt_ads5Christoffel L z hL.ne' hz.ne',
      ads5Ricci_eq_einstein L z hL.ne' hz.ne',
      busemannNormal_unit_norm L z hL.ne' hz.ne',
      hasDerivAt_busemannNormal4 L z,
      horosphereExpansion_eq_four_over_L L z hL.ne' hz.ne',
      hComp.1, hComp.2.1, hComp.2.2.1, hComp.2.2.2.1, hComp.2.2.2.2.1,
      hComp.2.2.2.2.2.1, hComp.2.2.2.2.2.2.1, hComp.2.2.2.2.2.2.2.1,
      hComp.2.2.2.2.2.2.2.2.1, hComp.2.2.2.2.2.2.2.2.2.1, hComp.2.2.2.2.2.2.2.2.2.2.1,
      hComp.2.2.2.2.2.2.2.2.2.2.2.1, hComp.2.2.2.2.2.2.2.2.2.2.2.2.1,
      hComp.2.2.2.2.2.2.2.2.2.2.2.2.2,
      fun Ω Ω' hΩPos hΩ N4 N4' hN4 =>
        voss_weyl_conformal_expansion_5d L z hL hz Ω Ω' hΩPos hΩ N4 N4' hN4⟩
  · exact ⟨fun s Ω K hΩ => current_4form_density_invariance s Ω K hΩ,
      fun L z hL hz K K' hK => current_4form_radial_deriv_invariance L z hL hz K K' hK⟩
  · intro V _ _ B J hAnti Δρ
    exact discrete_cochain_balance B J hAnti Δρ

/-! ## Section 2: `D4Q25 → D3Q19` Projection, Cubic `D3Q7` Obstruction, and 5D BKLS Vacuum Uniqueness -/

/-- Exact integer coordinates of the `25` `D4Q25` lattice velocities: rest `(0, 0, 0, 0)` at index `0`
    and all `24` minimal roots `(±1, ±1, 0, 0)` of `D₄` at indices `1..24`. -/
def d4q25VecInt (a : Fin 25) : Fin 4 → ℤ :=
  match a.val with
  | 0  => ![0, 0, 0, 0]
  | 1  => ![1, 0, 0, 1]
  | 2  => ![1, 0, 0, -1]
  | 3  => ![-1, 0, 0, 1]
  | 4  => ![-1, 0, 0, -1]
  | 5  => ![0, 1, 0, 1]
  | 6  => ![0, 1, 0, -1]
  | 7  => ![0, -1, 0, 1]
  | 8  => ![0, -1, 0, -1]
  | 9  => ![0, 0, 1, 1]
  | 10 => ![0, 0, 1, -1]
  | 11 => ![0, 0, -1, 1]
  | 12 => ![0, 0, -1, -1]
  | 13 => ![1, 1, 0, 0]
  | 14 => ![1, -1, 0, 0]
  | 15 => ![-1, 1, 0, 0]
  | 16 => ![-1, -1, 0, 0]
  | 17 => ![1, 0, 1, 0]
  | 18 => ![1, 0, -1, 0]
  | 19 => ![-1, 0, 1, 0]
  | 20 => ![-1, 0, -1, 0]
  | 21 => ![0, 1, 1, 0]
  | 22 => ![0, 1, -1, 0]
  | 23 => ![0, -1, 1, 0]
  | _  => ![0, -1, -1, 0]

/-- Real coordinates of the `25` `D4Q25` velocity vectors. -/
def d4q25Vec (a : Fin 25) (μ : Fin 4) : ℝ :=
  (d4q25VecInt a μ : ℝ)

/-- Scaled integer weights (`36 × w_a`) for `D4Q25`: `12` at rest (`1/3`) and `1` on each `D₄` root (`1/36`). -/
def d4q25WeightInt (a : Fin 25) : ℤ :=
  if a.val = 0 then 12 else 1

/-- Exact `D4Q25` quadrature weights (`w_0 = 1/3`, `w_{1..24} = 1/36`). -/
def d4q25Weight (a : Fin 25) : ℝ :=
  if a.val = 0 then (1 / 3 : ℝ) else (1 / 36 : ℝ)

/-- Orthogonal projection `(x₀, x₁, x₂, x₃) ↦ (x₀, x₁, x₂)` dropping the 4th coordinate. -/
def proj4To3 {α : Type} (v : Fin 4 → α) : Fin 3 → α :=
  fun i => v i.castSucc

/-- Exact integer coordinates of the `19` `D3Q19` velocities: rest (`0`), `6` axial (`1..6`),
    and `12` planar diagonals (`7..18`). -/
def d3q19VecInt (q : Fin 19) : Fin 3 → ℤ :=
  match q.val with
  | 0  => ![0, 0, 0]
  | 1  => ![1, 0, 0]
  | 2  => ![-1, 0, 0]
  | 3  => ![0, 1, 0]
  | 4  => ![0, -1, 0]
  | 5  => ![0, 0, 1]
  | 6  => ![0, 0, -1]
  | 7  => ![1, 1, 0]
  | 8  => ![1, -1, 0]
  | 9  => ![-1, 1, 0]
  | 10 => ![-1, -1, 0]
  | 11 => ![1, 0, 1]
  | 12 => ![1, 0, -1]
  | 13 => ![-1, 0, 1]
  | 14 => ![-1, 0, -1]
  | 15 => ![0, 1, 1]
  | 16 => ![0, 1, -1]
  | 17 => ![0, -1, 1]
  | _  => ![0, -1, -1]

/-- Real coordinates of the `19` `D3Q19` velocity vectors. -/
def d3q19Vec (q : Fin 19) (i : Fin 3) : ℝ :=
  (d3q19VecInt q i : ℝ)

/-- Scaled integer weights (`36 × w_q`) for `D3Q19`: `12` rest, `2` axial, `1` diagonal. -/
def d3q19WeightInt (q : Fin 19) : ℤ :=
  if q.val = 0 then 12 else if q.val ≤ 6 then 2 else 1

/-- Exact `D3Q19` quadrature weights (`w_0 = 1/3`, `w_1 = 1/18`, `w_2 = 1/36`). -/
def d3q19Weight (q : Fin 19) : ℝ :=
  if q.val = 0 then (1 / 3 : ℝ) else if q.val ≤ 6 then (1 / 18 : ℝ) else (1 / 36 : ℝ)

/-- Explicit projection index map from `D4Q25` (`Fin 25`) onto `D3Q19` (`Fin 19`). -/
def d4q25ToD3q19 (a : Fin 25) : Fin 19 :=
  match a.val with
  | 0  => ⟨0, by decide⟩
  | 1  => ⟨1, by decide⟩
  | 2  => ⟨1, by decide⟩
  | 3  => ⟨2, by decide⟩
  | 4  => ⟨2, by decide⟩
  | 5  => ⟨3, by decide⟩
  | 6  => ⟨3, by decide⟩
  | 7  => ⟨4, by decide⟩
  | 8  => ⟨4, by decide⟩
  | 9  => ⟨5, by decide⟩
  | 10 => ⟨5, by decide⟩
  | 11 => ⟨6, by decide⟩
  | 12 => ⟨6, by decide⟩
  | 13 => ⟨7, by decide⟩
  | 14 => ⟨8, by decide⟩
  | 15 => ⟨9, by decide⟩
  | 16 => ⟨10, by decide⟩
  | 17 => ⟨11, by decide⟩
  | 18 => ⟨12, by decide⟩
  | 19 => ⟨13, by decide⟩
  | 20 => ⟨14, by decide⟩
  | 21 => ⟨15, by decide⟩
  | 22 => ⟨16, by decide⟩
  | 23 => ⟨17, by decide⟩
  | _  => ⟨18, by decide⟩

/-- Exact integer coordinates of the cubic `D3Q7` velocity stencil (missing `D₄`'s `12` diagonals). -/
def d3q7VecInt (q : Fin 7) : Fin 3 → ℤ :=
  match q.val with
  | 0 => ![0, 0, 0]
  | 1 => ![1, 0, 0]
  | 2 => ![-1, 0, 0]
  | 3 => ![0, 1, 0]
  | 4 => ![0, -1, 0]
  | 5 => ![0, 0, 1]
  | _ => ![0, 0, -1]

/-- Real coordinates of the `7` cubic `D3Q7` velocity vectors. -/
def d3q7Vec (q : Fin 7) (i : Fin 3) : ℝ :=
  (d3q7VecInt q i : ℝ)

/-- Scaled integer weights (`8 × w_q`) for `D3Q7`: `2` rest (`1/4`) and `1` axial (`1/8`). -/
def d3q7WeightInt (q : Fin 7) : ℤ :=
  if q.val = 0 then 2 else 1

/-- Exact `D3Q7` quadrature weights (`w_0 = 1/4`, `w_{1..6} = 1/8`, `c_s² = 1/4`). -/
def d3q7Weight (q : Fin 7) : ℝ :=
  if q.val = 0 then (1 / 4 : ℝ) else (1 / 8 : ℝ)

/-- Kronecker delta `δ_{ij}` on `Fin 3` valued in `ℤ`. -/
def kronecker3Int (i j : Fin 3) : ℤ :=
  if i = j then 1 else 0

/-- Kronecker delta `δ_{ij}` on `Fin 3` valued in `ℝ`. -/
def kronecker3 (i j : Fin 3) : ℝ :=
  if i = j then 1 else 0

/-- Exact 5D BKLS (`arXiv:1101.2451`, Eqs. 2.13-2.23) cutoff metric `g_{AB}(r)` on coordinates
    `(t, x¹, x², x³, r)` with cutoff hypersurface at `r = r_c`. -/
def bkls5DMetric (v : Fin 3 → ℝ) (P : ℝ) (lapV : Fin 3 → ℝ) (r rc : ℝ) :
    Matrix (Fin 5) (Fin 5) ℝ :=
  let vSq := ∑ i : Fin 3, (v i) ^ 2
  let phi := vSq + 2 * P
  let oneMinus := 1 - r / rc
  let bulkVisc := -((r - rc) ^ 2 / (2 * rc))
  Matrix.of fun a b =>
    match a.val, b.val with
    | 0, 0 => -r + oneMinus * phi
    | 0, 4 => 1 + phi / (2 * rc)
    | 4, 0 => 1 + phi / (2 * rc)
    | 4, 4 => 0
    | 0, j + 1 =>
        if h : j < 3 then
          -oneMinus * v ⟨j, h⟩ * (1 + phi / rc) + bulkVisc * lapV ⟨j, h⟩
        else 0
    | i + 1, 0 =>
        if h : i < 3 then
          -oneMinus * v ⟨i, h⟩ * (1 + phi / rc) + bulkVisc * lapV ⟨i, h⟩
        else 0
    | 4, j + 1 =>
        if h : j < 3 then -(v ⟨j, h⟩ / rc) * (1 + phi / (2 * rc)) else 0
    | i + 1, 4 =>
        if h : i < 3 then -(v ⟨i, h⟩ / rc) * (1 + phi / (2 * rc)) else 0
    | i + 1, j + 1 =>
        if hi : i < 3 then
          if hj : j < 3 then
            kronecker3 ⟨i, hi⟩ ⟨j, hj⟩ + (oneMinus / rc) * v ⟨i, hi⟩ * v ⟨j, hj⟩
          else 0
        else 0

/-- Flat 4D cutoff hypersurface diagonal `γ_{μν} = diag(-r_c, 1, 1, 1)`. -/
def gamma4Diag (rc : ℝ) : Fin 4 → ℝ :=
  ![-rc, 1, 1, 1]

/-- Inverse flat 4D cutoff hypersurface diagonal `γ^{μν} = diag(-1 / r_c, 1, 1, 1)`. -/
def gamma4InvDiag (rc : ℝ) : Fin 4 → ℝ :=
  ![-(1 / rc), 1, 1, 1]

/-- Flat 4D cutoff hypersurface metric matrix `γ_{μν} = diag(-r_c, 1, 1, 1)`. -/
def gamma4Mat (rc : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.diagonal (gamma4Diag rc)

/-- Exact `5 × 5` inverse `g^{AB}` of the 5D BKLS cutoff metric `bkls5DMetric v P lapV rc rc`
    at the cutoff hypersurface `r = r_c`. -/
def bkls5DMetricInvAtCutoff (v : Fin 3 → ℝ) (P rc : ℝ) : Matrix (Fin 5) (Fin 5) ℝ :=
  let vSq := ∑ i : Fin 3, (v i) ^ 2
  let phi := vSq + 2 * P
  let aFac := 1 + phi / (2 * rc)
  let denom := rc - vSq
  Matrix.of fun a b =>
    match a.val, b.val with
    | 0, 0 => -(1 / rc) + 1 / denom
    | 0, 4 => rc / (aFac * denom)
    | 4, 0 => rc / (aFac * denom)
    | 4, 4 => rc ^ 2 / (aFac ^ 2 * denom)
    | 0, j + 1 => if h : j < 3 then v ⟨j, h⟩ / denom else 0
    | i + 1, 0 => if h : i < 3 then v ⟨i, h⟩ / denom else 0
    | 4, j + 1 => if h : j < 3 then rc * v ⟨j, h⟩ / (aFac * denom) else 0
    | i + 1, 4 => if h : i < 3 then rc * v ⟨i, h⟩ / (aFac * denom) else 0
    | i + 1, j + 1 =>
        if hi : i < 3 then
          if hj : j < 3 then
            kronecker3 ⟨i, hi⟩ ⟨j, hj⟩ + v ⟨i, hi⟩ * v ⟨j, hj⟩ / denom
          else 0
        else 0

/-- Exact radial derivative `∂_r g_{AB}|_{r = r_c}` of `bkls5DMetric v P lapV r rc`.
    The `O(ε³)` bulk viscosity term `-((r - r_c)² / (2 r_c)) ∇² v_i` drops out identically. -/
def bkls5DDrMetric (v : Fin 3 → ℝ) (P rc : ℝ) : Matrix (Fin 5) (Fin 5) ℝ :=
  let vSq := ∑ i : Fin 3, (v i) ^ 2
  let phi := vSq + 2 * P
  Matrix.of fun a b =>
    match a.val, b.val with
    | 0, 0 => -1 - phi / rc
    | 0, j + 1 => if h : j < 3 then (v ⟨j, h⟩ / rc) * (1 + phi / rc) else 0
    | i + 1, 0 => if h : i < 3 then (v ⟨i, h⟩ / rc) * (1 + phi / rc) else 0
    | i + 1, j + 1 =>
        if hi : i < 3 then
          if hj : j < 3 then -(v ⟨i, hi⟩ * v ⟨j, hj⟩) / rc ^ 2 else 0
        else 0

/-- Outward spacelike unit normal `n^A = g^{A r} / √(g^{r r})` at `r = r_c`, constructed
    directly from `bkls5DMetricInvAtCutoff`. -/
def bklsUnitNormal (v : Fin 3 → ℝ) (P rc : ℝ) (a : Fin 5) : ℝ :=
  bkls5DMetricInvAtCutoff v P rc a 4 / Real.sqrt (bkls5DMetricInvAtCutoff v P rc 4 4)

/-- Exact directional derivative `∂_s n^A` of `bklsUnitNormal` along a tangential curve on `r = r_c`
    with instantaneous derivatives `(dv, dP)`. -/
def bklsDirDerivNormal (v dv : Fin 3 → ℝ) (P dP rc : ℝ) (a : Fin 5) : ℝ :=
  let vSq := ∑ k : Fin 3, (v k) ^ 2
  let phi := vSq + 2 * P
  let aFac := 1 + phi / (2 * rc)
  let denom := rc - vSq
  let sD := Real.sqrt denom
  let vDotDv := ∑ k : Fin 3, v k * dv k
  match a.val with
  | 0 => vDotDv / (denom * sD)
  | 4 => -(vDotDv + dP) / (aFac ^ 2 * sD) + rc * vDotDv / (aFac * denom * sD)
  | i + 1 => if h : i < 3 then dv ⟨i, h⟩ / sD + v ⟨i, h⟩ * vDotDv / (denom * sD) else 0

/-- Tangential coordinate derivative `∂_μ n^A` on `r = r_c` for a 1-jet `(v, P, dtV, dV, dtP, dP)`. -/
def bklsTangentialDerivNormal (v : Fin 3 → ℝ) (P : ℝ) (dtV : Fin 3 → ℝ)
    (dV : Fin 3 → Fin 3 → ℝ) (dtP : ℝ) (dP : Fin 3 → ℝ) (rc : ℝ) (μ : Fin 4) (a : Fin 5) : ℝ :=
  match μ.val with
  | 0 => bklsDirDerivNormal v dtV P dtP rc a
  | i + 1 => if h : i < 3 then bklsDirDerivNormal v (dV ⟨i, h⟩) P (dP ⟨i, h⟩) rc a else 0

/-- Exact extrinsic curvature `K_{μν} = (1 / 2) (ℒ_n g)_{μν}` at `r = r_c`, built directly from
    `bkls5DMetric`, `bkls5DDrMetric`, `bklsUnitNormal`, and `bklsTangentialDerivNormal`. -/
def bklsExactK (v : Fin 3 → ℝ) (P : ℝ) (lapV dtV : Fin 3 → ℝ)
    (dV : Fin 3 → Fin 3 → ℝ) (dtP : ℝ) (dP : Fin 3 → ℝ) (rc : ℝ) (μ ν : Fin 4) : ℝ :=
  (1 / 2 : ℝ) *
    (bklsUnitNormal v P rc 4 * bkls5DDrMetric v P rc μ.castSucc ν.castSucc +
      ∑ a : Fin 5,
        (bkls5DMetric v P lapV rc rc a ν.castSucc *
            bklsTangentialDerivNormal v P dtV dV dtP dP rc μ a +
          bkls5DMetric v P lapV rc rc μ.castSucc a *
            bklsTangentialDerivNormal v P dtV dV dtP dP rc ν a))

/-- Exact extrinsic curvature trace `K = γ^{μν} K_{μν}` on `γ_{μν} = diag(-r_c, 1, 1, 1)`. -/
def bklsExactKTrace (v : Fin 3 → ℝ) (P : ℝ) (lapV dtV : Fin 3 → ℝ)
    (dV : Fin 3 → Fin 3 → ℝ) (dtP : ℝ) (dP : Fin 3 → ℝ) (rc : ℝ) : ℝ :=
  ∑ μ : Fin 4, gamma4InvDiag rc μ * bklsExactK v P lapV dtV dV dtP dP rc μ μ

/-- Exact Brown-York stress tensor `T_{μν}^{BY} = 2 (K γ_{μν} - K_{μν})` at `r = r_c`. -/
def bklsExactTby (v : Fin 3 → ℝ) (P : ℝ) (lapV dtV : Fin 3 → ℝ)
    (dV : Fin 3 → Fin 3 → ℝ) (dtP : ℝ) (dP : Fin 3 → ℝ) (rc : ℝ) (μ ν : Fin 4) : ℝ :=
  2 * (bklsExactKTrace v P lapV dtV dV dtP dP rc * gamma4Mat rc μ ν -
    bklsExactK v P lapV dtV dV dtP dP rc μ ν)

/-- Local 2-jet of a smooth 3D velocity and pressure field `(v_i, ∂_t v_i, ∂_j v_i, ∂_k ∂_j v_i, ∂_i P)`
    at a point on the cutoff hypersurface `r = r_c`. -/
structure BklsFluidJet where
  v : Fin 3 → ℝ
  dtV : Fin 3 → ℝ
  dV : Fin 3 → Fin 3 → ℝ
  ddV : Fin 3 → Fin 3 → Fin 3 → ℝ
  dP : Fin 3 → ℝ

/-- BKLS hydrodynamic `ε`-scaled exact extrinsic curvature `K_{μν}(ε)` under
    `(v, P, ∂_i v, ∂_t v, ∂_i P, ∂_t P) ↦ (ε v, ε² P, ε² ∂_i v, ε³ ∂_t v, ε³ ∂_i P, ε⁴ ∂_t P)`. -/
def bklsScaledK (rc : ℝ) (J : BklsFluidJet) (P dtP : ℝ) (lapV : Fin 3 → ℝ)
    (ε : ℝ) (μ ν : Fin 4) : ℝ :=
  bklsExactK (fun k => ε * J.v k) (ε ^ 2 * P) (fun k => ε ^ 3 * lapV k)
    (fun k => ε ^ 3 * J.dtV k) (fun k l => ε ^ 2 * J.dV k l)
    (ε ^ 4 * dtP) (fun k => ε ^ 3 * J.dP k) rc μ ν

/-- BKLS hydrodynamic `ε`-scaled exact Brown-York stress tensor `T_{μν}^{BY}(ε)`. -/
def bklsScaledTby (rc : ℝ) (J : BklsFluidJet) (P dtP : ℝ) (lapV : Fin 3 → ℝ)
    (ε : ℝ) (μ ν : Fin 4) : ℝ :=
  bklsExactTby (fun k => ε * J.v k) (ε ^ 2 * P) (fun k => ε ^ 3 * lapV k)
    (fun k => ε ^ 3 * J.dtV k) (fun k l => ε ^ 2 * J.dV k l)
    (ε ^ 4 * dtP) (fun k => ε ^ 3 * J.dP k) rc μ ν

/-- Leading hydrodynamic (`O(1) + O(ε) + O(ε²)`) extrinsic curvature `K_{μν}^{hydro}` derived from
    the `ε = 0` Taylor expansion of `bklsScaledK`. -/
def bklsHydroK (rc : ℝ) (v : Fin 3 → ℝ) (P : ℝ) (dV : Fin 3 → Fin 3 → ℝ) (μ ν : Fin 4) : ℝ :=
  match μ.val, ν.val with
  | 0, 0 => -(1 / 2 : ℝ) * Real.sqrt rc - ((∑ k : Fin 3, (v k) ^ 2) + P) / (2 * Real.sqrt rc)
  | 0, j + 1 => if h : j < 3 then v ⟨j, h⟩ / (2 * Real.sqrt rc) else 0
  | i + 1, 0 => if h : i < 3 then v ⟨i, h⟩ / (2 * Real.sqrt rc) else 0
  | i + 1, j + 1 =>
      if hi : i < 3 then
        if hj : j < 3 then
          (dV ⟨i, hi⟩ ⟨j, hj⟩ + dV ⟨j, hj⟩ ⟨i, hi⟩ - v ⟨i, hi⟩ * v ⟨j, hj⟩ / rc) /
            (2 * Real.sqrt rc)
        else 0
      else 0

/-- Leading hydrodynamic trace `K^{hydro} = γ^{μν} K_{μν}^{hydro}`. -/
def bklsHydroKTrace (rc : ℝ) (v : Fin 3 → ℝ) (P : ℝ) (dV : Fin 3 → Fin 3 → ℝ) : ℝ :=
  ∑ μ : Fin 4, gamma4InvDiag rc μ * bklsHydroK rc v P dV μ μ

/-- Leading hydrodynamic Brown-York stress tensor
    `T_{μν}^{BY, hydro} = 2 (K^{hydro} γ_{μν} - K_{μν}^{hydro})`. -/
def bklsHydroTby (rc : ℝ) (v : Fin 3 → ℝ) (P : ℝ) (dV : Fin 3 → Fin 3 → ℝ) (μ ν : Fin 4) : ℝ :=
  2 * (bklsHydroKTrace rc v P dV * gamma4Mat rc μ ν - bklsHydroK rc v P dV μ ν)

/-- Coordinate derivatives `∂_α K_{μν}^{hydro}` of the leading hydrodynamic extrinsic curvature
    along `α ∈ {t, x¹, x², x³}` for a fluid 2-jet `J`. -/
def bklsDHydroK (rc : ℝ) (J : BklsFluidJet) (α μ ν : Fin 4) : ℝ :=
  match α.val, μ.val, ν.val with
  | 0, 0, j + 1 => if h : j < 3 then J.dtV ⟨j, h⟩ / (2 * Real.sqrt rc) else 0
  | 0, i + 1, 0 => if h : i < 3 then J.dtV ⟨i, h⟩ / (2 * Real.sqrt rc) else 0
  | k + 1, 0, 0 =>
      if hk : k < 3 then
        -((∑ m : Fin 3, 2 * J.v m * J.dV ⟨k, hk⟩ m) + J.dP ⟨k, hk⟩) / (2 * Real.sqrt rc)
      else 0
  | k + 1, 0, j + 1 =>
      if hk : k < 3 then
        if hj : j < 3 then J.dV ⟨k, hk⟩ ⟨j, hj⟩ / (2 * Real.sqrt rc) else 0
      else 0
  | k + 1, i + 1, 0 =>
      if hk : k < 3 then
        if hi : i < 3 then J.dV ⟨k, hk⟩ ⟨i, hi⟩ / (2 * Real.sqrt rc) else 0
      else 0
  | k + 1, i + 1, j + 1 =>
      if hk : k < 3 then
        if hi : i < 3 then
          if hj : j < 3 then
            (J.ddV ⟨k, hk⟩ ⟨i, hi⟩ ⟨j, hj⟩ + J.ddV ⟨k, hk⟩ ⟨j, hj⟩ ⟨i, hi⟩ -
              (J.dV ⟨k, hk⟩ ⟨i, hi⟩ * J.v ⟨j, hj⟩ + J.v ⟨i, hi⟩ * J.dV ⟨k, hk⟩ ⟨j, hj⟩) / rc) /
              (2 * Real.sqrt rc)
          else 0
        else 0
      else 0
  | _, _, _ => 0

/-- Velocity divergence `div(v) = ∑_j ∂_j v_j`. -/
def fluidDiv (J : BklsFluidJet) : ℝ :=
  ∑ j : Fin 3, J.dV j j

/-- Spatial gradient of velocity divergence `∂_k (div v) = ∑_j ∂_k ∂_j v_j`. -/
def dFluidDiv (J : BklsFluidJet) (k : Fin 3) : ℝ :=
  ∑ j : Fin 3, J.ddV k j j

/-- Spatial Laplacian of velocity `∇² v_i = ∑_j ∂_j² v_i`. -/
def fluidLap (J : BklsFluidJet) (i : Fin 3) : ℝ :=
  ∑ j : Fin 3, J.ddV j j i

/-- Incompressible Navier-Stokes momentum residual `E_i = ∂_t v_i + (v · ∇) v_i + ∂_i P - ν ∇² v_i`. -/
def navierStokesResidual (ν : ℝ) (J : BklsFluidJet) (i : Fin 3) : ℝ :=
  J.dtV i + (∑ j : Fin 3, J.v j * J.dV j i) + J.dP i - ν * fluidLap J i

/-- Time derivative `∂_t T_{i t}^{BY, hydro}` of `bklsHydroTby rc v P dV i.succ 0 = -v_i / √r_c`. -/
def bklsDTbyTime (rc : ℝ) (J : BklsFluidJet) (i : Fin 3) : ℝ :=
  -(J.dtV i) / Real.sqrt rc

/-- Spatial derivative `∂_j T_{i j}^{BY, hydro}` of `bklsHydroTby rc v P dV i.succ j.succ`. -/
def bklsDTbySpace (rc : ℝ) (J : BklsFluidJet) (j i : Fin 3) : ℝ :=
  (if i = j then J.dP j / (rc * Real.sqrt rc) + (2 / Real.sqrt rc) * dFluidDiv J j else 0) +
    (J.dV j i * J.v j + J.v i * J.dV j j) / (rc * Real.sqrt rc) -
    (1 / Real.sqrt rc) * (J.ddV j i j + J.ddV j j i)

/-- Exact 4D covariant divergence `D^ν T_{i ν}^{BY, hydro} = (-1 / r_c) ∂_t T_{i t}^{BY, hydro} + ∑_j ∂_j T_{i j}^{BY, hydro}`
    on the flat cutoff hypersurface `γ_{μν} = diag(-r_c, 1, 1, 1)`. -/
def bklsBrownYorkDiv (rc : ℝ) (J : BklsFluidJet) (i : Fin 3) : ℝ :=
  (-(1 / rc)) * bklsDTbyTime rc J i + ∑ j : Fin 3, bklsDTbySpace rc J j i

/-- Flat-cutoff hydrodynamic Codazzi momentum tensor
    `D^ν K_{i ν}^{hydro} - D_i K^{hydro} = -(1 / 2) D^ν T_{i ν}^{BY, hydro}` on `γ_{μν} = diag(-r_c, 1, 1, 1)`. -/
def bklsHydroMomentumConstraint (rc : ℝ) (J : BklsFluidJet) (i : Fin 3) : ℝ :=
  -(1 / 2 : ℝ) * bklsBrownYorkDiv rc J i

private theorem d4q25VecInt_injective : Function.Injective d4q25VecInt := by
  have hDec : ∀ a b : Fin 25, d4q25VecInt a = d4q25VecInt b → a = b := by decide
  exact hDec

private theorem d3q19VecInt_injective : Function.Injective d3q19VecInt := by
  have hDec : ∀ a b : Fin 19, d3q19VecInt a = d3q19VecInt b → a = b := by decide
  exact hDec

private theorem d4q25VecInt_norm_sq :
    ∀ a : Fin 25, a ≠ 0 → (∑ μ : Fin 4, (d4q25VecInt a μ) ^ 2) = 2 := by
  decide

private def signInt (k : Fin 3) : ℤ :=
  match k.val with
  | 0 => -1
  | 1 => 0
  | _ => 1

private theorem d4_sign_tuple_covered :
    ∀ a b c d : Fin 3,
      (signInt a) ^ 2 + (signInt b) ^ 2 + (signInt c) ^ 2 + (signInt d) ^ 2 = 2 →
      ∃ idx : Fin 25, idx ≠ 0 ∧ d4q25VecInt idx = ![signInt a, signInt b, signInt c, signInt d] := by
  decide

private theorem int_in_sign_range (x : ℤ) (hLo : -1 ≤ x) (hHi : x ≤ 1) :
    ∃ k : Fin 3, signInt k = x := by
  have hCases : x = -1 ∨ x = 0 ∨ x = 1 := by omega
  rcases hCases with rfl | rfl | rfl
  · exact ⟨⟨0, by decide⟩, rfl⟩
  · exact ⟨⟨1, by decide⟩, rfl⟩
  · exact ⟨⟨2, by decide⟩, rfl⟩

private theorem d4q25VecInt_covers_all_d4_roots (v : Fin 4 → ℤ)
    (hSq : (∑ μ : Fin 4, (v μ) ^ 2) = 2) :
    ∃ a : Fin 25, a ≠ 0 ∧ d4q25VecInt a = v := by
  have hSum : (v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2 = 2 := by
    simpa [Fin.sum_univ_four] using hSq
  have hB0 : -1 ≤ v 0 ∧ v 0 ≤ 1 := by
    constructor <;> nlinarith [sq_nonneg (v 1), sq_nonneg (v 2), sq_nonneg (v 3)]
  have hB1 : -1 ≤ v 1 ∧ v 1 ≤ 1 := by
    constructor <;> nlinarith [sq_nonneg (v 0), sq_nonneg (v 2), sq_nonneg (v 3)]
  have hB2 : -1 ≤ v 2 ∧ v 2 ≤ 1 := by
    constructor <;> nlinarith [sq_nonneg (v 0), sq_nonneg (v 1), sq_nonneg (v 3)]
  have hB3 : -1 ≤ v 3 ∧ v 3 ≤ 1 := by
    constructor <;> nlinarith [sq_nonneg (v 0), sq_nonneg (v 1), sq_nonneg (v 2)]
  obtain ⟨k0, hk0⟩ := int_in_sign_range (v 0) hB0.1 hB0.2
  obtain ⟨k1, hk1⟩ := int_in_sign_range (v 1) hB1.1 hB1.2
  obtain ⟨k2, hk2⟩ := int_in_sign_range (v 2) hB2.1 hB2.2
  obtain ⟨k3, hk3⟩ := int_in_sign_range (v 3) hB3.1 hB3.2
  have hSignSum :
      (signInt k0) ^ 2 + (signInt k1) ^ 2 + (signInt k2) ^ 2 + (signInt k3) ^ 2 = 2 := by
    rw [hk0, hk1, hk2, hk3]
    exact hSum
  obtain ⟨idx, hIdxNe, hIdxEq⟩ := d4_sign_tuple_covered k0 k1 k2 k3 hSignSum
  refine ⟨idx, hIdxNe, ?_⟩
  rw [hIdxEq]
  ext μ
  fin_cases μ <;> simp [hk0, hk1, hk2, hk3]

private theorem d4q25_proj_int_eq :
    ∀ a : Fin 25, proj4To3 (d4q25VecInt a) = d3q19VecInt (d4q25ToD3q19 a) := by
  decide

private theorem d4q25_fiber_card :
    ∀ q : Fin 19,
      (Finset.univ.filter (fun a : Fin 25 => d4q25ToD3q19 a = q)).card =
        if q.val = 0 then 1 else if q.val ≤ 6 then 2 else 1 := by
  decide

private theorem d4q25_fiber_weight_int :
    ∀ q : Fin 19,
      (∑ a ∈ Finset.univ.filter (fun a : Fin 25 => d4q25ToD3q19 a = q), d4q25WeightInt a) =
        d3q19WeightInt q := by
  decide

private theorem d4q25_weight_sum_int :
    (∑ a : Fin 25, d4q25WeightInt a) = 36 := by
  decide

private theorem d3q19_weight_sum_int :
    (∑ q : Fin 19, d3q19WeightInt q) = 36 := by
  decide

private theorem d3q19_moment1_int :
    ∀ i : Fin 3, (∑ q : Fin 19, d3q19WeightInt q * d3q19VecInt q i) = 0 := by
  decide

private theorem d3q19_moment2_int :
    ∀ i j : Fin 3,
      (∑ q : Fin 19, d3q19WeightInt q * d3q19VecInt q i * d3q19VecInt q j) =
        12 * kronecker3Int i j := by
  decide

private theorem d3q19_moment3_int :
    ∀ i j k : Fin 3,
      (∑ q : Fin 19,
        d3q19WeightInt q * d3q19VecInt q i * d3q19VecInt q j * d3q19VecInt q k) = 0 := by
  decide

private theorem d3q19_moment4_int :
    ∀ i j k l : Fin 3,
      (∑ q : Fin 19,
        d3q19WeightInt q * d3q19VecInt q i * d3q19VecInt q j *
          d3q19VecInt q k * d3q19VecInt q l) =
        4 * (kronecker3Int i j * kronecker3Int k l +
             kronecker3Int i k * kronecker3Int j l +
             kronecker3Int i l * kronecker3Int j k) := by
  decide

private theorem d4q25Weight_eq_int (a : Fin 25) :
    d4q25Weight a = (d4q25WeightInt a : ℝ) / 36 := by
  unfold d4q25Weight d4q25WeightInt
  split_ifs <;> norm_num

private theorem d3q19Weight_eq_int (q : Fin 19) :
    d3q19Weight q = (d3q19WeightInt q : ℝ) / 36 := by
  unfold d3q19Weight d3q19WeightInt
  split_ifs <;> norm_num

private theorem d3q7Weight_eq_int (q : Fin 7) :
    d3q7Weight q = (d3q7WeightInt q : ℝ) / 8 := by
  unfold d3q7Weight d3q7WeightInt
  split_ifs <;> norm_num

private theorem kronecker3_eq_int (i j : Fin 3) :
    kronecker3 i j = (kronecker3Int i j : ℝ) := by
  unfold kronecker3 kronecker3Int
  split_ifs <;> norm_num

private theorem d4q25_to_d3q19_projection_and_isotropy :
    Function.Injective d4q25Vec ∧
    Function.Injective d3q19Vec ∧
    (∀ a : Fin 25, a ≠ 0 → (∑ μ : Fin 4, (d4q25Vec a μ) ^ 2) = 2) ∧
    (∀ v : Fin 4 → ℤ, (∑ μ : Fin 4, (v μ) ^ 2) = 2 → ∃ a : Fin 25, a ≠ 0 ∧ d4q25VecInt a = v) ∧
    (∀ a : Fin 25, proj4To3 (d4q25Vec a) = d3q19Vec (d4q25ToD3q19 a)) ∧
    (∀ q : Fin 19,
      (Finset.univ.filter (fun a : Fin 25 => d4q25ToD3q19 a = q)).card =
        if q.val = 0 then 1 else if q.val ≤ 6 then 2 else 1) ∧
    (∀ q : Fin 19,
      (∑ a ∈ Finset.univ.filter (fun a : Fin 25 => d4q25ToD3q19 a = q), d4q25Weight a) =
        d3q19Weight q) ∧
    (∑ a : Fin 25, d4q25Weight a) = 1 ∧
    (∑ q : Fin 19, d3q19Weight q) = 1 ∧
    (∀ i : Fin 3, (∑ q : Fin 19, d3q19Weight q * d3q19Vec q i) = 0) ∧
    (∀ i j : Fin 3,
      (∑ q : Fin 19, d3q19Weight q * d3q19Vec q i * d3q19Vec q j) =
        (1 / 3 : ℝ) * kronecker3 i j) ∧
    (∀ i j k : Fin 3,
      (∑ q : Fin 19, d3q19Weight q * d3q19Vec q i * d3q19Vec q j * d3q19Vec q k) = 0) ∧
    (∀ i j k l : Fin 3,
      (∑ q : Fin 19,
        d3q19Weight q * d3q19Vec q i * d3q19Vec q j * d3q19Vec q k * d3q19Vec q l) =
        (1 / 9 : ℝ) * (kronecker3 i j * kronecker3 k l +
                       kronecker3 i k * kronecker3 j l +
                       kronecker3 i l * kronecker3 j k)) ∧
    (∀ i j : Fin 3, i ≠ j → ∃ q : Fin 19, d3q19Vec q i * d3q19Vec q j ≠ 0) := by
  have hInj25 : Function.Injective d4q25Vec := by
    intro a b hab
    apply d4q25VecInt_injective
    ext μ
    have hμ := congrFun hab μ
    exact Int.cast_injective (α := ℝ) hμ
  have hInj19 : Function.Injective d3q19Vec := by
    intro a b hab
    apply d3q19VecInt_injective
    ext i
    have hi := congrFun hab i
    exact Int.cast_injective (α := ℝ) hi
  have hNorm2 : ∀ a : Fin 25, a ≠ 0 → (∑ μ : Fin 4, (d4q25Vec a μ) ^ 2) = 2 := by
    intro a ha
    have hInt := d4q25VecInt_norm_sq a ha
    have hCast : ((∑ μ : Fin 4, (d4q25VecInt a μ) ^ 2 : ℤ) : ℝ) = (2 : ℝ) := by
      exact_mod_cast hInt
    simpa [d4q25Vec] using hCast
  have hProj : ∀ a : Fin 25, proj4To3 (d4q25Vec a) = d3q19Vec (d4q25ToD3q19 a) := by
    intro a
    ext i
    have hInt := congrFun (d4q25_proj_int_eq a) i
    simp only [proj4To3, d4q25Vec, d3q19Vec]
    exact congrArg (fun z : ℤ => (z : ℝ)) hInt
  have hFibW : ∀ q : Fin 19,
      (∑ a ∈ Finset.univ.filter (fun a : Fin 25 => d4q25ToD3q19 a = q), d4q25Weight a) =
        d3q19Weight q := by
    intro q
    simp_rw [d4q25Weight_eq_int, d3q19Weight_eq_int, div_eq_mul_inv, ← Finset.sum_mul]
    have hCast :
        ((∑ a ∈ Finset.univ.filter (fun a : Fin 25 => d4q25ToD3q19 a = q), d4q25WeightInt a : ℤ) : ℝ) =
          (d3q19WeightInt q : ℝ) := by
      exact_mod_cast d4q25_fiber_weight_int q
    rw [← Int.cast_sum, hCast]
  have hW25 : (∑ a : Fin 25, d4q25Weight a) = 1 := by
    simp_rw [d4q25Weight_eq_int, div_eq_mul_inv, ← Finset.sum_mul]
    have hCast : ((∑ a : Fin 25, d4q25WeightInt a : ℤ) : ℝ) = 36 := by
      exact_mod_cast d4q25_weight_sum_int
    rw [← Int.cast_sum, hCast]
    norm_num
  have hW19 : (∑ q : Fin 19, d3q19Weight q) = 1 := by
    simp_rw [d3q19Weight_eq_int, div_eq_mul_inv, ← Finset.sum_mul]
    have hCast : ((∑ q : Fin 19, d3q19WeightInt q : ℤ) : ℝ) = 36 := by
      exact_mod_cast d3q19_weight_sum_int
    rw [← Int.cast_sum, hCast]
    norm_num
  have hM1 : ∀ i : Fin 3, (∑ q : Fin 19, d3q19Weight q * d3q19Vec q i) = 0 := by
    intro i
    have hEq :
        (∑ q : Fin 19, d3q19Weight q * d3q19Vec q i) =
          ((∑ q : Fin 19, d3q19WeightInt q * d3q19VecInt q i : ℤ) : ℝ) * (36 : ℝ)⁻¹ := by
      simp_rw [d3q19Weight_eq_int, d3q19Vec, div_mul_eq_mul_div, div_eq_mul_inv, ← Finset.sum_mul]
      push_cast
      rfl
    rw [hEq, d3q19_moment1_int i]
    norm_num
  have hM2 : ∀ i j : Fin 3,
      (∑ q : Fin 19, d3q19Weight q * d3q19Vec q i * d3q19Vec q j) =
        (1 / 3 : ℝ) * kronecker3 i j := by
    intro i j
    have hEq :
        (∑ q : Fin 19, d3q19Weight q * d3q19Vec q i * d3q19Vec q j) =
          ((∑ q : Fin 19, d3q19WeightInt q * d3q19VecInt q i * d3q19VecInt q j : ℤ) : ℝ) *
            (36 : ℝ)⁻¹ := by
      simp_rw [d3q19Weight_eq_int, d3q19Vec, div_mul_eq_mul_div, div_eq_mul_inv, ← Finset.sum_mul]
      push_cast
      rfl
    rw [hEq, d3q19_moment2_int i j, kronecker3_eq_int]
    push_cast
    ring
  have hM3 : ∀ i j k : Fin 3,
      (∑ q : Fin 19, d3q19Weight q * d3q19Vec q i * d3q19Vec q j * d3q19Vec q k) = 0 := by
    intro i j k
    have hEq :
        (∑ q : Fin 19, d3q19Weight q * d3q19Vec q i * d3q19Vec q j * d3q19Vec q k) =
          ((∑ q : Fin 19,
            d3q19WeightInt q * d3q19VecInt q i * d3q19VecInt q j * d3q19VecInt q k : ℤ) : ℝ) *
            (36 : ℝ)⁻¹ := by
      simp_rw [d3q19Weight_eq_int, d3q19Vec, div_mul_eq_mul_div, div_eq_mul_inv, ← Finset.sum_mul]
      push_cast
      rfl
    rw [hEq, d3q19_moment3_int i j k]
    norm_num
  have hM4 : ∀ i j k l : Fin 3,
      (∑ q : Fin 19,
        d3q19Weight q * d3q19Vec q i * d3q19Vec q j * d3q19Vec q k * d3q19Vec q l) =
        (1 / 9 : ℝ) * (kronecker3 i j * kronecker3 k l +
                       kronecker3 i k * kronecker3 j l +
                       kronecker3 i l * kronecker3 j k) := by
    intro i j k l
    have hEq :
        (∑ q : Fin 19,
          d3q19Weight q * d3q19Vec q i * d3q19Vec q j * d3q19Vec q k * d3q19Vec q l) =
          ((∑ q : Fin 19,
            d3q19WeightInt q * d3q19VecInt q i * d3q19VecInt q j *
              d3q19VecInt q k * d3q19VecInt q l : ℤ) : ℝ) * (36 : ℝ)⁻¹ := by
      simp_rw [d3q19Weight_eq_int, d3q19Vec, div_mul_eq_mul_div, div_eq_mul_inv, ← Finset.sum_mul]
      push_cast
      rfl
    rw [hEq, d3q19_moment4_int i j k l]
    simp_rw [kronecker3_eq_int]
    push_cast
    ring
  have hShear : ∀ i j : Fin 3, i ≠ j → ∃ q : Fin 19, d3q19Vec q i * d3q19Vec q j ≠ 0 := by
    intro i j hij
    fin_cases i <;> fin_cases j
    · exact absurd rfl hij
    · exact ⟨⟨7, by decide⟩, by simp [d3q19Vec, d3q19VecInt]⟩
    · exact ⟨⟨11, by decide⟩, by simp [d3q19Vec, d3q19VecInt]⟩
    · exact ⟨⟨7, by decide⟩, by simp [d3q19Vec, d3q19VecInt]⟩
    · exact absurd rfl hij
    · exact ⟨⟨15, by decide⟩, by simp [d3q19Vec, d3q19VecInt]⟩
    · exact ⟨⟨11, by decide⟩, by simp [d3q19Vec, d3q19VecInt]⟩
    · exact ⟨⟨15, by decide⟩, by simp [d3q19Vec, d3q19VecInt]⟩
    · exact absurd rfl hij
  exact ⟨hInj25, hInj19, hNorm2, d4q25VecInt_covers_all_d4_roots, hProj, d4q25_fiber_card,
    hFibW, hW25, hW19, hM1, hM2, hM3, hM4, hShear⟩

private theorem d3q7_weight_sum_int : (∑ q : Fin 7, d3q7WeightInt q) = 8 := by decide

private theorem d3q7_moment2_int :
    ∀ i j : Fin 3,
      (∑ q : Fin 7, d3q7WeightInt q * d3q7VecInt q i * d3q7VecInt q j) =
        2 * kronecker3Int i j := by
  decide

private theorem d3q7_moment4_diag_int :
    ∀ i : Fin 3, (∑ q : Fin 7, d3q7WeightInt q * (d3q7VecInt q i) ^ 4) = 2 := by
  decide

private theorem d3q7_offdiag_prod_zero_int :
    ∀ (q : Fin 7) (i j : Fin 3), i ≠ j → d3q7VecInt q i * d3q7VecInt q j = 0 := by
  decide

private theorem d3q7_anisotropy_and_shear_obstruction :
    (∑ q : Fin 7, d3q7Weight q) = 1 ∧
    (∀ i j : Fin 3,
      (∑ q : Fin 7, d3q7Weight q * d3q7Vec q i * d3q7Vec q j) =
        (1 / 4 : ℝ) * kronecker3 i j) ∧
    (∀ i : Fin 3,
      (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 4) = 1 / 4 ∧
      (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 4) - 3 * (1 / 4 : ℝ) ^ 2 = 1 / 16 ∧
      (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 4) ≠ 3 * (1 / 4 : ℝ) ^ 2) ∧
    (∀ i j : Fin 3, i ≠ j →
      (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 2 * (d3q7Vec q j) ^ 2) = 0 ∧
      (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 2 * (d3q7Vec q j) ^ 2) ≠ (1 / 4 : ℝ) ^ 2) ∧
    (∀ (f : Fin 7 → ℝ) (i j : Fin 3), i ≠ j →
      (∑ q : Fin 7, f q * d3q7Vec q i * d3q7Vec q j) = 0) := by
  have hW : (∑ q : Fin 7, d3q7Weight q) = 1 := by
    simp_rw [d3q7Weight_eq_int, div_eq_mul_inv, ← Finset.sum_mul]
    have hCast : ((∑ q : Fin 7, d3q7WeightInt q : ℤ) : ℝ) = 8 := by
      exact_mod_cast d3q7_weight_sum_int
    rw [← Int.cast_sum, hCast]
    norm_num
  have hM2 : ∀ i j : Fin 3,
      (∑ q : Fin 7, d3q7Weight q * d3q7Vec q i * d3q7Vec q j) =
        (1 / 4 : ℝ) * kronecker3 i j := by
    intro i j
    have hEq :
        (∑ q : Fin 7, d3q7Weight q * d3q7Vec q i * d3q7Vec q j) =
          ((∑ q : Fin 7, d3q7WeightInt q * d3q7VecInt q i * d3q7VecInt q j : ℤ) : ℝ) * (8 : ℝ)⁻¹ := by
      simp_rw [d3q7Weight_eq_int, d3q7Vec, div_mul_eq_mul_div, div_eq_mul_inv, ← Finset.sum_mul]
      push_cast
      rfl
    rw [hEq, d3q7_moment2_int i j, kronecker3_eq_int]
    push_cast
    ring
  have hDiag4 : ∀ i : Fin 3,
      (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 4) = 1 / 4 ∧
      (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 4) - 3 * (1 / 4 : ℝ) ^ 2 = 1 / 16 ∧
      (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 4) ≠ 3 * (1 / 4 : ℝ) ^ 2 := by
    intro i
    have hVal : (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 4) = 1 / 4 := by
      have hEq :
          (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 4) =
            ((∑ q : Fin 7, d3q7WeightInt q * (d3q7VecInt q i) ^ 4 : ℤ) : ℝ) * (8 : ℝ)⁻¹ := by
        simp_rw [d3q7Weight_eq_int, d3q7Vec, div_mul_eq_mul_div, div_eq_mul_inv, ← Finset.sum_mul]
        push_cast
        rfl
      rw [hEq, d3q7_moment4_diag_int i]
      norm_num
    rw [hVal]
    exact ⟨rfl, by norm_num, by norm_num⟩
  have hOffProd : ∀ (q : Fin 7) (i j : Fin 3), i ≠ j → d3q7Vec q i * d3q7Vec q j = 0 := by
    intro q i j hij
    have hCast : ((d3q7VecInt q i * d3q7VecInt q j : ℤ) : ℝ) = 0 := by
      exact_mod_cast d3q7_offdiag_prod_zero_int q i j hij
    simpa [d3q7Vec] using hCast
  have hMixed4 : ∀ i j : Fin 3, i ≠ j →
      (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 2 * (d3q7Vec q j) ^ 2) = 0 ∧
      (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 2 * (d3q7Vec q j) ^ 2) ≠ (1 / 4 : ℝ) ^ 2 := by
    intro i j hij
    have hZero : (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 2 * (d3q7Vec q j) ^ 2) = 0 := by
      refine Finset.sum_eq_zero fun q _ => ?_
      have hP := hOffProd q i j hij
      calc
        d3q7Weight q * (d3q7Vec q i) ^ 2 * (d3q7Vec q j) ^ 2
            = d3q7Weight q * (d3q7Vec q i * d3q7Vec q j) ^ 2 := by ring
        _ = d3q7Weight q * 0 ^ 2 := by rw [hP]
        _ = 0 := by ring
    rw [hZero]
    exact ⟨rfl, by norm_num⟩
  have hShearZero : ∀ (f : Fin 7 → ℝ) (i j : Fin 3), i ≠ j →
      (∑ q : Fin 7, f q * d3q7Vec q i * d3q7Vec q j) = 0 := by
    intro f i j hij
    refine Finset.sum_eq_zero fun q _ => ?_
    rw [mul_assoc, hOffProd q i j hij, mul_zero]
  exact ⟨hW, hM2, hDiag4, hMixed4, hShearZero⟩

private theorem bkls5DMetric_flat_induced_and_bulk_visc_vanishing
    (v : Fin 3 → ℝ) (P : ℝ) (lapV : Fin 3 → ℝ) (rc : ℝ) (hrc : rc ≠ 0) :
    (∀ μ ν : Fin 4,
      bkls5DMetric v P lapV rc rc μ.castSucc ν.castSucc =
        gamma4Mat rc μ ν) ∧
    (∀ i : Fin 3,
      (-((rc - rc) ^ 2 / (2 * rc)) * lapV i) = 0 ∧
      HasDerivAt (fun r : ℝ => -((r - rc) ^ 2 / (2 * rc)) * lapV i) 0 rc) := by
  have hInd : ∀ μ ν : Fin 4,
      bkls5DMetric v P lapV rc rc μ.castSucc ν.castSucc =
        gamma4Mat rc μ ν := by
    intro μ ν
    fin_cases μ <;> fin_cases ν <;>
      (simp [bkls5DMetric, gamma4Mat, gamma4Diag, kronecker3, Fin.castSucc, div_self hrc])
  have hBulk : ∀ i : Fin 3,
      (-((rc - rc) ^ 2 / (2 * rc)) * lapV i) = 0 ∧
      HasDerivAt (fun r : ℝ => -((r - rc) ^ 2 / (2 * rc)) * lapV i) 0 rc := by
    intro i
    refine ⟨by ring, ?_⟩
    have hD :
        HasDerivAt (fun r : ℝ => -((r - rc) ^ 2 / (2 * rc)) * lapV i)
          (-(((2 : ℕ) * (rc - rc) ^ (2 - 1) * 1) / (2 * rc)) * lapV i) rc := by
      exact (((((hasDerivAt_id rc).sub_const rc).pow 2).div_const (2 * rc)).neg).mul_const (lapV i)
    convert hD using 1
    ring
  exact ⟨hInd, hBulk⟩

private theorem bkls_cutoff_block_inv (rc A D v0 v1 v2 : ℝ)
    (hrc : rc ≠ 0) (hA : A ≠ 0) (hD : D ≠ 0)
    (hD3 : D = rc - (v0 ^ 2 + v1 ^ 2 + v2 ^ 2)) :
    let gMat : Matrix (Fin 5) (Fin 5) ℝ :=
      !![ -rc, 0, 0, 0, A;
          0, 1, 0, 0, -(v0 / rc) * A;
          0, 0, 1, 0, -(v1 / rc) * A;
          0, 0, 0, 1, -(v2 / rc) * A;
          A, -(v0 / rc) * A, -(v1 / rc) * A, -(v2 / rc) * A, 0 ]
    let invMat : Matrix (Fin 5) (Fin 5) ℝ :=
      !![ -(1 / rc) + 1 / D, v0 / D, v1 / D, v2 / D, rc / (A * D);
          v0 / D, 1 + v0 * v0 / D, v0 * v1 / D, v0 * v2 / D, rc * v0 / (A * D);
          v1 / D, v1 * v0 / D, 1 + v1 * v1 / D, v1 * v2 / D, rc * v1 / (A * D);
          v2 / D, v2 * v0 / D, v2 * v1 / D, 1 + v2 * v2 / D, rc * v2 / (A * D);
          rc / (A * D), rc * v0 / (A * D), rc * v1 / (A * D), rc * v2 / (A * D),
            rc ^ 2 / (A ^ 2 * D) ]
    gMat * invMat = 1 ∧ invMat * gMat = 1 := by
  intro gMat invMat
  have hRight : gMat * invMat = 1 := by
    ext a b
    fin_cases a <;> fin_cases b <;>
      · simp [gMat, invMat, Matrix.mul_apply, Fin.sum_univ_five]
        field_simp [hrc, hA, hD]
        simp only [hD3]
        ring
  have hSymG : gMatᵀ = gMat := by
    ext a b
    fin_cases a <;> fin_cases b <;> rfl
  have hSymInv : invMatᵀ = invMat := by
    ext a b
    fin_cases a <;> fin_cases b <;> simp [invMat, mul_comm]
  have hLeft : invMat * gMat = 1 := by
    calc
      invMat * gMat = invMatᵀ * gMatᵀ := by rw [hSymInv, hSymG]
      _ = (gMat * invMat)ᵀ := by rw [Matrix.transpose_mul]
      _ = (1 : Matrix (Fin 5) (Fin 5) ℝ)ᵀ := by rw [hRight]
      _ = 1 := Matrix.transpose_one
  exact ⟨hRight, hLeft⟩

private theorem bkls5DMetric_mul_inv_at_cutoff (v : Fin 3 → ℝ) (P : ℝ) (lapV : Fin 3 → ℝ)
    (rc : ℝ) (hrc : rc ≠ 0) (hDenom : rc - (∑ i : Fin 3, (v i) ^ 2) ≠ 0)
    (hA : 1 + ((∑ i : Fin 3, (v i) ^ 2) + 2 * P) / (2 * rc) ≠ 0) :
    bkls5DMetric v P lapV rc rc * bkls5DMetricInvAtCutoff v P rc = 1 ∧
    bkls5DMetricInvAtCutoff v P rc * bkls5DMetric v P lapV rc rc = 1 := by
  let A : ℝ := 1 + ((∑ i : Fin 3, (v i) ^ 2) + 2 * P) / (2 * rc)
  let D : ℝ := rc - (∑ i : Fin 3, (v i) ^ 2)
  have hD3 : D = rc - ((v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2) := by
    change rc - (∑ i : Fin 3, (v i) ^ 2) = _
    rw [Fin.sum_univ_three]
  let gMat : Matrix (Fin 5) (Fin 5) ℝ :=
    !![ -rc, 0, 0, 0, A;
        0, 1, 0, 0, -(v 0 / rc) * A;
        0, 0, 1, 0, -(v 1 / rc) * A;
        0, 0, 0, 1, -(v 2 / rc) * A;
        A, -(v 0 / rc) * A, -(v 1 / rc) * A, -(v 2 / rc) * A, 0 ]
  let invMat : Matrix (Fin 5) (Fin 5) ℝ :=
    !![ -(1 / rc) + 1 / D, v 0 / D, v 1 / D, v 2 / D, rc / (A * D);
        v 0 / D, 1 + v 0 * v 0 / D, v 0 * v 1 / D, v 0 * v 2 / D, rc * v 0 / (A * D);
        v 1 / D, v 1 * v 0 / D, 1 + v 1 * v 1 / D, v 1 * v 2 / D, rc * v 1 / (A * D);
        v 2 / D, v 2 * v 0 / D, v 2 * v 1 / D, 1 + v 2 * v 2 / D, rc * v 2 / (A * D);
        rc / (A * D), rc * v 0 / (A * D), rc * v 1 / (A * D), rc * v 2 / (A * D),
          rc ^ 2 / (A ^ 2 * D) ]
  have hgEq : bkls5DMetric v P lapV rc rc = gMat := by
    ext a b
    fin_cases a <;> fin_cases b <;>
      simp [gMat, bkls5DMetric, kronecker3, div_self hrc, A]
  have hinvEq : bkls5DMetricInvAtCutoff v P rc = invMat := by
    ext a b
    fin_cases a <;> fin_cases b <;>
      simp [invMat, bkls5DMetricInvAtCutoff, kronecker3, A, D]
  rw [hgEq, hinvEq]
  exact bkls_cutoff_block_inv rc A D (v 0) (v 1) (v 2) hrc hA hDenom hD3

private theorem hasDerivAt_bkls5DMetric_at_cutoff (v : Fin 3 → ℝ) (P : ℝ) (lapV : Fin 3 → ℝ)
    (rc : ℝ) (hrc : rc ≠ 0) (a b : Fin 5) :
    HasDerivAt (fun r : ℝ => bkls5DMetric v P lapV r rc a b) (bkls5DDrMetric v P rc a b) rc := by
  have hOneMinus : HasDerivAt (fun r : ℝ => 1 - r / rc) (-(1 / rc)) rc := by
    have h : HasDerivAt (fun r : ℝ => (1 : ℝ) - r / rc) (0 - 1 / rc) rc :=
      (hasDerivAt_const rc (1 : ℝ)).sub ((hasDerivAt_id rc).div_const rc)
    rwa [zero_sub] at h
  have hBulk0 : ∀ c : ℝ, HasDerivAt (fun r : ℝ => -((r - rc) ^ 2 / (2 * rc)) * c) 0 rc := by
    intro c
    have hD :
        HasDerivAt (fun r : ℝ => -((r - rc) ^ 2 / (2 * rc)) * c)
          (-(((2 : ℕ) * (rc - rc) ^ (2 - 1) * 1) / (2 * rc)) * c) rc :=
      (((((hasDerivAt_id rc).sub_const rc).pow 2).div_const (2 * rc)).neg).mul_const c
    have hZ : -(((2 : ℕ) * (rc - rc) ^ (2 - 1) * 1) / (2 * rc)) * c = 0 := by ring
    rwa [hZ] at hD
  have hSpatial : ∀ (i j : Fin 3),
      HasDerivAt (fun r : ℝ => kronecker3 i j + (1 - r / rc) / rc * v i * v j)
        (-(v i * v j) / rc ^ 2) rc := by
    intro i j
    have h : HasDerivAt (fun r : ℝ => kronecker3 i j + (1 - r / rc) / rc * v i * v j)
        (0 + -(1 / rc) / rc * v i * v j) rc :=
      (hasDerivAt_const rc (kronecker3 i j)).add
        (((hOneMinus.div_const rc).mul_const (v i)).mul_const (v j))
    have hEq : (0 : ℝ) + -(1 / rc) / rc * v i * v j = -(v i * v j) / rc ^ 2 := by
      field_simp [hrc]
      ring
    rwa [hEq] at h
  have hMixed : ∀ (i : Fin 3),
      HasDerivAt
        (fun r : ℝ =>
          -(1 - r / rc) * v i * (1 + ((∑ k : Fin 3, (v k) ^ 2) + 2 * P) / rc) +
            (-((r - rc) ^ 2 / (2 * rc))) * lapV i)
        ((v i / rc) * (1 + ((∑ k : Fin 3, (v k) ^ 2) + 2 * P) / rc)) rc := by
    intro i
    have h1 := ((hOneMinus.neg).mul_const (v i)).mul_const
      (1 + ((∑ k : Fin 3, (v k) ^ 2) + 2 * P) / rc)
    have h : HasDerivAt
        (fun r : ℝ =>
          -(1 - r / rc) * v i * (1 + ((∑ k : Fin 3, (v k) ^ 2) + 2 * P) / rc) +
            (-((r - rc) ^ 2 / (2 * rc))) * lapV i)
        (-(-(1 / rc)) * v i * (1 + ((∑ k : Fin 3, (v k) ^ 2) + 2 * P) / rc) + 0) rc :=
      h1.add (hBulk0 (lapV i))
    have hEq :
        -(-(1 / rc)) * v i * (1 + ((∑ k : Fin 3, (v k) ^ 2) + 2 * P) / rc) + 0 =
          (v i / rc) * (1 + ((∑ k : Fin 3, (v k) ^ 2) + 2 * P) / rc) := by ring
    rwa [hEq] at h
  fin_cases a <;> fin_cases b
  · -- (0, 0)
    change HasDerivAt
      (fun r : ℝ => -r + (1 - r / rc) * ((∑ i : Fin 3, (v i) ^ 2) + 2 * P))
      (-1 - ((∑ i : Fin 3, (v i) ^ 2) + 2 * P) / rc) rc
    have h : HasDerivAt
        (fun r : ℝ => -r + (1 - r / rc) * ((∑ i : Fin 3, (v i) ^ 2) + 2 * P))
        (-1 + -(1 / rc) * ((∑ i : Fin 3, (v i) ^ 2) + 2 * P)) rc :=
      (hasDerivAt_id rc).neg.add (hOneMinus.mul_const ((∑ i : Fin 3, (v i) ^ 2) + 2 * P))
    have hEq :
        (-1 : ℝ) + -(1 / rc) * ((∑ i : Fin 3, (v i) ^ 2) + 2 * P) =
          -1 - ((∑ i : Fin 3, (v i) ^ 2) + 2 * P) / rc := by ring
    rwa [hEq] at h
  · exact hMixed 0
  · exact hMixed 1
  · exact hMixed 2
  · simpa [bkls5DMetric, bkls5DDrMetric] using hasDerivAt_const rc
      (1 + ((∑ i : Fin 3, (v i) ^ 2) + 2 * P) / (2 * rc))
  · exact hMixed 0
  · exact hSpatial 0 0
  · exact hSpatial 0 1
  · exact hSpatial 0 2
  · simpa [bkls5DMetric, bkls5DDrMetric] using hasDerivAt_const rc
      (-(v 0 / rc) * (1 + ((∑ i : Fin 3, (v i) ^ 2) + 2 * P) / (2 * rc)))
  · exact hMixed 1
  · exact hSpatial 1 0
  · exact hSpatial 1 1
  · exact hSpatial 1 2
  · simpa [bkls5DMetric, bkls5DDrMetric] using hasDerivAt_const rc
      (-(v 1 / rc) * (1 + ((∑ i : Fin 3, (v i) ^ 2) + 2 * P) / (2 * rc)))
  · exact hMixed 2
  · exact hSpatial 2 0
  · exact hSpatial 2 1
  · exact hSpatial 2 2
  · simpa [bkls5DMetric, bkls5DDrMetric] using hasDerivAt_const rc
      (-(v 2 / rc) * (1 + ((∑ i : Fin 3, (v i) ^ 2) + 2 * P) / (2 * rc)))
  · simpa [bkls5DMetric, bkls5DDrMetric] using hasDerivAt_const rc
      (1 + ((∑ i : Fin 3, (v i) ^ 2) + 2 * P) / (2 * rc))
  · simpa [bkls5DMetric, bkls5DDrMetric] using hasDerivAt_const rc
      (-(v 0 / rc) * (1 + ((∑ i : Fin 3, (v i) ^ 2) + 2 * P) / (2 * rc)))
  · simpa [bkls5DMetric, bkls5DDrMetric] using hasDerivAt_const rc
      (-(v 1 / rc) * (1 + ((∑ i : Fin 3, (v i) ^ 2) + 2 * P) / (2 * rc)))
  · simpa [bkls5DMetric, bkls5DDrMetric] using hasDerivAt_const rc
      (-(v 2 / rc) * (1 + ((∑ i : Fin 3, (v i) ^ 2) + 2 * P) / (2 * rc)))
  · simpa [bkls5DMetric, bkls5DDrMetric] using hasDerivAt_const rc (0 : ℝ)

private theorem bklsUnitNormal_explicit_and_orthonormal (v : Fin 3 → ℝ) (P : ℝ)
    (lapV : Fin 3 → ℝ) (rc : ℝ) (hrc : 0 < rc)
    (hSub : (∑ k : Fin 3, (v k) ^ 2) < rc)
    (hA : 0 < 1 + ((∑ k : Fin 3, (v k) ^ 2) + 2 * P) / (2 * rc)) :
    let vSq := ∑ k : Fin 3, (v k) ^ 2
    let aFac := 1 + (vSq + 2 * P) / (2 * rc)
    let sD := Real.sqrt (rc - vSq)
    bklsUnitNormal v P rc 0 = 1 / sD ∧
    (∀ i : Fin 3, bklsUnitNormal v P rc i.succ.castSucc = v i / sD) ∧
    bklsUnitNormal v P rc 4 = rc / (aFac * sD) ∧
    (∑ a : Fin 5, ∑ b : Fin 5,
      bkls5DMetric v P lapV rc rc a b * bklsUnitNormal v P rc a * bklsUnitNormal v P rc b) = 1 ∧
    (∀ μ : Fin 4,
      (∑ a : Fin 5, bkls5DMetric v P lapV rc rc a μ.castSucc * bklsUnitNormal v P rc a) = 0) := by
  intro vSq aFac sD
  have hAPos : 0 < aFac := hA
  have hDPos : 0 < rc - vSq := sub_pos.mpr hSub
  have hsDPos : 0 < sD := Real.sqrt_pos.mpr hDPos
  have hSq : sD ^ 2 = rc - vSq := Real.sq_sqrt hDPos.le
  have hSqrtGrr :
      Real.sqrt (bkls5DMetricInvAtCutoff v P rc 4 4) = rc / (aFac * sD) := by
    have h44 : bkls5DMetricInvAtCutoff v P rc 4 4 = (rc / (aFac * sD)) ^ 2 := by
      change rc ^ 2 / (aFac ^ 2 * (rc - vSq)) = (rc / (aFac * sD)) ^ 2
      rw [div_pow, mul_pow, hSq]
    rw [h44, Real.sqrt_sq (by positivity)]
  have hN0 : bklsUnitNormal v P rc 0 = 1 / sD := by
    unfold bklsUnitNormal
    rw [hSqrtGrr]
    change (rc / (aFac * (rc - vSq))) / (rc / (aFac * sD)) = 1 / sD
    rw [← hSq]
    field_simp [hrc.ne', hAPos.ne', hsDPos.ne']
  have hNi : ∀ i : Fin 3, bklsUnitNormal v P rc i.succ.castSucc = v i / sD := by
    intro i
    unfold bklsUnitNormal
    rw [hSqrtGrr]
    fin_cases i <;>
      · change (rc * v _ / (aFac * (rc - vSq))) / (rc / (aFac * sD)) = v _ / sD
        rw [← hSq]
        field_simp [hrc.ne', hAPos.ne', hsDPos.ne']
  have hN4 : bklsUnitNormal v P rc 4 = rc / (aFac * sD) := by
    unfold bklsUnitNormal
    rw [hSqrtGrr]
    change (rc ^ 2 / (aFac ^ 2 * (rc - vSq))) / (rc / (aFac * sD)) = rc / (aFac * sD)
    rw [← hSq]
    field_simp [hrc.ne', hAPos.ne', hsDPos.ne']
  let gMat : Matrix (Fin 5) (Fin 5) ℝ :=
    !![ -rc, 0, 0, 0, aFac;
        0, 1, 0, 0, -(v 0 / rc) * aFac;
        0, 0, 1, 0, -(v 1 / rc) * aFac;
        0, 0, 0, 1, -(v 2 / rc) * aFac;
        aFac, -(v 0 / rc) * aFac, -(v 1 / rc) * aFac, -(v 2 / rc) * aFac, 0 ]
  have hgEq : bkls5DMetric v P lapV rc rc = gMat := by
    ext a b
    fin_cases a <;> fin_cases b <;>
      simp [gMat, bkls5DMetric, kronecker3, div_self hrc.ne', aFac, vSq]
  have hN1 : bklsUnitNormal v P rc 1 = v 0 / sD := hNi 0
  have hN2 : bklsUnitNormal v P rc 2 = v 1 / sD := hNi 1
  have hN3 : bklsUnitNormal v P rc 3 = v 2 / sD := hNi 2
  have hOrth : ∀ μ : Fin 4,
      (∑ a : Fin 5, bkls5DMetric v P lapV rc rc a μ.castSucc * bklsUnitNormal v P rc a) = 0 := by
    intro μ
    rw [hgEq]
    fin_cases μ <;>
      · simp only [Fin.sum_univ_five, Fin.castSucc, Fin.isValue]
        rw [hN0, hN1, hN2, hN3, hN4]
        simp [gMat]
        field_simp [hrc.ne', hAPos.ne', hsDPos.ne']
        try ring
  have hNorm :
      (∑ a : Fin 5, ∑ b : Fin 5,
        bkls5DMetric v P lapV rc rc a b * bklsUnitNormal v P rc a * bklsUnitNormal v P rc b) = 1 := by
    rw [hgEq]
    have hSq3 : sD ^ 2 = rc - ((v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2) := by
      simpa [vSq, Fin.sum_univ_three, add_assoc] using hSq
    simp only [Fin.sum_univ_five]
    rw [hN0, hN1, hN2, hN3, hN4]
    simp [gMat]
    field_simp [hrc.ne', hAPos.ne', hsDPos.ne']
    rw [hSq3]
    ring
  exact ⟨hN0, hNi, hN4, hNorm, hOrth⟩

private theorem hasDerivAt_bklsUnitNormal (rc s0 : ℝ) (hrc : 0 < rc)
    (vCurve : ℝ → Fin 3 → ℝ) (dv : Fin 3 → ℝ)
    (pCurve : ℝ → ℝ) (dP : ℝ)
    (hv : ∀ k : Fin 3, HasDerivAt (fun s => vCurve s k) (dv k) s0)
    (hp : HasDerivAt pCurve dP s0)
    (hSub : (∑ k : Fin 3, (vCurve s0 k) ^ 2) < rc)
    (hA : 0 < 1 + ((∑ k : Fin 3, (vCurve s0 k) ^ 2) + 2 * pCurve s0) / (2 * rc)) :
    ∀ a : Fin 5,
      HasDerivAt (fun s : ℝ => bklsUnitNormal (vCurve s) (pCurve s) rc a)
        (bklsDirDerivNormal (vCurve s0) dv (pCurve s0) dP rc a) s0 := by
  have hVSqD :
      HasDerivAt (fun s => ∑ k : Fin 3, (vCurve s k) ^ 2)
        (2 * ∑ k : Fin 3, vCurve s0 k * dv k) s0 := by
    have hEach : ∀ k : Fin 3,
        HasDerivAt (fun s => (vCurve s k) ^ 2) (2 * (vCurve s0 k * dv k)) s0 := by
      intro k
      have hP := (hv k).pow 2
      convert hP using 1
      ring
    have hSum : HasDerivAt (fun s => ∑ k : Fin 3, (vCurve s k) ^ 2)
        (∑ k : Fin 3, 2 * (vCurve s0 k * dv k)) s0 := by
      have h3 := ((hEach 0).add (hEach 1)).add (hEach 2)
      convert h3 using 1
      · ext s
        simp [Fin.sum_univ_three, add_assoc]
      · simp [Fin.sum_univ_three, add_assoc]
    convert hSum using 1
    rw [Finset.mul_sum]
  have hDD :
      HasDerivAt (fun s => rc - ∑ k : Fin 3, (vCurve s k) ^ 2)
        (-(2 * ∑ k : Fin 3, vCurve s0 k * dv k)) s0 := by
    have h : HasDerivAt (fun s => rc - ∑ k : Fin 3, (vCurve s k) ^ 2)
        (0 - 2 * ∑ k : Fin 3, vCurve s0 k * dv k) s0 :=
      (hasDerivAt_const s0 rc).sub hVSqD
    rwa [zero_sub] at h
  have hAD :
      HasDerivAt (fun s => 1 + ((∑ k : Fin 3, (vCurve s k) ^ 2) + 2 * pCurve s) / (2 * rc))
        (((∑ k : Fin 3, vCurve s0 k * dv k) + dP) / rc) s0 := by
    have hNum := hVSqD.add (hp.const_mul 2)
    have h1 : HasDerivAt (fun s => 1 + ((∑ k : Fin 3, (vCurve s k) ^ 2) + 2 * pCurve s) / (2 * rc))
        (0 + (2 * ∑ k : Fin 3, vCurve s0 k * dv k + 2 * dP) / (2 * rc)) s0 :=
      (hasDerivAt_const s0 (1 : ℝ)).add (hNum.div_const (2 * rc))
    have hEq : (0 : ℝ) + (2 * ∑ k : Fin 3, vCurve s0 k * dv k + 2 * dP) / (2 * rc) =
        ((∑ k : Fin 3, vCurve s0 k * dv k) + dP) / rc := by
      field_simp [hrc.ne']
      ring
    rwa [hEq] at h1
  have hDPos : 0 < rc - ∑ k : Fin 3, (vCurve s0 k) ^ 2 := sub_pos.mpr hSub
  have hsDPos : 0 < Real.sqrt (rc - ∑ k : Fin 3, (vCurve s0 k) ^ 2) := Real.sqrt_pos.mpr hDPos
  have hSqrtD :
      HasDerivAt (fun s => Real.sqrt (rc - ∑ k : Fin 3, (vCurve s k) ^ 2))
        (-(∑ k : Fin 3, vCurve s0 k * dv k) / Real.sqrt (rc - ∑ k : Fin 3, (vCurve s0 k) ^ 2))
        s0 := by
    have hComp := hDD.sqrt hDPos.ne'
    convert hComp using 1
    field_simp [hsDPos.ne']
  have hInvSqrtD :
      HasDerivAt (fun s => 1 / Real.sqrt (rc - ∑ k : Fin 3, (vCurve s k) ^ 2))
        ((∑ k : Fin 3, vCurve s0 k * dv k) /
          ((rc - ∑ k : Fin 3, (vCurve s0 k) ^ 2) *
            Real.sqrt (rc - ∑ k : Fin 3, (vCurve s0 k) ^ 2))) s0 := by
    have hInv := (hSqrtD.inv hsDPos.ne')
    have hSq : Real.sqrt (rc - ∑ k : Fin 3, (vCurve s0 k) ^ 2) ^ 2 =
        rc - ∑ k : Fin 3, (vCurve s0 k) ^ 2 := Real.sq_sqrt hDPos.le
    convert hInv using 1
    · ext s
      exact one_div _
    · field_simp [hsDPos.ne', hDPos.ne']
      rw [hSq]
  have hOpenD : {s : ℝ | (∑ k : Fin 3, (vCurve s k) ^ 2) < rc} ∈ nhds s0 :=
    hVSqD.continuousAt.preimage_mem_nhds (Iio_mem_nhds hSub)
  have hOpenA :
      {s : ℝ | 0 < 1 + ((∑ k : Fin 3, (vCurve s k) ^ 2) + 2 * pCurve s) / (2 * rc)} ∈ nhds s0 :=
    hAD.continuousAt.preimage_mem_nhds (Ioi_mem_nhds hA)
  have hBoth : ∀ᶠ s in nhds s0,
      (∑ k : Fin 3, (vCurve s k) ^ 2) < rc ∧
      0 < 1 + ((∑ k : Fin 3, (vCurve s k) ^ 2) + 2 * pCurve s) / (2 * rc) :=
    Filter.inter_mem hOpenD hOpenA
  intro a
  fin_cases a
  · -- a = 0
    have hEq :
        (fun s => bklsUnitNormal (vCurve s) (pCurve s) rc 0) =ᶠ[nhds s0]
          (fun s => 1 / Real.sqrt (rc - ∑ k : Fin 3, (vCurve s k) ^ 2)) := by
      filter_upwards [hBoth] with s hs
      exact (bklsUnitNormal_explicit_and_orthonormal (vCurve s) (pCurve s) 0 rc hrc hs.1 hs.2).1
    exact hInvSqrtD.congr_of_eventuallyEq hEq
  · -- a = 1
    change HasDerivAt (fun s : ℝ => bklsUnitNormal (vCurve s) (pCurve s) rc 1)
      (bklsDirDerivNormal (vCurve s0) dv (pCurve s0) dP rc 1) s0
    have hEq :
        (fun s => bklsUnitNormal (vCurve s) (pCurve s) rc 1) =ᶠ[nhds s0]
          (fun s => vCurve s 0 * (1 / Real.sqrt (rc - ∑ k : Fin 3, (vCurve s k) ^ 2))) := by
      filter_upwards [hBoth] with s hs
      have h1 := (bklsUnitNormal_explicit_and_orthonormal (vCurve s) (pCurve s) 0 rc hrc hs.1 hs.2).2.1 0
      simpa [div_eq_mul_inv] using h1
    have hProd := ((hv 0).mul hInvSqrtD).congr_of_eventuallyEq hEq
    convert hProd using 1
    simp [bklsDirDerivNormal]
    ring
  · -- a = 2
    change HasDerivAt (fun s : ℝ => bklsUnitNormal (vCurve s) (pCurve s) rc 2)
      (bklsDirDerivNormal (vCurve s0) dv (pCurve s0) dP rc 2) s0
    have hEq :
        (fun s => bklsUnitNormal (vCurve s) (pCurve s) rc 2) =ᶠ[nhds s0]
          (fun s => vCurve s 1 * (1 / Real.sqrt (rc - ∑ k : Fin 3, (vCurve s k) ^ 2))) := by
      filter_upwards [hBoth] with s hs
      have h1 := (bklsUnitNormal_explicit_and_orthonormal (vCurve s) (pCurve s) 0 rc hrc hs.1 hs.2).2.1 1
      simpa [div_eq_mul_inv] using h1
    have hProd := ((hv 1).mul hInvSqrtD).congr_of_eventuallyEq hEq
    convert hProd using 1
    simp [bklsDirDerivNormal]
    ring
  · -- a = 3
    change HasDerivAt (fun s : ℝ => bklsUnitNormal (vCurve s) (pCurve s) rc 3)
      (bklsDirDerivNormal (vCurve s0) dv (pCurve s0) dP rc 3) s0
    have hEq :
        (fun s => bklsUnitNormal (vCurve s) (pCurve s) rc 3) =ᶠ[nhds s0]
          (fun s => vCurve s 2 * (1 / Real.sqrt (rc - ∑ k : Fin 3, (vCurve s k) ^ 2))) := by
      filter_upwards [hBoth] with s hs
      have h1 := (bklsUnitNormal_explicit_and_orthonormal (vCurve s) (pCurve s) 0 rc hrc hs.1 hs.2).2.1 2
      simpa [div_eq_mul_inv] using h1
    have hProd := ((hv 2).mul hInvSqrtD).congr_of_eventuallyEq hEq
    convert hProd using 1
    simp [bklsDirDerivNormal]
    ring
  · -- a = 4
    change HasDerivAt (fun s : ℝ => bklsUnitNormal (vCurve s) (pCurve s) rc 4)
      (bklsDirDerivNormal (vCurve s0) dv (pCurve s0) dP rc 4) s0
    have hEq :
        (fun s => bklsUnitNormal (vCurve s) (pCurve s) rc 4) =ᶠ[nhds s0]
          (fun s =>
            rc * ((1 + ((∑ k : Fin 3, (vCurve s k) ^ 2) + 2 * pCurve s) / (2 * rc))⁻¹ *
              (1 / Real.sqrt (rc - ∑ k : Fin 3, (vCurve s k) ^ 2)))) := by
      filter_upwards [hBoth] with s hs
      have h4 := (bklsUnitNormal_explicit_and_orthonormal (vCurve s) (pCurve s) 0 rc hrc hs.1 hs.2).2.2.1
      rw [h4]
      have hsPos : 0 < Real.sqrt (rc - ∑ k : Fin 3, (vCurve s k) ^ 2) :=
        Real.sqrt_pos.mpr (sub_pos.mpr hs.1)
      field_simp [hs.2.ne', hsPos.ne']
    have hInvA := hAD.inv hA.ne'
    have hProd := ((hInvA.mul hInvSqrtD).const_mul rc).congr_of_eventuallyEq hEq
    convert hProd using 1
    have hDir4 :
        bklsDirDerivNormal (vCurve s0) dv (pCurve s0) dP rc 4 =
          -((∑ k : Fin 3, vCurve s0 k * dv k) + dP) /
              ((1 + ((∑ k : Fin 3, (vCurve s0 k) ^ 2) + 2 * pCurve s0) / (2 * rc)) ^ 2 *
                Real.sqrt (rc - ∑ k : Fin 3, (vCurve s0 k) ^ 2)) +
            rc * (∑ k : Fin 3, vCurve s0 k * dv k) /
              ((1 + ((∑ k : Fin 3, (vCurve s0 k) ^ 2) + 2 * pCurve s0) / (2 * rc)) *
                (rc - ∑ k : Fin 3, (vCurve s0 k) ^ 2) *
                Real.sqrt (rc - ∑ k : Fin 3, (vCurve s0 k) ^ 2)) := rfl
    rw [hDir4]
    simp only [Pi.inv_apply]
    set A0 : ℝ := 1 + ((∑ k : Fin 3, (vCurve s0 k) ^ 2) + 2 * pCurve s0) / (2 * rc)
    set D0 : ℝ := rc - ∑ k : Fin 3, (vCurve s0 k) ^ 2
    set s0D : ℝ := Real.sqrt D0
    have hA0Pos : 0 < A0 := hA
    have hD0Pos : 0 < D0 := hDPos
    have hs0DPos : 0 < s0D := hsDPos
    clear_value A0 D0 s0D
    field_simp [hrc.ne', hA0Pos.ne', hD0Pos.ne', hs0DPos.ne']

private theorem bklsExactK_explicit (v : Fin 3 → ℝ) (P : ℝ) (lapV dtV : Fin 3 → ℝ)
    (dV : Fin 3 → Fin 3 → ℝ) (dtP : ℝ) (dP : Fin 3 → ℝ) (rc : ℝ) (hrc : 0 < rc)
    (hSub : (∑ k : Fin 3, (v k) ^ 2) < rc)
    (hA : 0 < 1 + ((∑ k : Fin 3, (v k) ^ 2) + 2 * P) / (2 * rc)) :
    let vSq := ∑ k : Fin 3, (v k) ^ 2
    let phi := vSq + 2 * P
    let aFac := 1 + phi / (2 * rc)
    let sD := Real.sqrt (rc - vSq)
    let vDotDtV := ∑ k : Fin 3, v k * dtV k
    let vDotDV := fun i : Fin 3 => ∑ k : Fin 3, v k * dV i k
    bklsExactK v P lapV dtV dV dtP dP rc 0 0 =
      -(rc + phi + 2 * (vDotDtV + dtP)) / (2 * aFac * sD) ∧
    (∀ i : Fin 3,
      bklsExactK v P lapV dtV dV dtP dP rc i.succ 0 =
        (1 / 2 : ℝ) *
          (v i * (1 + phi / rc) / (aFac * sD) - (vDotDV i + dP i) / (aFac * sD) +
            dtV i / sD + v i * (vDotDtV + dtP) / (rc * aFac * sD)) ∧
      bklsExactK v P lapV dtV dV dtP dP rc 0 i.succ =
        bklsExactK v P lapV dtV dV dtP dP rc i.succ 0) ∧
    (∀ i j : Fin 3,
      bklsExactK v P lapV dtV dV dtP dP rc i.succ j.succ =
        (1 / 2 : ℝ) *
          (-(v i * v j) / (rc * aFac * sD) + (dV i j + dV j i) / sD +
            (v j * (vDotDV i + dP i) + v i * (vDotDV j + dP j)) / (rc * aFac * sD))) := by
  intro vSq phi aFac sD vDotDtV vDotDV
  have hAPos : 0 < aFac := hA
  have hDPos : 0 < rc - vSq := sub_pos.mpr hSub
  have hsDPos : 0 < sD := Real.sqrt_pos.mpr hDPos
  have hN4 : bklsUnitNormal v P rc 4 = rc / (aFac * sD) :=
    (bklsUnitNormal_explicit_and_orthonormal v P lapV rc hrc hSub hA).2.2.1
  let gMat : Matrix (Fin 5) (Fin 5) ℝ :=
    !![ -rc, 0, 0, 0, aFac;
        0, 1, 0, 0, -(v 0 / rc) * aFac;
        0, 0, 1, 0, -(v 1 / rc) * aFac;
        0, 0, 0, 1, -(v 2 / rc) * aFac;
        aFac, -(v 0 / rc) * aFac, -(v 1 / rc) * aFac, -(v 2 / rc) * aFac, 0 ]
  have hgEq : bkls5DMetric v P lapV rc rc = gMat := by
    ext a b
    fin_cases a <;> fin_cases b <;>
      simp [gMat, bkls5DMetric, kronecker3, div_self hrc.ne', aFac, phi, vSq]
  have hDirEq : ∀ (dv : Fin 3 → ℝ) (dp : ℝ),
      bklsDirDerivNormal v dv P dp rc =
        ![ (∑ k : Fin 3, v k * dv k) / ((rc - vSq) * sD),
           dv 0 / sD + v 0 * (∑ k : Fin 3, v k * dv k) / ((rc - vSq) * sD),
           dv 1 / sD + v 1 * (∑ k : Fin 3, v k * dv k) / ((rc - vSq) * sD),
           dv 2 / sD + v 2 * (∑ k : Fin 3, v k * dv k) / ((rc - vSq) * sD),
           -((∑ k : Fin 3, v k * dv k) + dp) / (aFac ^ 2 * sD) +
             rc * (∑ k : Fin 3, v k * dv k) / (aFac * (rc - vSq) * sD) ] := by
    intro dv dp
    ext a
    fin_cases a <;> simp [bklsDirDerivNormal, aFac, phi, vSq, sD]
  have hContract0 : ∀ (dv : Fin 3 → ℝ) (dp : ℝ),
      (∑ a : Fin 5, bkls5DMetric v P lapV rc rc a 0 * bklsDirDerivNormal v dv P dp rc a) =
        -((∑ k : Fin 3, v k * dv k) + dp) / (aFac * sD) := by
    intro dv dp
    rw [hgEq, hDirEq dv dp]
    simp [Fin.sum_univ_five, gMat]
    set A0 : ℝ := aFac
    set D0 : ℝ := rc - vSq
    set s0 : ℝ := sD
    have hA0 : 0 < A0 := hAPos
    have hD0 : 0 < D0 := hDPos
    have hs0 : 0 < s0 := hsDPos
    clear_value A0 D0 s0
    field_simp [hrc.ne', hA0.ne', hD0.ne', hs0.ne']
    ring
  have hContract0R : ∀ (dv : Fin 3 → ℝ) (dp : ℝ),
      (∑ a : Fin 5, bkls5DMetric v P lapV rc rc 0 a * bklsDirDerivNormal v dv P dp rc a) =
        -((∑ k : Fin 3, v k * dv k) + dp) / (aFac * sD) := by
    intro dv dp
    rw [hgEq, hDirEq dv dp]
    simp [Fin.sum_univ_five, gMat]
    set A0 : ℝ := aFac
    set D0 : ℝ := rc - vSq
    set s0 : ℝ := sD
    have hA0 : 0 < A0 := hAPos
    have hD0 : 0 < D0 := hDPos
    have hs0 : 0 < s0 := hsDPos
    clear_value A0 D0 s0
    field_simp [hrc.ne', hA0.ne', hD0.ne', hs0.ne']
    ring
  have hContractI : ∀ (j : Fin 3) (dv : Fin 3 → ℝ) (dp : ℝ),
      (∑ a : Fin 5,
        bkls5DMetric v P lapV rc rc a j.succ.castSucc * bklsDirDerivNormal v dv P dp rc a) =
        dv j / sD + v j * ((∑ k : Fin 3, v k * dv k) + dp) / (rc * aFac * sD) := by
    intro j dv dp
    rw [hgEq, hDirEq dv dp]
    fin_cases j <;>
      · simp [Fin.sum_univ_five, gMat]
        set A0 : ℝ := aFac
        set D0 : ℝ := rc - vSq
        set s0 : ℝ := sD
        have hA0 : 0 < A0 := hAPos
        have hD0 : 0 < D0 := hDPos
        have hs0 : 0 < s0 := hsDPos
        clear_value A0 D0 s0
        field_simp [hrc.ne', hA0.ne', hD0.ne', hs0.ne']
        ring
  have hContractIR : ∀ (j : Fin 3) (dv : Fin 3 → ℝ) (dp : ℝ),
      (∑ a : Fin 5,
        bkls5DMetric v P lapV rc rc j.succ.castSucc a * bklsDirDerivNormal v dv P dp rc a) =
        dv j / sD + v j * ((∑ k : Fin 3, v k * dv k) + dp) / (rc * aFac * sD) := by
    intro j dv dp
    rw [hgEq, hDirEq dv dp]
    fin_cases j <;>
      · simp [Fin.sum_univ_five, gMat]
        set A0 : ℝ := aFac
        set D0 : ℝ := rc - vSq
        set s0 : ℝ := sD
        have hA0 : 0 < A0 := hAPos
        have hD0 : 0 < D0 := hDPos
        have hs0 : 0 < s0 := hsDPos
        clear_value A0 D0 s0
        field_simp [hrc.ne', hA0.ne', hD0.ne', hs0.ne']
        ring
  have hK00 :
      bklsExactK v P lapV dtV dV dtP dP rc 0 0 =
        -(rc + phi + 2 * (vDotDtV + dtP)) / (2 * aFac * sD) := by
    unfold bklsExactK
    rw [Finset.sum_add_distrib, hN4]
    have hL := hContract0 dtV dtP
    have hR := hContract0R dtV dtP
    change (1 / 2 : ℝ) *
      (rc / (aFac * sD) * (-1 - phi / rc) +
        ((∑ a : Fin 5, bkls5DMetric v P lapV rc rc a 0 * bklsDirDerivNormal v dtV P dtP rc a) +
         (∑ a : Fin 5, bkls5DMetric v P lapV rc rc 0 a * bklsDirDerivNormal v dtV P dtP rc a))) = _
    rw [hL, hR]
    field_simp [hrc.ne', hAPos.ne', hsDPos.ne']
    ring
  have hKi0 : ∀ i : Fin 3,
      bklsExactK v P lapV dtV dV dtP dP rc i.succ 0 =
        (1 / 2 : ℝ) *
          (v i * (1 + phi / rc) / (aFac * sD) - (vDotDV i + dP i) / (aFac * sD) +
            dtV i / sD + v i * (vDotDtV + dtP) / (rc * aFac * sD)) ∧
      bklsExactK v P lapV dtV dV dtP dP rc 0 i.succ =
        bklsExactK v P lapV dtV dV dtP dP rc i.succ 0 := by
    intro i
    have hL := hContract0 (dV i) (dP i)
    have hR := hContractIR i dtV dtP
    have hL' := hContractI i dtV dtP
    have hR' := hContract0R (dV i) (dP i)
    have hTangI : bklsTangentialDerivNormal v P dtV dV dtP dP rc i.succ =
        bklsDirDerivNormal v (dV i) P (dP i) rc := by
      ext a
      fin_cases i <;> rfl
    have hDrI0 : bkls5DDrMetric v P rc i.succ.castSucc 0 = (v i / rc) * (1 + phi / rc) := by
      fin_cases i <;> rfl
    have hDr0I : bkls5DDrMetric v P rc 0 i.succ.castSucc = (v i / rc) * (1 + phi / rc) := by
      fin_cases i <;> rfl
    have h1 :
        bklsExactK v P lapV dtV dV dtP dP rc i.succ 0 =
          (1 / 2 : ℝ) *
            (v i * (1 + phi / rc) / (aFac * sD) - (vDotDV i + dP i) / (aFac * sD) +
              dtV i / sD + v i * (vDotDtV + dtP) / (rc * aFac * sD)) := by
      unfold bklsExactK
      simp only [Finset.sum_add_distrib, Fin.castSucc_zero]
      rw [hN4, hDrI0, hTangI]
      change (1 / 2 : ℝ) *
        (rc / (aFac * sD) * ((v i / rc) * (1 + phi / rc)) +
          ((∑ a : Fin 5, bkls5DMetric v P lapV rc rc a 0 * bklsDirDerivNormal v (dV i) P (dP i) rc a) +
           (∑ a : Fin 5, bkls5DMetric v P lapV rc rc i.succ.castSucc a * bklsDirDerivNormal v dtV P dtP rc a))) = _
      rw [hL, hR]
      field_simp [hrc.ne', hAPos.ne', hsDPos.ne']
      ring
    have h2 :
        bklsExactK v P lapV dtV dV dtP dP rc 0 i.succ =
          bklsExactK v P lapV dtV dV dtP dP rc i.succ 0 := by
      rw [h1]
      unfold bklsExactK
      simp only [Finset.sum_add_distrib, Fin.castSucc_zero]
      rw [hN4, hDr0I, hTangI]
      change (1 / 2 : ℝ) *
        (rc / (aFac * sD) * ((v i / rc) * (1 + phi / rc)) +
          ((∑ a : Fin 5, bkls5DMetric v P lapV rc rc a i.succ.castSucc * bklsDirDerivNormal v dtV P dtP rc a) +
           (∑ a : Fin 5, bkls5DMetric v P lapV rc rc 0 a * bklsDirDerivNormal v (dV i) P (dP i) rc a))) = _
      rw [hL', hR']
      field_simp [hrc.ne', hAPos.ne', hsDPos.ne']
      ring
    exact ⟨h1, h2⟩
  have hKij : ∀ i j : Fin 3,
      bklsExactK v P lapV dtV dV dtP dP rc i.succ j.succ =
        (1 / 2 : ℝ) *
          (-(v i * v j) / (rc * aFac * sD) + (dV i j + dV j i) / sD +
            (v j * (vDotDV i + dP i) + v i * (vDotDV j + dP j)) / (rc * aFac * sD)) := by
    intro i j
    have hTangI : bklsTangentialDerivNormal v P dtV dV dtP dP rc i.succ =
        bklsDirDerivNormal v (dV i) P (dP i) rc := by
      ext a
      fin_cases i <;> rfl
    have hTangJ : bklsTangentialDerivNormal v P dtV dV dtP dP rc j.succ =
        bklsDirDerivNormal v (dV j) P (dP j) rc := by
      ext a
      fin_cases j <;> rfl
    have hDrIJ : bkls5DDrMetric v P rc i.succ.castSucc j.succ.castSucc =
        -(v i * v j) / rc ^ 2 := by
      fin_cases i <;> fin_cases j <;> rfl
    have hL := hContractI j (dV i) (dP i)
    have hR := hContractIR i (dV j) (dP j)
    unfold bklsExactK
    rw [Finset.sum_add_distrib, hN4, hDrIJ, hTangI, hTangJ]
    rw [hL, hR]
    field_simp [hrc.ne', hAPos.ne', hsDPos.ne']
    ring
  exact ⟨hK00, hKi0, hKij⟩

private theorem hasDerivAt_cont_mul_two_id_zero (g : ℝ → ℝ) (c : ℝ)
    (hCont : ContinuousAt g 0) (hg0 : g 0 = c) :
    HasDerivAt (fun t : ℝ => g t * (2 * t)) (2 * c) 0 := by
  rw [hasDerivAt_iff_tendsto_slope_zero]
  have hTend : Filter.Tendsto (fun t : ℝ => 2 * g t) (nhdsWithin 0 {0}ᶜ) (nhds (2 * c)) := by
    have h1 : Filter.Tendsto (fun t : ℝ => 2 * g t) (nhds 0) (nhds (2 * g 0)) :=
      continuousAt_const.mul hCont
    rw [hg0] at h1
    exact h1.mono_left nhdsWithin_le_nhds
  refine hTend.congr' ?_
  filter_upwards [self_mem_nhdsWithin] with t ht
  have hne : t ≠ 0 := Set.mem_compl_singleton_iff.mp ht
  simp only [zero_add, mul_zero, sub_zero, smul_eq_mul]
  field_simp [hne]

private theorem hasDerivAt_even_second_deriv (F F_u F_u' : ℝ → ℝ) (c₂ : ℝ)
    (hEq : F =ᶠ[nhds 0] fun ε : ℝ => F_u (ε ^ 2))
    (hDeriv : ∀ᶠ u in nhds 0, HasDerivAt F_u (F_u' u) u)
    (hCont : ContinuousAt F_u' 0)
    (hVal : F_u' 0 = c₂) :
    HasDerivAt F 0 0 ∧ HasDerivAt (deriv F) (2 * c₂) 0 := by
  have hSq0 : HasDerivAt (fun ε : ℝ => ε ^ 2) 0 0 := by
    simpa using hasDerivAt_pow 2 (0 : ℝ)
  have hF0 : HasDerivAt F 0 0 := by
    have hD0 : HasDerivAt F_u (F_u' ((0 : ℝ) ^ 2)) ((0 : ℝ) ^ 2) := by
      simpa using hDeriv.self_of_nhds
    have hComp := HasDerivAt.comp (h := fun ε : ℝ => ε ^ 2) (h₂ := F_u) 0 hD0 hSq0
    rw [mul_zero] at hComp
    exact hComp.congr_of_eventuallyEq hEq
  have hSqCont : ContinuousAt (fun ε : ℝ => ε ^ 2) 0 := (continuous_pow 2).continuousAt
  have hDerivAtSq : ∀ᶠ ε in nhds 0, HasDerivAt F_u (F_u' (ε ^ 2)) (ε ^ 2) := by
    have h0 : (0 : ℝ) ^ 2 = 0 := by norm_num
    rw [← h0] at hDeriv
    exact hSqCont.eventually hDeriv
  have hDerivEq : deriv F =ᶠ[nhds 0] fun ε : ℝ => F_u' (ε ^ 2) * (2 * ε) := by
    filter_upwards [hEq.eventually_nhds, hDerivAtSq] with ε hEqε hDε
    have hSqε : HasDerivAt (fun x : ℝ => x ^ 2) (2 * ε) ε := by
      simpa [Nat.cast_ofNat] using hasDerivAt_pow 2 ε
    exact ((HasDerivAt.comp (h := fun x : ℝ => x ^ 2) (h₂ := F_u) ε hDε hSqε).congr_of_eventuallyEq hEqε).deriv
  have hContComp : ContinuousAt (fun ε : ℝ => F_u' (ε ^ 2)) 0 := by
    have h0 : (0 : ℝ) ^ 2 = 0 := by norm_num
    have hC : ContinuousAt F_u' ((0 : ℝ) ^ 2) := by simpa [h0] using hCont
    exact ContinuousAt.comp (f := fun ε : ℝ => ε ^ 2) (g := F_u') hC hSqCont
  have hValComp : F_u' ((0 : ℝ) ^ 2) = c₂ := by simpa using hVal
  have hSecond : HasDerivAt (deriv F) (2 * c₂) 0 :=
    (hasDerivAt_cont_mul_two_id_zero (fun ε => F_u' (ε ^ 2)) c₂ hContComp hValComp).congr_of_eventuallyEq
      hDerivEq
  exact ⟨hF0, hSecond⟩

private theorem bkls_hydro_from_exact_scaling (rc : ℝ) (hrc : 0 < rc)
    (J : BklsFluidJet) (P dtP : ℝ) (lapV : Fin 3 → ℝ) :
    -- O(1) values at epsilon = 0
    bklsScaledK rc J P dtP lapV 0 0 0 = -(1 / 2 : ℝ) * Real.sqrt rc ∧
    (∀ i : Fin 3, bklsScaledK rc J P dtP lapV 0 i.succ 0 = 0) ∧
    (∀ i j : Fin 3, bklsScaledK rc J P dtP lapV 0 i.succ j.succ = 0) ∧
    bklsScaledTby rc J P dtP lapV 0 0 0 = 0 ∧
    (∀ i : Fin 3, bklsScaledTby rc J P dtP lapV 0 i.succ 0 = 0) ∧
    (∀ i j : Fin 3, bklsScaledTby rc J P dtP lapV 0 i.succ j.succ =
      (1 / Real.sqrt rc) * kronecker3 i j) ∧
    -- O(epsilon) leading derivatives at epsilon = 0 (momentum components)
    (∀ i : Fin 3,
      HasDerivAt (fun ε : ℝ => bklsScaledK rc J P dtP lapV ε i.succ 0)
        (J.v i / (2 * Real.sqrt rc)) 0 ∧
      HasDerivAt (fun ε : ℝ => bklsScaledTby rc J P dtP lapV ε i.succ 0)
        (-(J.v i) / Real.sqrt rc) 0) ∧
    -- O(epsilon^2) leading Taylor coefficients (f'(0) = 0, f''(0)/2 = hydro coefficient)
    (HasDerivAt (fun ε : ℝ => bklsScaledK rc J P dtP lapV ε 0 0) 0 0 ∧
     HasDerivAt (deriv (fun ε : ℝ => bklsScaledK rc J P dtP lapV ε 0 0))
       (2 * (-((∑ k : Fin 3, (J.v k) ^ 2) + P) / (2 * Real.sqrt rc))) 0) ∧
    (∀ i j : Fin 3,
      HasDerivAt (fun ε : ℝ => bklsScaledK rc J P dtP lapV ε i.succ j.succ) 0 0 ∧
      HasDerivAt (deriv (fun ε : ℝ => bklsScaledK rc J P dtP lapV ε i.succ j.succ))
        (2 * ((J.dV i j + J.dV j i - J.v i * J.v j / rc) / (2 * Real.sqrt rc))) 0) ∧
    (HasDerivAt (fun ε : ℝ => bklsScaledTby rc J P dtP lapV ε 0 0) 0 0 ∧
     HasDerivAt (deriv (fun ε : ℝ => bklsScaledTby rc J P dtP lapV ε 0 0))
       (2 * ((∑ k : Fin 3, (J.v k) ^ 2) / Real.sqrt rc - 2 * Real.sqrt rc * fluidDiv J)) 0) ∧
    (∀ i j : Fin 3,
      HasDerivAt (fun ε : ℝ => bklsScaledTby rc J P dtP lapV ε i.succ j.succ) 0 0 ∧
      HasDerivAt (deriv (fun ε : ℝ => bklsScaledTby rc J P dtP lapV ε i.succ j.succ))
        (2 * ((P / (rc * Real.sqrt rc) + (2 / Real.sqrt rc) * fluidDiv J) * kronecker3 i j +
          (J.v i * J.v j) / (rc * Real.sqrt rc) -
          (1 / Real.sqrt rc) * (J.dV i j + J.dV j i))) 0) := by
  let vSq : ℝ := ∑ k : Fin 3, (J.v k) ^ 2
  let phi : ℝ := vSq + 2 * P
  let vDotDtV : ℝ := ∑ k : Fin 3, J.v k * J.dtV k
  let vDotDV : Fin 3 → ℝ := fun i => ∑ k : Fin 3, J.v k * J.dV i k
  let aFn : ℝ → ℝ := fun u => 1 + u * phi / (2 * rc)
  let dFn : ℝ → ℝ := fun u => rc - u * vSq
  let sFn : ℝ → ℝ := fun u => Real.sqrt (dFn u)
  let gFn : ℝ → ℝ := fun u => aFn u * sFn u
  let invSFn : ℝ → ℝ := fun u => (sFn u)⁻¹
  let invGFn : ℝ → ℝ := fun u => (gFn u)⁻¹
  let invSFn' : ℝ → ℝ := fun u => vSq / (2 * dFn u * sFn u)
  let gFn' : ℝ → ℝ := fun u => (phi / (2 * rc)) * sFn u - aFn u * vSq / (2 * sFn u)
  let invGFn' : ℝ → ℝ := fun u => -gFn' u / (gFn u) ^ 2
  have hsRcPos : 0 < Real.sqrt rc := Real.sqrt_pos.mpr hrc
  have hsRcSq : Real.sqrt rc ^ 2 = rc := Real.sq_sqrt hrc.le
  have hOpenU : ∀ᶠ u in nhds (0 : ℝ), 0 < dFn u ∧ 0 < aFn u := by
    have hDCont : Continuous dFn := by fun_prop
    have hACont : Continuous aFn := by fun_prop
    have hD0 : 0 < dFn 0 := by simp [dFn, hrc]
    have hA0 : 0 < aFn 0 := by simp [aFn]
    exact Filter.inter_mem (hDCont.continuousAt.preimage_mem_nhds (Ioi_mem_nhds hD0))
      (hACont.continuousAt.preimage_mem_nhds (Ioi_mem_nhds hA0))
  have hInvSDeriv : ∀ᶠ u in nhds (0 : ℝ), HasDerivAt invSFn (invSFn' u) u := by
    filter_upwards [hOpenU] with u hu
    have hsPos : 0 < sFn u := Real.sqrt_pos.mpr hu.1
    have hDD : HasDerivAt dFn (-vSq) u := by
      have h : HasDerivAt dFn (0 - 1 * vSq) u :=
        (hasDerivAt_const u rc).sub ((hasDerivAt_id u).mul_const vSq)
      have hEq : (0 : ℝ) - 1 * vSq = -vSq := by ring
      rwa [hEq] at h
    have hSD : HasDerivAt sFn (-vSq / (2 * sFn u)) u := by
      have hC := hDD.sqrt hu.1.ne'
      convert hC using 1
    have hInv := hSD.inv hsPos.ne'
    have hSq : (sFn u) ^ 2 = dFn u := Real.sq_sqrt hu.1.le
    convert hInv using 1
    simp only [invSFn']
    field_simp [hsPos.ne', hu.1.ne']
    rw [hSq]
  have hInvGDeriv : ∀ᶠ u in nhds (0 : ℝ), HasDerivAt invGFn (invGFn' u) u := by
    filter_upwards [hOpenU] with u hu
    have hsPos : 0 < sFn u := Real.sqrt_pos.mpr hu.1
    have hgPos : 0 < gFn u := mul_pos hu.2 hsPos
    have hAD : HasDerivAt aFn (phi / (2 * rc)) u := by
      have h : HasDerivAt aFn (0 + 1 * phi / (2 * rc)) u :=
        (hasDerivAt_const u (1 : ℝ)).add (((hasDerivAt_id u).mul_const phi).div_const (2 * rc))
      have hEq : (0 : ℝ) + 1 * phi / (2 * rc) = phi / (2 * rc) := by ring
      rwa [hEq] at h
    have hDD : HasDerivAt dFn (-vSq) u := by
      have h : HasDerivAt dFn (0 - 1 * vSq) u :=
        (hasDerivAt_const u rc).sub ((hasDerivAt_id u).mul_const vSq)
      have hEq : (0 : ℝ) - 1 * vSq = -vSq := by ring
      rwa [hEq] at h
    have hSD : HasDerivAt sFn (-vSq / (2 * sFn u)) u := by
      have hC := hDD.sqrt hu.1.ne'
      convert hC using 1
    have hGD : HasDerivAt gFn (gFn' u) u := by
      have hM := hAD.mul hSD
      convert hM using 1
      simp only [gFn']
      ring
    have hInv := hGD.inv hgPos.ne'
    convert hInv using 1
  have hInvSCont : ContinuousAt invSFn' 0 := by
    have hD0 : dFn 0 ≠ 0 := by simp [dFn, hrc.ne']
    have hS0 : sFn 0 ≠ 0 := by simp [sFn, dFn, hsRcPos.ne']
    have hContD : ContinuousAt dFn 0 := (by fun_prop : Continuous dFn).continuousAt
    have hContS : ContinuousAt sFn 0 := (Real.continuous_sqrt.comp (by fun_prop : Continuous dFn)).continuousAt
    exact continuousAt_const.div ((continuousAt_const.mul hContD).mul hContS)
      (mul_ne_zero (mul_ne_zero (by norm_num) hD0) hS0)
  have hInvGCont : ContinuousAt invGFn' 0 := by
    have hS0 : sFn 0 ≠ 0 := by simp [sFn, dFn, hsRcPos.ne']
    have hG0 : gFn 0 ≠ 0 := by simp [gFn, aFn, sFn, dFn, hsRcPos.ne']
    have hContA : ContinuousAt aFn 0 := (by fun_prop : Continuous aFn).continuousAt
    have hContS : ContinuousAt sFn 0 := (Real.continuous_sqrt.comp (by fun_prop : Continuous dFn)).continuousAt
    have hContG : ContinuousAt gFn 0 := hContA.mul hContS
    have hContG' : ContinuousAt gFn' 0 :=
      (continuousAt_const.mul hContS).sub
        ((hContA.mul continuousAt_const).div (continuousAt_const.mul hContS)
          (mul_ne_zero (by norm_num) hS0))
    exact hContG'.neg.div (hContG.pow 2) (pow_ne_zero 2 hG0)
  have hInvS0 : invSFn 0 = 1 / Real.sqrt rc := by simp [invSFn, sFn, dFn]
  have hInvG0 : invGFn 0 = 1 / Real.sqrt rc := by simp [invGFn, gFn, aFn, sFn, dFn]
  have hInvG'0 : invGFn' 0 = -P / (rc * Real.sqrt rc) := by
    simp only [invGFn', gFn', gFn, aFn, sFn, dFn, zero_mul, zero_div, add_zero, sub_zero, one_mul]
    have hPhi : phi = vSq + 2 * P := rfl
    rw [hPhi]
    field_simp [hrc.ne', hsRcPos.ne']
    rw [hsRcSq]
    ring
  -- Even u-parameterized formulas for K_{00}, K_{ij}, KTrace, T_{00}, T_{ij}
  let k00U : ℝ → ℝ := fun u => -(rc + u * phi + 2 * u ^ 2 * (vDotDtV + dtP)) * invGFn u / 2
  let k00U' : ℝ → ℝ := fun u =>
    (-(phi + 4 * u * (vDotDtV + dtP)) * invGFn u -
      (rc + u * phi + 2 * u ^ 2 * (vDotDtV + dtP)) * invGFn' u) / 2
  let kijU : Fin 3 → Fin 3 → ℝ → ℝ := fun i j u =>
    (1 / 2 : ℝ) *
      ((-u * (J.v i * J.v j) / rc +
        u ^ 2 * (J.v j * (vDotDV i + J.dP i) + J.v i * (vDotDV j + J.dP j)) / rc) * invGFn u +
        u * (J.dV i j + J.dV j i) * invSFn u)
  let kijU' : Fin 3 → Fin 3 → ℝ → ℝ := fun i j u =>
    (1 / 2 : ℝ) *
      ((-(J.v i * J.v j) / rc +
          2 * u * (J.v j * (vDotDV i + J.dP i) + J.v i * (vDotDV j + J.dP j)) / rc) * invGFn u +
       (-u * (J.v i * J.v j) / rc +
          u ^ 2 * (J.v j * (vDotDV i + J.dP i) + J.v i * (vDotDV j + J.dP j)) / rc) * invGFn' u +
       (J.dV i j + J.dV j i) * invSFn u +
       u * (J.dV i j + J.dV j i) * invSFn' u)
  have hK00UDeriv : ∀ᶠ u in nhds (0 : ℝ), HasDerivAt k00U (k00U' u) u := by
    filter_upwards [hInvGDeriv] with u hIG
    have hP : HasDerivAt (fun x => -(rc + x * phi + 2 * x ^ 2 * (vDotDtV + dtP)))
        (-(phi + 4 * u * (vDotDtV + dtP))) u := by
      have h1 : HasDerivAt (fun x => -(rc + x * phi + 2 * x ^ 2 * (vDotDtV + dtP)))
          (-(0 + 1 * phi + 2 * ((2 : ℕ) * u ^ (2 - 1) * 1) * (vDotDtV + dtP))) u :=
        (((hasDerivAt_const u rc).add ((hasDerivAt_id u).mul_const phi)).add
          ((((hasDerivAt_id u).pow 2).const_mul 2).mul_const (vDotDtV + dtP))).neg
      have hEq :
          -(0 + 1 * phi + 2 * ((2 : ℕ) * u ^ (2 - 1) * 1) * (vDotDtV + dtP)) =
            -(phi + 4 * u * (vDotDtV + dtP)) := by
        simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]
        ring
      rwa [hEq] at h1
    have hM := (hP.mul hIG).div_const 2
    convert hM using 1
    simp only [k00U']
    ring
  have hK00U'Cont : ContinuousAt k00U' 0 := by
    have hContIG : ContinuousAt invGFn 0 := hInvGDeriv.self_of_nhds.continuousAt
    have h1 : ContinuousAt (fun u => -(phi + 4 * u * (vDotDtV + dtP))) 0 := by fun_prop
    have h2 : ContinuousAt (fun u => rc + u * phi + 2 * u ^ 2 * (vDotDtV + dtP)) 0 := by fun_prop
    exact ((h1.mul hContIG).sub (h2.mul hInvGCont)).div_const 2
  have hK00U'0 : k00U' 0 = -(vSq + P) / (2 * Real.sqrt rc) := by
    simp only [k00U', zero_mul, mul_zero, add_zero, hInvG0, hInvG'0]
    have hPhi : phi = vSq + 2 * P := rfl
    rw [hPhi]
    field_simp [hrc.ne', hsRcPos.ne']
    ring
  have hKijUDeriv : ∀ i j : Fin 3, ∀ᶠ u in nhds (0 : ℝ), HasDerivAt (kijU i j) (kijU' i j u) u := by
    intro i j
    filter_upwards [hInvGDeriv, hInvSDeriv] with u hIG hIS
    have hPoly : HasDerivAt
        (fun x => -x * (J.v i * J.v j) / rc +
          x ^ 2 * (J.v j * (vDotDV i + J.dP i) + J.v i * (vDotDV j + J.dP j)) / rc)
        (-(J.v i * J.v j) / rc +
          2 * u * (J.v j * (vDotDV i + J.dP i) + J.v i * (vDotDV j + J.dP j)) / rc) u := by
      have h1 : HasDerivAt
          (fun x => -x * (J.v i * J.v j) / rc +
            x ^ 2 * (J.v j * (vDotDV i + J.dP i) + J.v i * (vDotDV j + J.dP j)) / rc)
          (-1 * (J.v i * J.v j) / rc +
            ((2 : ℕ) * u ^ (2 - 1) * 1) *
              (J.v j * (vDotDV i + J.dP i) + J.v i * (vDotDV j + J.dP j)) / rc) u :=
        (((hasDerivAt_id u).neg.mul_const (J.v i * J.v j)).div_const rc).add
          ((((hasDerivAt_id u).pow 2).mul_const
            (J.v j * (vDotDV i + J.dP i) + J.v i * (vDotDV j + J.dP j))).div_const rc)
      have hEq :
          -1 * (J.v i * J.v j) / rc +
            ((2 : ℕ) * u ^ (2 - 1) * 1) *
              (J.v j * (vDotDV i + J.dP i) + J.v i * (vDotDV j + J.dP j)) / rc =
          -(J.v i * J.v j) / rc +
            2 * u * (J.v j * (vDotDV i + J.dP i) + J.v i * (vDotDV j + J.dP j)) / rc := by
        simp only [Nat.cast_ofNat, Nat.reduceSub, pow_one]
        ring
      rwa [hEq] at h1
    have hLin : HasDerivAt (fun x => x * (J.dV i j + J.dV j i)) (J.dV i j + J.dV j i) u := by
      have h1 : HasDerivAt (fun x => x * (J.dV i j + J.dV j i)) (1 * (J.dV i j + J.dV j i)) u :=
        (hasDerivAt_id u).mul_const (J.dV i j + J.dV j i)
      rwa [one_mul] at h1
    have hTot := ((hPoly.mul hIG).add (hLin.mul hIS)).const_mul (1 / 2 : ℝ)
    convert hTot using 1
    simp only [kijU']
    ring
  have hKijU'Cont : ∀ i j : Fin 3, ContinuousAt (kijU' i j) 0 := by
    intro i j
    have hContIG : ContinuousAt invGFn 0 := hInvGDeriv.self_of_nhds.continuousAt
    have hContIS : ContinuousAt invSFn 0 := hInvSDeriv.self_of_nhds.continuousAt
    have hP1 : ContinuousAt (fun u => -(J.v i * J.v j) / rc +
        2 * u * (J.v j * (vDotDV i + J.dP i) + J.v i * (vDotDV j + J.dP j)) / rc) 0 := by fun_prop
    have hP2 : ContinuousAt (fun u => -u * (J.v i * J.v j) / rc +
        u ^ 2 * (J.v j * (vDotDV i + J.dP i) + J.v i * (vDotDV j + J.dP j)) / rc) 0 := by fun_prop
    have hP3 : ContinuousAt (fun u => u * (J.dV i j + J.dV j i)) 0 := by fun_prop
    exact continuousAt_const.mul
      ((((hP1.mul hContIG).add (hP2.mul hInvGCont)).add
        (continuousAt_const.mul hContIS)).add (hP3.mul hInvSCont))
  have hKijU'0 : ∀ i j : Fin 3,
      kijU' i j 0 = (J.dV i j + J.dV j i - J.v i * J.v j / rc) / (2 * Real.sqrt rc) := by
    intro i j
    simp only [kijU', neg_zero, zero_mul, zero_div, zero_add, add_zero, hInvG0, hInvS0]
    field_simp [hrc.ne', hsRcPos.ne']
    ring
  -- Neighborhood where scaled (v, P) satisfies vSq < rc and A > 0
  have hOpenEps : ∀ᶠ ε in nhds (0 : ℝ),
      (∑ k : Fin 3, (ε * J.v k) ^ 2) < rc ∧
      0 < 1 + ((∑ k : Fin 3, (ε * J.v k) ^ 2) + 2 * (ε ^ 2 * P)) / (2 * rc) := by
    have hOpenSq : ∀ᶠ ε in nhds (0 : ℝ), 0 < dFn (ε ^ 2) ∧ 0 < aFn (ε ^ 2) := by
      have hSqCont : ContinuousAt (fun ε : ℝ => ε ^ 2) 0 := (continuous_pow 2).continuousAt
      have hAt0 : ∀ᶠ u in nhds ((0 : ℝ) ^ 2), 0 < dFn u ∧ 0 < aFn u := by
        simpa using hOpenU
      exact hSqCont.eventually hAt0
    filter_upwards [hOpenSq] with ε hε
    have hSumEq : (∑ k : Fin 3, (ε * J.v k) ^ 2) = ε ^ 2 * vSq := by
      simp only [vSq, mul_pow, ← Finset.mul_sum]
    rw [hSumEq]
    refine ⟨by linarith [hε.1], ?_⟩
    have hPhiEq : ε ^ 2 * vSq + 2 * (ε ^ 2 * P) = ε ^ 2 * phi := by
      simp only [phi]
      ring
    rw [hPhiEq]
    exact hε.2
  have hK00Eq : (fun ε => bklsScaledK rc J P dtP lapV ε 0 0) =ᶠ[nhds 0] (fun ε => k00U (ε ^ 2)) := by
    filter_upwards [hOpenEps] with ε hε
    have hExp := (bklsExactK_explicit (fun k => ε * J.v k) (ε ^ 2 * P) (fun k => ε ^ 3 * lapV k)
      (fun k => ε ^ 3 * J.dtV k) (fun k l => ε ^ 2 * J.dV k l) (ε ^ 4 * dtP)
      (fun k => ε ^ 3 * J.dP k) rc hrc hε.1 hε.2).1
    change bklsExactK _ _ _ _ _ _ _ rc 0 0 = _
    rw [hExp]
    have hSumEq : (∑ k : Fin 3, (ε * J.v k) ^ 2) = ε ^ 2 * vSq := by
      simp only [vSq, mul_pow, ← Finset.mul_sum]
    have hDotEq : (∑ k : Fin 3, (ε * J.v k) * (ε ^ 3 * J.dtV k)) = (ε ^ 2) ^ 2 * vDotDtV := by
      have h1 : ∀ k : Fin 3, (ε * J.v k) * (ε ^ 3 * J.dtV k) = (ε ^ 2) ^ 2 * (J.v k * J.dtV k) := by
        intro k; ring
      simp only [h1, ← Finset.mul_sum, vDotDtV]
    have hsPos : 0 < Real.sqrt (rc - ε ^ 2 * vSq) := by
      rw [← hSumEq]
      exact Real.sqrt_pos.mpr (sub_pos.mpr hε.1)
    have hAPos : 0 < 1 + ε ^ 2 * phi / (2 * rc) := by
      have h1 := hε.2
      rw [hSumEq] at h1
      have hPhiEq : ε ^ 2 * vSq + 2 * (ε ^ 2 * P) = ε ^ 2 * phi := by simp only [phi]; ring
      rwa [hPhiEq] at h1
    simp only [hSumEq, hDotEq, k00U, invGFn, gFn, aFn, sFn, dFn]
    have hPhiE : ε ^ 2 * vSq + 2 * (ε ^ 2 * P) = ε ^ 2 * phi := by simp only [phi]; ring
    rw [hPhiE]
    field_simp [hrc.ne', hAPos.ne', hsPos.ne']
  have hKijEq : ∀ i j : Fin 3,
      (fun ε => bklsScaledK rc J P dtP lapV ε i.succ j.succ) =ᶠ[nhds 0]
        (fun ε => kijU i j (ε ^ 2)) := by
    intro i j
    filter_upwards [hOpenEps] with ε hε
    have hExp := (bklsExactK_explicit (fun k => ε * J.v k) (ε ^ 2 * P) (fun k => ε ^ 3 * lapV k)
      (fun k => ε ^ 3 * J.dtV k) (fun k l => ε ^ 2 * J.dV k l) (ε ^ 4 * dtP)
      (fun k => ε ^ 3 * J.dP k) rc hrc hε.1 hε.2).2.2 i j
    change bklsExactK _ _ _ _ _ _ _ rc i.succ j.succ = _
    rw [hExp]
    have hSumEq : (∑ k : Fin 3, (ε * J.v k) ^ 2) = ε ^ 2 * vSq := by
      simp only [vSq, mul_pow, ← Finset.mul_sum]
    have hDotI : (∑ k : Fin 3, (ε * J.v k) * (ε ^ 2 * J.dV i k)) = ε ^ 3 * vDotDV i := by
      have h1 : ∀ k : Fin 3, (ε * J.v k) * (ε ^ 2 * J.dV i k) = ε ^ 3 * (J.v k * J.dV i k) := by
        intro k; ring
      simp only [h1, ← Finset.mul_sum, vDotDV]
    have hDotJ : (∑ k : Fin 3, (ε * J.v k) * (ε ^ 2 * J.dV j k)) = ε ^ 3 * vDotDV j := by
      have h1 : ∀ k : Fin 3, (ε * J.v k) * (ε ^ 2 * J.dV j k) = ε ^ 3 * (J.v k * J.dV j k) := by
        intro k; ring
      simp only [h1, ← Finset.mul_sum, vDotDV]
    have hsPos : 0 < Real.sqrt (rc - ε ^ 2 * vSq) := by
      rw [← hSumEq]
      exact Real.sqrt_pos.mpr (sub_pos.mpr hε.1)
    have hAPos : 0 < 1 + ε ^ 2 * phi / (2 * rc) := by
      have h1 := hε.2
      rw [hSumEq] at h1
      have hPhiEq : ε ^ 2 * vSq + 2 * (ε ^ 2 * P) = ε ^ 2 * phi := by simp only [phi]; ring
      rwa [hPhiEq] at h1
    simp only [hSumEq, hDotI, hDotJ, kijU, invGFn, invSFn, gFn, aFn, sFn, dFn]
    have hPhiE : ε ^ 2 * vSq + 2 * (ε ^ 2 * P) = ε ^ 2 * phi := by simp only [phi]; ring
    rw [hPhiE]
    field_simp [hrc.ne', hAPos.ne', hsPos.ne']
    ring
  -- O(1) values at epsilon = 0
  have hK00_0 : bklsScaledK rc J P dtP lapV 0 0 0 = -(1 / 2 : ℝ) * Real.sqrt rc := by
    have h0 : bklsScaledK rc J P dtP lapV 0 0 0 = k00U ((0 : ℝ) ^ 2) := hK00Eq.self_of_nhds
    rw [h0]
    simp only [k00U, zero_pow (by norm_num : 2 ≠ 0), zero_mul, mul_zero, add_zero, hInvG0]
    field_simp [hsRcPos.ne']
    rw [hsRcSq]
  have hKij_0 : ∀ i j : Fin 3, bklsScaledK rc J P dtP lapV 0 i.succ j.succ = 0 := by
    intro i j
    have h0 : bklsScaledK rc J P dtP lapV 0 i.succ j.succ = kijU i j ((0 : ℝ) ^ 2) :=
      (hKijEq i j).self_of_nhds
    rw [h0]
    simp [kijU]
  have hKi0_deriv : ∀ i : Fin 3,
      bklsScaledK rc J P dtP lapV 0 i.succ 0 = 0 ∧
      HasDerivAt (fun ε : ℝ => bklsScaledK rc J P dtP lapV ε i.succ 0)
        (J.v i / (2 * Real.sqrt rc)) 0 := by
    intro i
    let coeff : ℝ → ℝ := fun ε =>
      (1 / 2 : ℝ) *
        (J.v i * (1 + ε ^ 2 * phi / rc) * invGFn (ε ^ 2) -
          ε ^ 2 * (vDotDV i + J.dP i) * invGFn (ε ^ 2) +
          ε ^ 2 * J.dtV i * invSFn (ε ^ 2) +
          ε ^ 4 * J.v i * (vDotDtV + dtP) / rc * invGFn (ε ^ 2))
    have hEqI0 : (fun ε => bklsScaledK rc J P dtP lapV ε i.succ 0) =ᶠ[nhds 0]
        (fun ε => ε * coeff ε) := by
      filter_upwards [hOpenEps] with ε hε
      have hExp := ((bklsExactK_explicit (fun k => ε * J.v k) (ε ^ 2 * P)
        (fun k => ε ^ 3 * lapV k) (fun k => ε ^ 3 * J.dtV k) (fun k l => ε ^ 2 * J.dV k l)
        (ε ^ 4 * dtP) (fun k => ε ^ 3 * J.dP k) rc hrc hε.1 hε.2).2.1 i).1
      change bklsExactK _ _ _ _ _ _ _ rc i.succ 0 = _
      rw [hExp]
      have hSumEq : (∑ k : Fin 3, (ε * J.v k) ^ 2) = ε ^ 2 * vSq := by
        simp only [vSq, mul_pow, ← Finset.mul_sum]
      have hDotI : (∑ k : Fin 3, (ε * J.v k) * (ε ^ 2 * J.dV i k)) = ε ^ 3 * vDotDV i := by
        have h1 : ∀ k : Fin 3, (ε * J.v k) * (ε ^ 2 * J.dV i k) = ε ^ 3 * (J.v k * J.dV i k) := by
          intro k; ring
        simp only [h1, ← Finset.mul_sum, vDotDV]
      have hDotT : (∑ k : Fin 3, (ε * J.v k) * (ε ^ 3 * J.dtV k)) = ε ^ 4 * vDotDtV := by
        have h1 : ∀ k : Fin 3, (ε * J.v k) * (ε ^ 3 * J.dtV k) = ε ^ 4 * (J.v k * J.dtV k) := by
          intro k; ring
        simp only [h1, ← Finset.mul_sum, vDotDtV]
      have hsPos : 0 < Real.sqrt (rc - ε ^ 2 * vSq) := by
        rw [← hSumEq]
        exact Real.sqrt_pos.mpr (sub_pos.mpr hε.1)
      have hAPos : 0 < 1 + ε ^ 2 * phi / (2 * rc) := by
        have h1 := hε.2
        rw [hSumEq] at h1
        have hPhiEq : ε ^ 2 * vSq + 2 * (ε ^ 2 * P) = ε ^ 2 * phi := by simp only [phi]; ring
        rwa [hPhiEq] at h1
      simp only [hSumEq, hDotI, hDotT, coeff, invGFn, invSFn, gFn, aFn, sFn, dFn]
      have hPhiE : ε ^ 2 * vSq + 2 * (ε ^ 2 * P) = ε ^ 2 * phi := by simp only [phi]; ring
      rw [hPhiE]
      field_simp [hrc.ne', hAPos.ne', hsPos.ne']
    have hVal0 : bklsScaledK rc J P dtP lapV 0 i.succ 0 = 0 := by
      have h0 : bklsScaledK rc J P dtP lapV 0 i.succ 0 = (0 : ℝ) * coeff 0 := hEqI0.self_of_nhds
      rw [h0]
      ring
    have hContIGSq : ContinuousAt (fun ε : ℝ => invGFn (ε ^ 2)) 0 :=
      ContinuousAt.comp (f := fun ε : ℝ => ε ^ 2) (g := invGFn)
        (by simpa using hInvGDeriv.self_of_nhds.continuousAt) (continuous_pow 2).continuousAt
    have hContISSq : ContinuousAt (fun ε : ℝ => invSFn (ε ^ 2)) 0 :=
      ContinuousAt.comp (f := fun ε : ℝ => ε ^ 2) (g := invSFn)
        (by simpa using hInvSDeriv.self_of_nhds.continuousAt) (continuous_pow 2).continuousAt
    have hCoeffCont : ContinuousAt coeff 0 := by
      have h1 : ContinuousAt (fun ε : ℝ => J.v i * (1 + ε ^ 2 * phi / rc)) 0 := by fun_prop
      have h2 : ContinuousAt (fun ε : ℝ => ε ^ 2 * (vDotDV i + J.dP i)) 0 := by fun_prop
      have h3 : ContinuousAt (fun ε : ℝ => ε ^ 2 * J.dtV i) 0 := by fun_prop
      have h4 : ContinuousAt (fun ε : ℝ => ε ^ 4 * J.v i * (vDotDtV + dtP) / rc) 0 := by fun_prop
      exact continuousAt_const.mul
        ((((h1.mul hContIGSq).sub (h2.mul hContIGSq)).add (h3.mul hContISSq)).add
          (h4.mul hContIGSq))
    have hCoeff0 : coeff 0 = J.v i / (2 * Real.sqrt rc) := by
      simp only [coeff, zero_pow (by norm_num : 2 ≠ 0), zero_pow (by norm_num : 4 ≠ 0),
        zero_mul, zero_div, add_zero, sub_zero, mul_one, hInvG0]
      ring
    have hLin : HasDerivAt (fun ε : ℝ => ε * coeff ε) (J.v i / (2 * Real.sqrt rc)) 0 := by
      have h2 := hasDerivAt_cont_mul_two_id_zero (fun ε => (1 / 2 : ℝ) * coeff ε)
        ((1 / 2 : ℝ) * (J.v i / (2 * Real.sqrt rc)))
        (continuousAt_const.mul hCoeffCont) (by rw [hCoeff0])
      convert h2 using 1
      · ext ε
        ring
      · ring
    exact ⟨hVal0, hLin.congr_of_eventuallyEq hEqI0⟩
  -- Tby O(1), O(eps), O(eps^2) directly from K
  have hTbyI0_eq : ∀ (i : Fin 3) (ε : ℝ),
      bklsScaledTby rc J P dtP lapV ε i.succ 0 = -2 * bklsScaledK rc J P dtP lapV ε i.succ 0 := by
    intro i ε
    unfold bklsScaledTby bklsExactTby bklsScaledK
    have hGam0 : gamma4Mat rc i.succ 0 = 0 := by
      fin_cases i <;> simp [gamma4Mat, gamma4Diag]
    rw [hGam0]
    ring
  have hTbyI0_0 : ∀ i : Fin 3, bklsScaledTby rc J P dtP lapV 0 i.succ 0 = 0 := by
    intro i
    rw [hTbyI0_eq i 0, (hKi0_deriv i).1]
    ring
  have hTbyI0_deriv : ∀ i : Fin 3,
      HasDerivAt (fun ε : ℝ => bklsScaledTby rc J P dtP lapV ε i.succ 0)
        (-(J.v i) / Real.sqrt rc) 0 := by
    intro i
    have hEq : (fun ε => bklsScaledTby rc J P dtP lapV ε i.succ 0) =
        (fun ε => -2 * bklsScaledK rc J P dtP lapV ε i.succ 0) := by
      ext ε
      exact hTbyI0_eq i ε
    rw [hEq]
    have hD := ((hKi0_deriv i).2).const_mul (-2 : ℝ)
    convert hD using 1
    ring
  -- Even u-parameterization for KTrace, T_{00}, T_{ij}
  let kTrU : ℝ → ℝ := fun u => -(1 / rc) * k00U u + ∑ m : Fin 3, kijU m m u
  let kTrU' : ℝ → ℝ := fun u => -(1 / rc) * k00U' u + ∑ m : Fin 3, kijU' m m u
  let t00U : ℝ → ℝ := fun u => 2 * (kTrU u * (-rc) - k00U u)
  let t00U' : ℝ → ℝ := fun u => 2 * (kTrU' u * (-rc) - k00U' u)
  let tijU : Fin 3 → Fin 3 → ℝ → ℝ := fun i j u => 2 * (kTrU u * kronecker3 i j - kijU i j u)
  let tijU' : Fin 3 → Fin 3 → ℝ → ℝ := fun i j u => 2 * (kTrU' u * kronecker3 i j - kijU' i j u)
  have hKTrUDeriv : ∀ᶠ u in nhds (0 : ℝ), HasDerivAt kTrU (kTrU' u) u := by
    filter_upwards [hK00UDeriv, hKijUDeriv 0 0, hKijUDeriv 1 1, hKijUDeriv 2 2] with u h0 h1 h2 h3
    have hSum : HasDerivAt (fun x => ∑ m : Fin 3, kijU m m x)
        (∑ m : Fin 3, kijU' m m u) u := by
      have h3s := (h1.add h2).add h3
      convert h3s using 1
      · ext x
        simp [Fin.sum_univ_three, add_assoc]
      · simp [Fin.sum_univ_three, add_assoc]
    exact (h0.const_mul (-(1 / rc))).add hSum
  have hKTrU'Cont : ContinuousAt kTrU' 0 := by
    have hSumC : ContinuousAt (fun u => ∑ m : Fin 3, kijU' m m u) 0 := by
      have h3c := ((hKijU'Cont 0 0).add (hKijU'Cont 1 1)).add (hKijU'Cont 2 2)
      convert h3c using 1
      ext u
      simp [Fin.sum_univ_three, add_assoc]
    exact (continuousAt_const.mul hK00U'Cont).add hSumC
  have hKTrU'0 : kTrU' 0 = P / (2 * rc * Real.sqrt rc) + fluidDiv J / Real.sqrt rc := by
    simp only [kTrU', hK00U'0, hKijU'0, Fin.sum_univ_three, fluidDiv, vSq]
    field_simp [hrc.ne', hsRcPos.ne']
    ring
  have hT00Eq : (fun ε => bklsScaledTby rc J P dtP lapV ε 0 0) =ᶠ[nhds 0]
      (fun ε => t00U (ε ^ 2)) := by
    filter_upwards [hK00Eq, hKijEq 0 0, hKijEq 1 1, hKijEq 2 2] with ε h0 h1 h2 h3
    unfold bklsScaledTby bklsExactTby bklsExactKTrace
    change 2 * ((∑ μ : Fin 4, gamma4InvDiag rc μ * bklsScaledK rc J P dtP lapV ε μ μ) *
      gamma4Mat rc 0 0 - bklsScaledK rc J P dtP lapV ε 0 0) = t00U (ε ^ 2)
    simp only [Fin.sum_univ_four, gamma4InvDiag, gamma4Mat, gamma4Diag, Matrix.diagonal_apply_eq,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two, Matrix.cons_val_three,
      Matrix.head_cons, Matrix.tail_cons, one_mul]
    change 2 * ((-(1 / rc) * bklsScaledK rc J P dtP lapV ε 0 0 +
      bklsScaledK rc J P dtP lapV ε (0 : Fin 3).succ (0 : Fin 3).succ +
      bklsScaledK rc J P dtP lapV ε (1 : Fin 3).succ (1 : Fin 3).succ +
      bklsScaledK rc J P dtP lapV ε (2 : Fin 3).succ (2 : Fin 3).succ) * (-rc) -
      bklsScaledK rc J P dtP lapV ε 0 0) = t00U (ε ^ 2)
    rw [h0, h1, h2, h3]
    simp only [t00U, kTrU, Fin.sum_univ_three]
    ring
  have hTijEq : ∀ i j : Fin 3,
      (fun ε => bklsScaledTby rc J P dtP lapV ε i.succ j.succ) =ᶠ[nhds 0]
        (fun ε => tijU i j (ε ^ 2)) := by
    intro i j
    filter_upwards [hK00Eq, hKijEq 0 0, hKijEq 1 1, hKijEq 2 2, hKijEq i j] with ε h0 h1 h2 h3 hij
    unfold bklsScaledTby bklsExactTby bklsExactKTrace
    have hGamIJ : gamma4Mat rc i.succ j.succ = kronecker3 i j := by
      fin_cases i <;> fin_cases j <;> simp [gamma4Mat, gamma4Diag, kronecker3]
    change 2 * ((∑ μ : Fin 4, gamma4InvDiag rc μ * bklsScaledK rc J P dtP lapV ε μ μ) *
      gamma4Mat rc i.succ j.succ - bklsScaledK rc J P dtP lapV ε i.succ j.succ) = tijU i j (ε ^ 2)
    rw [hGamIJ]
    simp only [Fin.sum_univ_four, gamma4InvDiag, Matrix.cons_val_zero, Matrix.cons_val_one,
      Matrix.cons_val_two, Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons, one_mul]
    change 2 * ((-(1 / rc) * bklsScaledK rc J P dtP lapV ε 0 0 +
      bklsScaledK rc J P dtP lapV ε (0 : Fin 3).succ (0 : Fin 3).succ +
      bklsScaledK rc J P dtP lapV ε (1 : Fin 3).succ (1 : Fin 3).succ +
      bklsScaledK rc J P dtP lapV ε (2 : Fin 3).succ (2 : Fin 3).succ) * kronecker3 i j -
      bklsScaledK rc J P dtP lapV ε i.succ j.succ) = tijU i j (ε ^ 2)
    rw [h0, h1, h2, h3, hij]
    simp only [tijU, kTrU, Fin.sum_univ_three]
    ring
  have hT00_0 : bklsScaledTby rc J P dtP lapV 0 0 0 = 0 := by
    have h0 : bklsScaledTby rc J P dtP lapV 0 0 0 = t00U ((0 : ℝ) ^ 2) := hT00Eq.self_of_nhds
    rw [h0]
    simp only [t00U, kTrU, k00U, kijU, zero_pow (by norm_num : 2 ≠ 0), zero_mul, mul_zero,
      neg_zero, zero_div, add_zero, hInvG0]
    field_simp [hrc.ne', hsRcPos.ne']
    ring
  have hTij_0 : ∀ i j : Fin 3,
      bklsScaledTby rc J P dtP lapV 0 i.succ j.succ = (1 / Real.sqrt rc) * kronecker3 i j := by
    intro i j
    have h0 : bklsScaledTby rc J P dtP lapV 0 i.succ j.succ = tijU i j ((0 : ℝ) ^ 2) :=
      (hTijEq i j).self_of_nhds
    rw [h0]
    simp only [tijU, kTrU, k00U, kijU, Fin.sum_univ_three, zero_pow (by norm_num : 2 ≠ 0),
      zero_mul, mul_zero, neg_zero, zero_div, add_zero, hInvG0]
    field_simp [hrc.ne', hsRcPos.ne']
    ring
  have hK00_2 := hasDerivAt_even_second_deriv
    (fun ε => bklsScaledK rc J P dtP lapV ε 0 0) k00U k00U'
    (-((∑ k : Fin 3, (J.v k) ^ 2) + P) / (2 * Real.sqrt rc))
    hK00Eq hK00UDeriv hK00U'Cont hK00U'0
  have hKij_2 : ∀ i j : Fin 3,
      HasDerivAt (fun ε : ℝ => bklsScaledK rc J P dtP lapV ε i.succ j.succ) 0 0 ∧
      HasDerivAt (deriv (fun ε : ℝ => bklsScaledK rc J P dtP lapV ε i.succ j.succ))
        (2 * ((J.dV i j + J.dV j i - J.v i * J.v j / rc) / (2 * Real.sqrt rc))) 0 := fun i j =>
    hasDerivAt_even_second_deriv
      (fun ε => bklsScaledK rc J P dtP lapV ε i.succ j.succ) (kijU i j) (kijU' i j)
      ((J.dV i j + J.dV j i - J.v i * J.v j / rc) / (2 * Real.sqrt rc))
      (hKijEq i j) (hKijUDeriv i j) (hKijU'Cont i j) (hKijU'0 i j)
  have hT00UDeriv : ∀ᶠ u in nhds (0 : ℝ), HasDerivAt t00U (t00U' u) u := by
    filter_upwards [hKTrUDeriv, hK00UDeriv] with u hTr h0
    exact ((hTr.mul_const (-rc)).sub h0).const_mul 2
  have hT00U'Cont : ContinuousAt t00U' 0 :=
    continuousAt_const.mul ((hKTrU'Cont.mul continuousAt_const).sub hK00U'Cont)
  have hT00U'0 : t00U' 0 = (∑ k : Fin 3, (J.v k) ^ 2) / Real.sqrt rc - 2 * Real.sqrt rc * fluidDiv J := by
    simp only [t00U', hKTrU'0, hK00U'0]
    field_simp [hrc.ne', hsRcPos.ne']
    rw [hsRcSq]
    ring
  have hT00_2 := hasDerivAt_even_second_deriv
    (fun ε => bklsScaledTby rc J P dtP lapV ε 0 0) t00U t00U'
    ((∑ k : Fin 3, (J.v k) ^ 2) / Real.sqrt rc - 2 * Real.sqrt rc * fluidDiv J)
    hT00Eq hT00UDeriv hT00U'Cont hT00U'0
  have hTij_2 : ∀ i j : Fin 3,
      HasDerivAt (fun ε : ℝ => bklsScaledTby rc J P dtP lapV ε i.succ j.succ) 0 0 ∧
      HasDerivAt (deriv (fun ε : ℝ => bklsScaledTby rc J P dtP lapV ε i.succ j.succ))
        (2 * ((P / (rc * Real.sqrt rc) + (2 / Real.sqrt rc) * fluidDiv J) * kronecker3 i j +
          (J.v i * J.v j) / (rc * Real.sqrt rc) -
          (1 / Real.sqrt rc) * (J.dV i j + J.dV j i))) 0 := by
    intro i j
    have hUD : ∀ᶠ u in nhds (0 : ℝ), HasDerivAt (tijU i j) (tijU' i j u) u := by
      filter_upwards [hKTrUDeriv, hKijUDeriv i j] with u hTr hij
      exact ((hTr.mul_const (kronecker3 i j)).sub hij).const_mul 2
    have hUC : ContinuousAt (tijU' i j) 0 :=
      continuousAt_const.mul ((hKTrU'Cont.mul continuousAt_const).sub (hKijU'Cont i j))
    have hU0 : tijU' i j 0 =
        (P / (rc * Real.sqrt rc) + (2 / Real.sqrt rc) * fluidDiv J) * kronecker3 i j +
          (J.v i * J.v j) / (rc * Real.sqrt rc) -
          (1 / Real.sqrt rc) * (J.dV i j + J.dV j i) := by
      simp only [tijU', hKTrU'0, hKijU'0]
      field_simp [hrc.ne', hsRcPos.ne']
      ring
    exact hasDerivAt_even_second_deriv
      (fun ε => bklsScaledTby rc J P dtP lapV ε i.succ j.succ) (tijU i j) (tijU' i j)
      ((P / (rc * Real.sqrt rc) + (2 / Real.sqrt rc) * fluidDiv J) * kronecker3 i j +
        (J.v i * J.v j) / (rc * Real.sqrt rc) -
        (1 / Real.sqrt rc) * (J.dV i j + J.dV j i))
      (hTijEq i j) hUD hUC hU0
  exact ⟨hK00_0, fun i => (hKi0_deriv i).1, hKij_0, hT00_0, hTbyI0_0, hTij_0,
    fun i => ⟨(hKi0_deriv i).2, hTbyI0_deriv i⟩, hK00_2, hKij_2, hT00_2, hTij_2⟩

private theorem bklsHydroTby_explicit_and_derivs (rc : ℝ) (hrc : 0 < rc) :
    (∀ (v : Fin 3 → ℝ) (P : ℝ) (dV : Fin 3 → Fin 3 → ℝ),
      bklsHydroKTrace rc v P dV =
        1 / (2 * Real.sqrt rc) + P / (2 * rc * Real.sqrt rc) +
          (∑ k : Fin 3, dV k k) / Real.sqrt rc ∧
      bklsHydroTby rc v P dV 0 0 =
        (∑ k : Fin 3, (v k) ^ 2) / Real.sqrt rc - 2 * Real.sqrt rc * (∑ k : Fin 3, dV k k) ∧
      (∀ i : Fin 3, bklsHydroTby rc v P dV i.succ 0 = -(v i) / Real.sqrt rc) ∧
      (∀ i j : Fin 3, bklsHydroTby rc v P dV i.succ j.succ =
        (1 / Real.sqrt rc + P / (rc * Real.sqrt rc) +
          (2 / Real.sqrt rc) * (∑ k : Fin 3, dV k k)) * kronecker3 i j +
          (v i * v j) / (rc * Real.sqrt rc) -
          (1 / Real.sqrt rc) * (dV i j + dV j i))) ∧
    (∀ (J : BklsFluidJet) (t0 : ℝ) (vT : ℝ → Fin 3 → ℝ) (pT : ℝ → ℝ)
      (dVT : ℝ → Fin 3 → Fin 3 → ℝ),
      (∀ k : Fin 3, HasDerivAt (fun s => vT s k) (J.dtV k) t0) →
      ∀ i : Fin 3,
        HasDerivAt (fun s => bklsHydroTby rc (vT s) (pT s) (dVT s) i.succ 0)
          (bklsDTbyTime rc J i) t0) ∧
    (∀ (J : BklsFluidJet) (j : Fin 3) (x0 : ℝ) (vX : ℝ → Fin 3 → ℝ) (pX : ℝ → ℝ)
      (dVX : ℝ → Fin 3 → Fin 3 → ℝ),
      (∀ k : Fin 3, vX x0 k = J.v k) →
      (∀ k : Fin 3, HasDerivAt (fun s => vX s k) (J.dV j k) x0) →
      HasDerivAt pX (J.dP j) x0 →
      (∀ k l : Fin 3, HasDerivAt (fun s => dVX s k l) (J.ddV j k l) x0) →
      ∀ i : Fin 3,
        HasDerivAt (fun s => bklsHydroTby rc (vX s) (pX s) (dVX s) i.succ j.succ)
          (bklsDTbySpace rc J j i) x0) := by
  have hsRcPos : 0 < Real.sqrt rc := Real.sqrt_pos.mpr hrc
  have hsRcSq : Real.sqrt rc ^ 2 = rc := Real.sq_sqrt hrc.le
  have hExp : ∀ (v : Fin 3 → ℝ) (P : ℝ) (dV : Fin 3 → Fin 3 → ℝ),
      bklsHydroKTrace rc v P dV =
        1 / (2 * Real.sqrt rc) + P / (2 * rc * Real.sqrt rc) +
          (∑ k : Fin 3, dV k k) / Real.sqrt rc ∧
      bklsHydroTby rc v P dV 0 0 =
        (∑ k : Fin 3, (v k) ^ 2) / Real.sqrt rc - 2 * Real.sqrt rc * (∑ k : Fin 3, dV k k) ∧
      (∀ i : Fin 3, bklsHydroTby rc v P dV i.succ 0 = -(v i) / Real.sqrt rc) ∧
      (∀ i j : Fin 3, bklsHydroTby rc v P dV i.succ j.succ =
        (1 / Real.sqrt rc + P / (rc * Real.sqrt rc) +
          (2 / Real.sqrt rc) * (∑ k : Fin 3, dV k k)) * kronecker3 i j +
          (v i * v j) / (rc * Real.sqrt rc) -
          (1 / Real.sqrt rc) * (dV i j + dV j i)) := by
    intro v P dV
    have hTr : bklsHydroKTrace rc v P dV =
        1 / (2 * Real.sqrt rc) + P / (2 * rc * Real.sqrt rc) +
          (∑ k : Fin 3, dV k k) / Real.sqrt rc := by
      unfold bklsHydroKTrace
      simp [Fin.sum_univ_four, Fin.sum_univ_three, gamma4InvDiag, bklsHydroK]
      field_simp [hrc.ne', hsRcPos.ne']
      rw [hsRcSq]
      ring
    have h00 : bklsHydroTby rc v P dV 0 0 =
        (∑ k : Fin 3, (v k) ^ 2) / Real.sqrt rc - 2 * Real.sqrt rc * (∑ k : Fin 3, dV k k) := by
      unfold bklsHydroTby
      rw [hTr]
      simp only [gamma4Mat, gamma4Diag, Matrix.diagonal_apply_eq, Matrix.cons_val_zero, bklsHydroK]
      field_simp [hrc.ne', hsRcPos.ne']
      rw [hsRcSq]
      ring
    have hi0 : ∀ i : Fin 3, bklsHydroTby rc v P dV i.succ 0 = -(v i) / Real.sqrt rc := by
      intro i
      unfold bklsHydroTby
      fin_cases i <;>
        (simp [gamma4Mat, gamma4Diag, bklsHydroK]
         ring)
    have hij : ∀ i j : Fin 3, bklsHydroTby rc v P dV i.succ j.succ =
        (1 / Real.sqrt rc + P / (rc * Real.sqrt rc) +
          (2 / Real.sqrt rc) * (∑ k : Fin 3, dV k k)) * kronecker3 i j +
          (v i * v j) / (rc * Real.sqrt rc) -
          (1 / Real.sqrt rc) * (dV i j + dV j i) := by
      intro i j
      unfold bklsHydroTby
      rw [hTr]
      fin_cases i <;> fin_cases j <;>
        (simp [gamma4Mat, gamma4Diag, bklsHydroK, kronecker3]
         field_simp [hrc.ne', hsRcPos.ne']
         ring)
    exact ⟨hTr, h00, hi0, hij⟩
  refine ⟨hExp, ?_, ?_⟩
  · intro J t0 vT pT dVT hvT i
    have hEq : (fun s => bklsHydroTby rc (vT s) (pT s) (dVT s) i.succ 0) =
        (fun s => -(vT s i) / Real.sqrt rc) := by
      ext s
      exact (hExp (vT s) (pT s) (dVT s)).2.2.1 i
    rw [hEq]
    exact ((hvT i).neg).div_const (Real.sqrt rc)
  · intro J j x0 vX pX dVX hv0 hvX hpX hdVX i
    have hEq : (fun s => bklsHydroTby rc (vX s) (pX s) (dVX s) i.succ j.succ) =
        (fun s =>
          (1 / Real.sqrt rc + pX s / (rc * Real.sqrt rc) +
            (2 / Real.sqrt rc) * (∑ k : Fin 3, dVX s k k)) * kronecker3 i j +
            (vX s i * vX s j) / (rc * Real.sqrt rc) -
            (1 / Real.sqrt rc) * (dVX s i j + dVX s j i)) := by
      ext s
      exact (hExp (vX s) (pX s) (dVX s)).2.2.2 i j
    rw [hEq]
    have hDivD : HasDerivAt (fun s => ∑ k : Fin 3, dVX s k k) (dFluidDiv J j) x0 := by
      have h3 := ((hdVX 0 0).add (hdVX 1 1)).add (hdVX 2 2)
      convert h3 using 1
      · ext s
        simp [Fin.sum_univ_three, add_assoc]
      · simp [dFluidDiv, Fin.sum_univ_three, add_assoc]
    have hTerm1 := (((hasDerivAt_const x0 (1 / Real.sqrt rc)).add
      (hpX.div_const (rc * Real.sqrt rc))).add
      (hDivD.const_mul (2 / Real.sqrt rc))).mul_const (kronecker3 i j)
    have hTerm2 := ((hvX i).mul (hvX j)).div_const (rc * Real.sqrt rc)
    have hTerm3 := ((hdVX i j).add (hdVX j i)).const_mul (1 / Real.sqrt rc)
    have hTot := (hTerm1.add hTerm2).sub hTerm3
    convert hTot using 1
    rw [hv0 i, hv0 j]
    unfold bklsDTbySpace kronecker3
    split_ifs <;> ring

private theorem flat_cutoff_codazzi_brown_york_identity (rc : ℝ) (hrc : rc ≠ 0)
    (dK : Fin 4 → Fin 4 → Fin 4 → ℝ) (μ : Fin 4) :
    (∑ ν : Fin 4, gamma4InvDiag rc ν * dK ν μ ν) -
      (∑ β : Fin 4, gamma4InvDiag rc β * dK μ β β) =
    -(1 / 2 : ℝ) *
      (∑ ν : Fin 4,
        gamma4InvDiag rc ν *
          (2 * ((∑ β : Fin 4, gamma4InvDiag rc β * dK ν β β) * gamma4Mat rc μ ν - dK ν μ ν))) := by
  fin_cases μ <;>
    (simp [Fin.sum_univ_four, gamma4InvDiag, gamma4Mat, gamma4Diag]
     field_simp [hrc]
     ring)

private theorem bkls_hydro_codazzi_eq_momentum_constraint (rc : ℝ) (hrc : 0 < rc)
    (J : BklsFluidJet) (i : Fin 3) :
    (∑ ν : Fin 4, gamma4InvDiag rc ν * bklsDHydroK rc J ν i.succ ν) -
      (∑ β : Fin 4, gamma4InvDiag rc β * bklsDHydroK rc J i.succ β β) =
      bklsHydroMomentumConstraint rc J i := by
  have hsRcPos : 0 < Real.sqrt rc := Real.sqrt_pos.mpr hrc
  have hCod := flat_cutoff_codazzi_brown_york_identity rc hrc.ne' (bklsDHydroK rc J) i.succ
  rw [hCod]
  unfold bklsHydroMomentumConstraint bklsBrownYorkDiv bklsDTbyTime bklsDTbySpace dFluidDiv
  congr 1
  fin_cases i <;>
    (simp [Fin.sum_univ_four, Fin.sum_univ_three, gamma4InvDiag, gamma4Mat, gamma4Diag, bklsDHydroK]
     field_simp [hrc.ne', hsRcPos.ne']
     ring)

private theorem bkls_brown_york_offshell_identity (rc : ℝ) (hrc : 0 < rc)
    (J : BklsFluidJet) (hSym : ∀ k j i : Fin 3, J.ddV k j i = J.ddV j k i) (i : Fin 3) :
    rc * Real.sqrt rc * bklsBrownYorkDiv rc J i =
      navierStokesResidual rc J i + J.v i * fluidDiv J + rc * dFluidDiv J i ∧
    2 * (rc * Real.sqrt rc) * bklsHydroMomentumConstraint rc J i =
      -(navierStokesResidual rc J i + J.v i * fluidDiv J + rc * dFluidDiv J i) := by
  have hSqrtPos : 0 < Real.sqrt rc := Real.sqrt_pos.mpr hrc
  have hSqrtNe : Real.sqrt rc ≠ 0 := hSqrtPos.ne'
  have hrcNe : rc ≠ 0 := hrc.ne'
  have hSqrtSq : Real.sqrt rc * Real.sqrt rc = rc := Real.mul_self_sqrt hrc.le
  have hTime :
      rc * Real.sqrt rc * ((-(1 / rc)) * bklsDTbyTime rc J i) = J.dtV i := by
    unfold bklsDTbyTime
    field_simp
  have hSpaceEach : ∀ j : Fin 3,
      rc * Real.sqrt rc * bklsDTbySpace rc J j i =
        (if i = j then J.dP j + 2 * rc * dFluidDiv J j else 0) +
          (J.v j * J.dV j i + J.v i * J.dV j j) -
          rc * (J.ddV j i j + J.ddV j j i) := by
    intro j
    unfold bklsDTbySpace
    split_ifs <;>
      · field_simp
        try nlinarith [hSqrtSq]
  have hSumIso :
      (∑ j : Fin 3, (if i = j then J.dP j + 2 * rc * dFluidDiv J j else 0)) =
        J.dP i + 2 * rc * dFluidDiv J i := by
    simp
  have hSumAdv :
      (∑ j : Fin 3, (J.v j * J.dV j i + J.v i * J.dV j j)) =
        (∑ j : Fin 3, J.v j * J.dV j i) + J.v i * fluidDiv J := by
    rw [Finset.sum_add_distrib, ← Finset.mul_sum]
    rfl
  have hSumVisc :
      (∑ j : Fin 3, rc * (J.ddV j i j + J.ddV j j i)) =
        rc * dFluidDiv J i + rc * fluidLap J i := by
    rw [← Finset.mul_sum, Finset.sum_add_distrib]
    have hSwap : (∑ j : Fin 3, J.ddV j i j) = dFluidDiv J i := by
      unfold dFluidDiv
      refine Finset.sum_congr rfl fun j _ => hSym j i j
    rw [hSwap]
    unfold fluidLap
    ring
  have hBY :
      rc * Real.sqrt rc * bklsBrownYorkDiv rc J i =
        navierStokesResidual rc J i + J.v i * fluidDiv J + rc * dFluidDiv J i := by
    unfold bklsBrownYorkDiv
    rw [mul_add, hTime, Finset.mul_sum]
    calc
      J.dtV i + ∑ j : Fin 3, rc * Real.sqrt rc * bklsDTbySpace rc J j i
          = J.dtV i +
              ∑ j : Fin 3,
                ((if i = j then J.dP j + 2 * rc * dFluidDiv J j else 0) +
                  (J.v j * J.dV j i + J.v i * J.dV j j) -
                  rc * (J.ddV j i j + J.ddV j j i)) := by
            congr 1
            exact Finset.sum_congr rfl fun j _ => hSpaceEach j
      _ = J.dtV i +
            ((∑ j : Fin 3, (if i = j then J.dP j + 2 * rc * dFluidDiv J j else 0)) +
              (∑ j : Fin 3, (J.v j * J.dV j i + J.v i * J.dV j j)) -
              (∑ j : Fin 3, rc * (J.ddV j i j + J.ddV j j i))) := by
            rw [Finset.sum_sub_distrib, Finset.sum_add_distrib]
      _ = J.dtV i +
            ((J.dP i + 2 * rc * dFluidDiv J i) +
              ((∑ j : Fin 3, J.v j * J.dV j i) + J.v i * fluidDiv J) -
              (rc * dFluidDiv J i + rc * fluidLap J i)) := by
            rw [hSumIso, hSumAdv, hSumVisc]
      _ = navierStokesResidual rc J i + J.v i * fluidDiv J + rc * dFluidDiv J i := by
            unfold navierStokesResidual
            ring
  have hGC :
      2 * (rc * Real.sqrt rc) * bklsHydroMomentumConstraint rc J i =
        -(navierStokesResidual rc J i + J.v i * fluidDiv J + rc * dFluidDiv J i) := by
    unfold bklsHydroMomentumConstraint
    linarith
  exact ⟨hBY, hGC⟩

private theorem bkls_incompressible_equivalence_and_theta_uniqueness
    (rc : ℝ) (hrc : 0 < rc) (J : BklsFluidJet)
    (hSym : ∀ k j i : Fin 3, J.ddV k j i = J.ddV j k i) (i : Fin 3)
    (hDiv : fluidDiv J = 0) (hDDiv : dFluidDiv J i = 0) :
    rc * Real.sqrt rc * bklsBrownYorkDiv rc J i = navierStokesResidual rc J i ∧
    2 * (rc * Real.sqrt rc) * bklsHydroMomentumConstraint rc J i = -navierStokesResidual rc J i ∧
    (bklsHydroMomentumConstraint rc J i = 0 ↔ navierStokesResidual rc J i = 0) ∧
    (∀ Θ : ℝ, navierStokesResidual rc J i = -Θ * J.v i →
      2 * (rc * Real.sqrt rc) * bklsHydroMomentumConstraint rc J i = Θ * J.v i ∧
      rc * Real.sqrt rc * bklsBrownYorkDiv rc J i = -Θ * J.v i ∧
      (J.v i ≠ 0 → (bklsHydroMomentumConstraint rc J i = 0 ↔ Θ = 0))) := by
  have hOff := bkls_brown_york_offshell_identity rc hrc J hSym i
  have hBY : rc * Real.sqrt rc * bklsBrownYorkDiv rc J i = navierStokesResidual rc J i := by
    have h1 := hOff.1
    rw [hDiv, hDDiv] at h1
    linarith
  have hGC :
      2 * (rc * Real.sqrt rc) * bklsHydroMomentumConstraint rc J i = -navierStokesResidual rc J i := by
    have h2 := hOff.2
    rw [hDiv, hDDiv] at h2
    linarith
  have hScalePos : 0 < 2 * (rc * Real.sqrt rc) := by
    have hSqrtPos : 0 < Real.sqrt rc := Real.sqrt_pos.mpr hrc
    positivity
  have hIff : bklsHydroMomentumConstraint rc J i = 0 ↔ navierStokesResidual rc J i = 0 := by
    constructor
    · intro hG
      rw [hG, mul_zero] at hGC
      linarith
    · intro hNS
      rw [hNS, neg_zero] at hGC
      exact (mul_eq_zero.mp hGC).resolve_left hScalePos.ne'
  have hTheta : ∀ Θ : ℝ, navierStokesResidual rc J i = -Θ * J.v i →
      2 * (rc * Real.sqrt rc) * bklsHydroMomentumConstraint rc J i = Θ * J.v i ∧
      rc * Real.sqrt rc * bklsBrownYorkDiv rc J i = -Θ * J.v i ∧
      (J.v i ≠ 0 → (bklsHydroMomentumConstraint rc J i = 0 ↔ Θ = 0)) := by
    intro Θ hDamp
    have hGCΘ : 2 * (rc * Real.sqrt rc) * bklsHydroMomentumConstraint rc J i = Θ * J.v i := by
      rw [hGC, hDamp]
      ring
    have hBYΘ : rc * Real.sqrt rc * bklsBrownYorkDiv rc J i = -Θ * J.v i := by
      rw [hBY, hDamp]
    refine ⟨hGCΘ, hBYΘ, ?_⟩
    intro hvNe
    rw [hIff, hDamp]
    constructor
    · intro hProd
      have hNegΘ : -Θ = 0 := (mul_eq_zero.mp hProd).resolve_right hvNe
      linarith
    · intro hΘ0
      rw [hΘ0]
      ring
  exact ⟨hBY, hGC, hIff, hTheta⟩

/-- **Headline Theorem 2 (`D4Q25 → D3Q19` Projection and Rank-4 `SO(3)` Isotropy, Cubic `D3Q7`
    No-Go, and 5D BKLS Cutoff Extrinsic Curvature / Brown-York / Hydrodynamic `Θ = 0` Uniqueness).**

1. Constructs all `25` 4D `D4Q25` velocities (proving injectivity and exact completeness over all
   `24` minimal `D₄` roots `∑ v_μ² = 2`), projects out the 4th coordinate onto `D3Q19` with exact
   fiber multiplicities (`1` rest, `2` per axial, `1` per planar diagonal) and pushed-forward
   weights (`1/3, 1/18, 1/36`), and proves exact rank-2 (`c_s² = 1/3`) and rank-4 `SO(3)` isotropy
   (`c_s⁴ = 1/9`) plus off-diagonal shear-flux support for all `i ≠ j`.
2. Proves that cubic `D3Q7` (`w_0 = 1/4, w_1 = 1/8, c_s² = 1/4`) fails rank-4 isotropy at `O(1)`
   (diagonal defect `1/4 - 3/16 = 1/16`, mixed moment `0 ≠ 1/16`) and forces the off-diagonal
   momentum flux `Π_{ij} = ∑_q f_q c_{qi} c_{qj}` to vanish identically for every distribution `f`.
3. Connects the 5D BKLS cutoff metric (`arXiv:1101.2451`) end-to-end with zero stipulated jumps:
   proves flat induced metric `γ_{μν} = diag(-r_c, 1, 1, 1)` at `r = r_c`, exact `5 × 5` cutoff
   inverse `g · g⁻¹ = I₅`, exact `HasDerivAt` radial derivative `∂_r g_{AB}|_{r = r_c}` directly
   on `bkls5DMetric` (proving the `O(ε³)` bulk viscosity term drops out in both value and
   `r`-derivative), exact unit spacelike normal `n^A = g^{A r} / √(g^{r r})` and its `HasDerivAt`
   tangential derivatives, exact `ε`-scaled leading `O(ε)`/`O(ε²)` hydrodynamic extrinsic curvature
   `K_{μν}^{hydro}` and Brown-York stress tensor `T_{μν}^{BY, hydro} = 2 (K γ_{μν} - K_{μν})` via
   `HasDerivAt` at `ε = 0`, exact `HasDerivAt` coordinate derivatives `∂_t T_{i t}^{BY, hydro}` and
   `∂_j T_{i j}^{BY, hydro}`, the exact flat-cutoff Codazzi identity
   `D^ν K_{i ν}^{hydro} - D_i K^{hydro} = -(1 / 2) D^ν T_{i ν}^{BY, hydro} = -E_i / (2 r_c^{3/2})`,
   equivalence to incompressible Navier-Stokes (`ν = r_c`), and `Θ = 0` uniqueness under linear
   damping `E_i = -Θ v_i`.

Does not prove: The full 5D curved Riemann-to-Codazzi identity `G_{A i} n^A = D^ν K_{i ν} - D_i K`
or `O(ε⁵)` higher-order remainders (which are verified numerically in the companion TypeScript lab),
nonlinear 5D vacuum Einstein closure beyond the hydrodynamic scaling window, or live lattice
Boltzmann convergence rates across finite grids `L ∈ {12, 16, 24}`.
-/
theorem thm_fbcb_d4q25_to_d3q19_isotropy_d3q7_nogo_and_5d_bkls_vacuum_uniqueness :
    -- (1) Exact D4Q25 -> D3Q19 projection and rank-4 SO(3) isotropy
    (Function.Injective d4q25Vec ∧
     Function.Injective d3q19Vec ∧
     (∀ a : Fin 25, a ≠ 0 → (∑ μ : Fin 4, (d4q25Vec a μ) ^ 2) = 2) ∧
     (∀ v : Fin 4 → ℤ, (∑ μ : Fin 4, (v μ) ^ 2) = 2 → ∃ a : Fin 25, a ≠ 0 ∧ d4q25VecInt a = v) ∧
     (∀ a : Fin 25, proj4To3 (d4q25Vec a) = d3q19Vec (d4q25ToD3q19 a)) ∧
     (∀ q : Fin 19,
       (Finset.univ.filter (fun a : Fin 25 => d4q25ToD3q19 a = q)).card =
         if q.val = 0 then 1 else if q.val ≤ 6 then 2 else 1) ∧
     (∀ q : Fin 19,
       (∑ a ∈ Finset.univ.filter (fun a : Fin 25 => d4q25ToD3q19 a = q), d4q25Weight a) =
         d3q19Weight q) ∧
     (∑ a : Fin 25, d4q25Weight a) = 1 ∧
     (∑ q : Fin 19, d3q19Weight q) = 1 ∧
     (∀ i : Fin 3, (∑ q : Fin 19, d3q19Weight q * d3q19Vec q i) = 0) ∧
     (∀ i j : Fin 3,
       (∑ q : Fin 19, d3q19Weight q * d3q19Vec q i * d3q19Vec q j) =
         (1 / 3 : ℝ) * kronecker3 i j) ∧
     (∀ i j k : Fin 3,
       (∑ q : Fin 19, d3q19Weight q * d3q19Vec q i * d3q19Vec q j * d3q19Vec q k) = 0) ∧
     (∀ i j k l : Fin 3,
       (∑ q : Fin 19,
         d3q19Weight q * d3q19Vec q i * d3q19Vec q j * d3q19Vec q k * d3q19Vec q l) =
         (1 / 9 : ℝ) * (kronecker3 i j * kronecker3 k l +
                        kronecker3 i k * kronecker3 j l +
                        kronecker3 i l * kronecker3 j k)) ∧
     (∀ i j : Fin 3, i ≠ j → ∃ q : Fin 19, d3q19Vec q i * d3q19Vec q j ≠ 0)) ∧
    -- (2) Exact cubic D3Q7 O(1) rank-4 anisotropy and off-diagonal shear-flux no-go
    ((∑ q : Fin 7, d3q7Weight q) = 1 ∧
     (∀ i j : Fin 3,
       (∑ q : Fin 7, d3q7Weight q * d3q7Vec q i * d3q7Vec q j) =
         (1 / 4 : ℝ) * kronecker3 i j) ∧
     (∀ i : Fin 3,
       (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 4) = 1 / 4 ∧
       (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 4) - 3 * (1 / 4 : ℝ) ^ 2 = 1 / 16 ∧
       (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 4) ≠ 3 * (1 / 4 : ℝ) ^ 2) ∧
     (∀ i j : Fin 3, i ≠ j →
       (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 2 * (d3q7Vec q j) ^ 2) = 0 ∧
       (∑ q : Fin 7, d3q7Weight q * (d3q7Vec q i) ^ 2 * (d3q7Vec q j) ^ 2) ≠ (1 / 4 : ℝ) ^ 2) ∧
     (∀ (f : Fin 7 → ℝ) (i j : Fin 3), i ≠ j →
       (∑ q : Fin 7, f q * d3q7Vec q i * d3q7Vec q j) = 0)) ∧
    -- (3) Exact 5D BKLS metric -> g^{-1} -> d_r g -> n^A -> K_{mu nu} -> T_{mu nu}^{BY} -> flat-cutoff Codazzi -> Navier-Stokes & Theta = 0
    ((∀ (v : Fin 3 → ℝ) (P : ℝ) (lapV : Fin 3 → ℝ) (rc : ℝ), rc ≠ 0 →
        (∀ μ ν : Fin 4,
          bkls5DMetric v P lapV rc rc μ.castSucc ν.castSucc = gamma4Mat rc μ ν) ∧
        (∀ a b : Fin 5,
          HasDerivAt (fun r : ℝ => bkls5DMetric v P lapV r rc a b)
            (bkls5DDrMetric v P rc a b) rc) ∧
        (∀ i : Fin 3,
          (-((rc - rc) ^ 2 / (2 * rc)) * lapV i) = 0 ∧
          HasDerivAt (fun r : ℝ => -((r - rc) ^ 2 / (2 * rc)) * lapV i) 0 rc) ∧
        (rc - (∑ i : Fin 3, (v i) ^ 2) ≠ 0 →
         1 + ((∑ i : Fin 3, (v i) ^ 2) + 2 * P) / (2 * rc) ≠ 0 →
          bkls5DMetric v P lapV rc rc * bkls5DMetricInvAtCutoff v P rc = 1 ∧
          bkls5DMetricInvAtCutoff v P rc * bkls5DMetric v P lapV rc rc = 1)) ∧
     (∀ (v : Fin 3 → ℝ) (P : ℝ) (lapV : Fin 3 → ℝ) (rc : ℝ), 0 < rc →
        (∑ k : Fin 3, (v k) ^ 2) < rc →
        0 < 1 + ((∑ k : Fin 3, (v k) ^ 2) + 2 * P) / (2 * rc) →
        (∑ a : Fin 5, ∑ b : Fin 5,
          bkls5DMetric v P lapV rc rc a b * bklsUnitNormal v P rc a * bklsUnitNormal v P rc b) = 1 ∧
        (∀ μ : Fin 4,
          (∑ a : Fin 5, bkls5DMetric v P lapV rc rc a μ.castSucc * bklsUnitNormal v P rc a) = 0)) ∧
     (∀ (rc s0 : ℝ), 0 < rc →
        ∀ (vCurve : ℝ → Fin 3 → ℝ) (dv : Fin 3 → ℝ) (pCurve : ℝ → ℝ) (dP : ℝ),
        (∀ k : Fin 3, HasDerivAt (fun s => vCurve s k) (dv k) s0) →
        HasDerivAt pCurve dP s0 →
        (∑ k : Fin 3, (vCurve s0 k) ^ 2) < rc →
        0 < 1 + ((∑ k : Fin 3, (vCurve s0 k) ^ 2) + 2 * pCurve s0) / (2 * rc) →
        ∀ a : Fin 5,
          HasDerivAt (fun s => bklsUnitNormal (vCurve s) (pCurve s) rc a)
            (bklsDirDerivNormal (vCurve s0) dv (pCurve s0) dP rc a) s0) ∧
     (∀ (rc : ℝ), 0 < rc → ∀ (J : BklsFluidJet) (P dtP : ℝ) (lapV : Fin 3 → ℝ),
        bklsScaledK rc J P dtP lapV 0 0 0 = -(1 / 2 : ℝ) * Real.sqrt rc ∧
        (∀ i : Fin 3, bklsScaledK rc J P dtP lapV 0 i.succ 0 = 0) ∧
        (∀ i j : Fin 3, bklsScaledK rc J P dtP lapV 0 i.succ j.succ = 0) ∧
        bklsScaledTby rc J P dtP lapV 0 0 0 = 0 ∧
        (∀ i : Fin 3, bklsScaledTby rc J P dtP lapV 0 i.succ 0 = 0) ∧
        (∀ i j : Fin 3, bklsScaledTby rc J P dtP lapV 0 i.succ j.succ =
          (1 / Real.sqrt rc) * kronecker3 i j) ∧
        (∀ i : Fin 3,
          HasDerivAt (fun ε : ℝ => bklsScaledK rc J P dtP lapV ε i.succ 0)
            (J.v i / (2 * Real.sqrt rc)) 0 ∧
          HasDerivAt (fun ε : ℝ => bklsScaledTby rc J P dtP lapV ε i.succ 0)
            (-(J.v i) / Real.sqrt rc) 0) ∧
        (HasDerivAt (fun ε : ℝ => bklsScaledK rc J P dtP lapV ε 0 0) 0 0 ∧
         HasDerivAt (deriv (fun ε : ℝ => bklsScaledK rc J P dtP lapV ε 0 0))
           (2 * (-((∑ k : Fin 3, (J.v k) ^ 2) + P) / (2 * Real.sqrt rc))) 0) ∧
        (∀ i j : Fin 3,
          HasDerivAt (fun ε : ℝ => bklsScaledK rc J P dtP lapV ε i.succ j.succ) 0 0 ∧
          HasDerivAt (deriv (fun ε : ℝ => bklsScaledK rc J P dtP lapV ε i.succ j.succ))
            (2 * ((J.dV i j + J.dV j i - J.v i * J.v j / rc) / (2 * Real.sqrt rc))) 0) ∧
        (HasDerivAt (fun ε : ℝ => bklsScaledTby rc J P dtP lapV ε 0 0) 0 0 ∧
         HasDerivAt (deriv (fun ε : ℝ => bklsScaledTby rc J P dtP lapV ε 0 0))
           (2 * ((∑ k : Fin 3, (J.v k) ^ 2) / Real.sqrt rc - 2 * Real.sqrt rc * fluidDiv J)) 0) ∧
        (∀ i j : Fin 3,
          HasDerivAt (fun ε : ℝ => bklsScaledTby rc J P dtP lapV ε i.succ j.succ) 0 0 ∧
          HasDerivAt (deriv (fun ε : ℝ => bklsScaledTby rc J P dtP lapV ε i.succ j.succ))
            (2 * ((P / (rc * Real.sqrt rc) + (2 / Real.sqrt rc) * fluidDiv J) * kronecker3 i j +
              (J.v i * J.v j) / (rc * Real.sqrt rc) -
              (1 / Real.sqrt rc) * (J.dV i j + J.dV j i))) 0)) ∧
     (∀ (rc : ℝ), 0 < rc →
        (∀ (v : Fin 3 → ℝ) (P : ℝ) (dV : Fin 3 → Fin 3 → ℝ),
          bklsHydroKTrace rc v P dV =
            1 / (2 * Real.sqrt rc) + P / (2 * rc * Real.sqrt rc) +
              (∑ k : Fin 3, dV k k) / Real.sqrt rc ∧
          bklsHydroTby rc v P dV 0 0 =
            (∑ k : Fin 3, (v k) ^ 2) / Real.sqrt rc - 2 * Real.sqrt rc * (∑ k : Fin 3, dV k k) ∧
          (∀ i : Fin 3, bklsHydroTby rc v P dV i.succ 0 = -(v i) / Real.sqrt rc) ∧
          (∀ i j : Fin 3, bklsHydroTby rc v P dV i.succ j.succ =
            (1 / Real.sqrt rc + P / (rc * Real.sqrt rc) +
              (2 / Real.sqrt rc) * (∑ k : Fin 3, dV k k)) * kronecker3 i j +
              (v i * v j) / (rc * Real.sqrt rc) -
              (1 / Real.sqrt rc) * (dV i j + dV j i))) ∧
        (∀ (J : BklsFluidJet) (t0 : ℝ) (vT : ℝ → Fin 3 → ℝ) (pT : ℝ → ℝ)
          (dVT : ℝ → Fin 3 → Fin 3 → ℝ),
          (∀ k : Fin 3, HasDerivAt (fun s => vT s k) (J.dtV k) t0) →
          ∀ i : Fin 3,
            HasDerivAt (fun s => bklsHydroTby rc (vT s) (pT s) (dVT s) i.succ 0)
              (bklsDTbyTime rc J i) t0) ∧
        (∀ (J : BklsFluidJet) (j : Fin 3) (x0 : ℝ) (vX : ℝ → Fin 3 → ℝ) (pX : ℝ → ℝ)
          (dVX : ℝ → Fin 3 → Fin 3 → ℝ),
          (∀ k : Fin 3, vX x0 k = J.v k) →
          (∀ k : Fin 3, HasDerivAt (fun s => vX s k) (J.dV j k) x0) →
          HasDerivAt pX (J.dP j) x0 →
          (∀ k l : Fin 3, HasDerivAt (fun s => dVX s k l) (J.ddV j k l) x0) →
          ∀ i : Fin 3,
            HasDerivAt (fun s => bklsHydroTby rc (vX s) (pX s) (dVX s) i.succ j.succ)
              (bklsDTbySpace rc J j i) x0)) ∧
     (∀ (rc : ℝ), rc ≠ 0 → ∀ (dK : Fin 4 → Fin 4 → Fin 4 → ℝ) (μ : Fin 4),
        (∑ ν : Fin 4, gamma4InvDiag rc ν * dK ν μ ν) -
          (∑ β : Fin 4, gamma4InvDiag rc β * dK μ β β) =
        -(1 / 2 : ℝ) *
          (∑ ν : Fin 4,
            gamma4InvDiag rc ν *
              (2 * ((∑ β : Fin 4, gamma4InvDiag rc β * dK ν β β) * gamma4Mat rc μ ν - dK ν μ ν)))) ∧
     (∀ (rc : ℝ), 0 < rc → ∀ (J : BklsFluidJet),
        (∀ k j i : Fin 3, J.ddV k j i = J.ddV j k i) → ∀ i : Fin 3,
          (∑ ν : Fin 4, gamma4InvDiag rc ν * bklsDHydroK rc J ν i.succ ν) -
            (∑ β : Fin 4, gamma4InvDiag rc β * bklsDHydroK rc J i.succ β β) =
            bklsHydroMomentumConstraint rc J i ∧
          rc * Real.sqrt rc * bklsBrownYorkDiv rc J i =
            navierStokesResidual rc J i + J.v i * fluidDiv J + rc * dFluidDiv J i ∧
          2 * (rc * Real.sqrt rc) * bklsHydroMomentumConstraint rc J i =
            -(navierStokesResidual rc J i + J.v i * fluidDiv J + rc * dFluidDiv J i)) ∧
     (∀ (rc : ℝ), 0 < rc → ∀ (J : BklsFluidJet),
        (∀ k j i : Fin 3, J.ddV k j i = J.ddV j k i) → ∀ i : Fin 3,
          fluidDiv J = 0 → dFluidDiv J i = 0 →
            rc * Real.sqrt rc * bklsBrownYorkDiv rc J i = navierStokesResidual rc J i ∧
            2 * (rc * Real.sqrt rc) * bklsHydroMomentumConstraint rc J i =
              -navierStokesResidual rc J i ∧
            (bklsHydroMomentumConstraint rc J i = 0 ↔ navierStokesResidual rc J i = 0) ∧
            (∀ Θ : ℝ, navierStokesResidual rc J i = -Θ * J.v i →
              2 * (rc * Real.sqrt rc) * bklsHydroMomentumConstraint rc J i = Θ * J.v i ∧
              rc * Real.sqrt rc * bklsBrownYorkDiv rc J i = -Θ * J.v i ∧
              (J.v i ≠ 0 → (bklsHydroMomentumConstraint rc J i = 0 ↔ Θ = 0))))) := by
  refine ⟨d4q25_to_d3q19_projection_and_isotropy,
    d3q7_anisotropy_and_shear_obstruction,
    ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩⟩
  · intro v P lapV rc hrc
    have hFlat := bkls5DMetric_flat_induced_and_bulk_visc_vanishing v P lapV rc hrc
    exact ⟨hFlat.1, hasDerivAt_bkls5DMetric_at_cutoff v P lapV rc hrc, hFlat.2,
      fun hDenom hA => bkls5DMetric_mul_inv_at_cutoff v P lapV rc hrc hDenom hA⟩
  · intro v P lapV rc hrc hSub hA
    have hN := bklsUnitNormal_explicit_and_orthonormal v P lapV rc hrc hSub hA
    exact ⟨hN.2.2.2.1, hN.2.2.2.2⟩
  · intro rc s0 hrc vCurve dv pCurve dP hv hp hSub hA
    exact hasDerivAt_bklsUnitNormal rc s0 hrc vCurve dv pCurve dP hv hp hSub hA
  · intro rc hrc J P dtP lapV
    exact bkls_hydro_from_exact_scaling rc hrc J P dtP lapV
  · intro rc hrc
    exact bklsHydroTby_explicit_and_derivs rc hrc
  · intro rc hrc dK μ
    exact flat_cutoff_codazzi_brown_york_identity rc hrc dK μ
  · intro rc hrc J hSym i
    have hOff := bkls_brown_york_offshell_identity rc hrc J hSym i
    exact ⟨bkls_hydro_codazzi_eq_momentum_constraint rc hrc J i, hOff.1, hOff.2⟩
  · intro rc hrc J hSym i hDiv hDDiv
    exact bkls_incompressible_equivalence_and_theta_uniqueness rc hrc J hSym i hDiv hDDiv

/-! ## Section 3: Fractal `π = 1 + i` `D₄` Wavelet Defect Balance, Scale-Neutral Threshold, and Harmonic Bulk-to-Boundary Rank & Maximum Principle -/

/-- Exact Hurwitz prime `π = 1 + i` similitude matrix `M_π` on `D₄` (`M_πᵀ M_π = 2 I₄`, `det M_π = 4`). -/
def piSimilitudeMat : Matrix (Fin 4) (Fin 4) ℝ :=
  ![![1, -1, 0, 0], ![1, 1, 0, 0], ![0, 0, 1, -1], ![0, 0, 1, 1]]

/-- Integer `D₄` checkerboard lattice membership: `x ∈ ℤ⁴` with even coordinate sum. -/
def isD4 (x : Fin 4 → ℤ) : Prop :=
  2 ∣ (x 0 + x 1 + x 2 + x 3)

/-- Integer Hurwitz prime `π = 1 + i` similitude matrix on `ℤ⁴`. -/
def piSimilitudeInt : Matrix (Fin 4) (Fin 4) ℤ :=
  ![![1, -1, 0, 0], ![1, 1, 0, 0], ![0, 0, 1, -1], ![0, 0, 1, 1]]

/-- Four canonical coset representatives of `D₄ / π D₄ ≅ ℤ₂ × ℤ₂`. -/
def d4PiCosetRep (c : Fin 4) : Fin 4 → ℤ :=
  match c.val with
  | 0 => ![0, 0, 0, 0]
  | 1 => ![1, 1, 0, 0]
  | 2 => ![1, 0, 1, 0]
  | _ => ![1, 0, 0, 1]

/-- Exact `ℤ₂ × ℤ₂` parity homomorphism `χ(x) = ((x₀ + x₁) mod 2, (x₁ + x₃) mod 2)` for `D₄ / π D₄`. -/
def d4PiQuotientChar (x : Fin 4 → ℤ) : ℤ × ℤ :=
  ((x 0 + x 1) % 2, (x 1 + x 3) % 2)

/-- Exact 4-channel Walsh-Hadamard orthogonal wavelet transform on `D₄ / π D₄ ≅ ℤ₂ × ℤ₂`. -/
def walshH4 : Matrix (Fin 4) (Fin 4) ℝ :=
  ![![1 / 2, 1 / 2, 1 / 2, 1 / 2],
    ![1 / 2, -(1 / 2), 1 / 2, -(1 / 2)],
    ![1 / 2, 1 / 2, -(1 / 2), -(1 / 2)],
    ![1 / 2, -(1 / 2), -(1 / 2), 1 / 2]]

/-- Low-pass coset-averaging orthogonal projection `R_π = e₀ e₀ᵀ` on `D₄ / π D₄`. -/
def walshLowPassR : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j => walshH4 0 i * walshH4 0 j

/-- Complementary high-pass detail projection `D_π = I₄ - R_π`. -/
def walshDetailD : Matrix (Fin 4) (Fin 4) ℝ :=
  (1 : Matrix (Fin 4) (Fin 4) ℝ) - walshLowPassR

/-- Squared Euclidean `ℓ²` norm on `Fin 4 → ℝ`. -/
def vecNormSq4 (ψ : Fin 4 → ℝ) : ℝ :=
  ∑ i : Fin 4, (ψ i) ^ 2

/-- Scale-neutral exponential decay threshold `α_c(b) = (1 / 2) ln b` for volume branching `b > 0`. -/
def scaleNeutralAlpha (b : ℝ) : ℝ :=
  (1 / 2 : ℝ) * Real.log b

/-- Subspace of interior functions `y : I → ℝ` supported inside the boundary-adjacent shell `S ⊆ I`. -/
def subspaceSupportedOn {I : Type} (S : Finset I) : Submodule ℝ (I → ℝ) where
  carrier := { y : I → ℝ | ∀ u : I, u ∉ S → y u = 0 }
  add_mem' := by
    intro y z hy hz u hu
    simp [hy u hu, hz u hu]
  zero_mem' := by
    intro u _
    rfl
  smul_mem' := by
    intro c y hy u hu
    simp [hy u hu]

/-- Inductive finite-step reachability from vertex `v` to the boundary `Iᶜ` along positive-weight edges. -/
inductive ReachesBoundary {V : Type} (W : V → V → ℝ) (I : Finset V) : ℕ → V → Prop
  | boundary {v : V} (hv : v ∉ I) : ReachesBoundary W I 0 v
  | step {n : ℕ} {u v : V} (hW : 0 < W u v) (hNext : ReachesBoundary W I n v) :
      ReachesBoundary W I (n + 1) u

private theorem piSimilitude_properties :
    piSimilitudeMatᵀ * piSimilitudeMat = (2 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ) ∧
    Matrix.det piSimilitudeMat = 4 ∧
    piSimilitudeMat * piSimilitudeMat =
      ![![0, -2, 0, 0], ![2, 0, 0, 0], ![0, 0, 0, -2], ![0, 0, 2, 0]] ∧
    (piSimilitudeMat * piSimilitudeMat)ᵀ * (piSimilitudeMat * piSimilitudeMat) =
      (4 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ) := by
  have hOrth :
      piSimilitudeMatᵀ * piSimilitudeMat = (2 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ) := by
    ext i j
    rw [Matrix.mul_apply]
    simp only [Matrix.transpose_apply]
    fin_cases i <;> fin_cases j <;>
      (simp [piSimilitudeMat, Fin.sum_univ_four]
       try norm_num)
  have hDet : Matrix.det piSimilitudeMat = 4 := by
    rw [Matrix.det_succ_row_zero, Fin.sum_univ_four]
    simp only [Matrix.det_fin_three, Matrix.submatrix_apply]
    simp [piSimilitudeMat, Fin.succAbove]
    norm_num
  have hSq :
      piSimilitudeMat * piSimilitudeMat =
        ![![0, -2, 0, 0], ![2, 0, 0, 0], ![0, 0, 0, -2], ![0, 0, 2, 0]] := by
    ext i j
    rw [Matrix.mul_apply]
    fin_cases i <;> fin_cases j <;>
      (simp [piSimilitudeMat, Fin.sum_univ_four]
       try norm_num)
  have hSqOrth :
      (piSimilitudeMat * piSimilitudeMat)ᵀ * (piSimilitudeMat * piSimilitudeMat) =
        (4 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ) := by
    calc
      (piSimilitudeMat * piSimilitudeMat)ᵀ * (piSimilitudeMat * piSimilitudeMat)
          = piSimilitudeMatᵀ * ((piSimilitudeMatᵀ * piSimilitudeMat) * piSimilitudeMat) := by
            rw [Matrix.transpose_mul, Matrix.mul_assoc, Matrix.mul_assoc]
      _ = piSimilitudeMatᵀ * (((2 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) * piSimilitudeMat) := by
            rw [hOrth]
      _ = (2 : ℝ) • (piSimilitudeMatᵀ * piSimilitudeMat) := by
            rw [Matrix.smul_mul, Matrix.one_mul, Matrix.mul_smul]
      _ = (4 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ) := by
            rw [hOrth, smul_smul]
            norm_num
  exact ⟨hOrth, hDet, hSq, hSqOrth⟩

private theorem piSimilitudeInt_mulVec (u : Fin 4 → ℤ) :
    piSimilitudeInt.mulVec u = ![u 0 - u 1, u 0 + u 1, u 2 - u 3, u 2 + u 3] := by
  ext i
  fin_cases i <;>
    (simp [piSimilitudeInt, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
     try ring)

private theorem d4_pi_lattice_quotient_identities :
    (∀ i j : Fin 4, (piSimilitudeInt i j : ℝ) = piSimilitudeMat i j) ∧
    (∀ x : Fin 4 → ℤ, isD4 x → isD4 (piSimilitudeInt.mulVec x)) ∧
    (∀ x : Fin 4 → ℤ,
      (∃ u : Fin 4 → ℤ, isD4 u ∧ piSimilitudeInt.mulVec u = x) ↔
        (x 0 % 2 = x 1 % 2 ∧ x 1 % 2 = x 2 % 2 ∧ x 2 % 2 = x 3 % 2)) ∧
    ((∀ x : Fin 4 → ℤ, isD4 x →
        ∃ y : Fin 4 → ℤ, isD4 y ∧ piSimilitudeInt.mulVec (piSimilitudeInt.mulVec x) = (2 : ℤ) • y) ∧
     (∀ y : Fin 4 → ℤ, isD4 y →
        ∃ x : Fin 4 → ℤ, isD4 x ∧ piSimilitudeInt.mulVec (piSimilitudeInt.mulVec x) = (2 : ℤ) • y)) ∧
    (∀ c : Fin 4, isD4 (d4PiCosetRep c)) ∧
    (d4PiQuotientChar (d4PiCosetRep 0) = (0, 0) ∧
     d4PiQuotientChar (d4PiCosetRep 1) = (0, 1) ∧
     d4PiQuotientChar (d4PiCosetRep 2) = (1, 0) ∧
     d4PiQuotientChar (d4PiCosetRep 3) = (1, 1)) ∧
    (∀ x y : Fin 4 → ℤ,
      d4PiQuotientChar (x + y) =
        (((d4PiQuotientChar x).1 + (d4PiQuotientChar y).1) % 2,
         ((d4PiQuotientChar x).2 + (d4PiQuotientChar y).2) % 2)) ∧
    (∀ x y : Fin 4 → ℤ, isD4 x → isD4 y →
      ((∃ u : Fin 4 → ℤ, isD4 u ∧ piSimilitudeInt.mulVec u = x - y) ↔
        d4PiQuotientChar x = d4PiQuotientChar y)) ∧
    (∀ c₁ c₂ : Fin 4, c₁ ≠ c₂ →
      ¬ ∃ u : Fin 4 → ℤ, isD4 u ∧ piSimilitudeInt.mulVec u = d4PiCosetRep c₁ - d4PiCosetRep c₂) ∧
    (∀ x : Fin 4 → ℤ, isD4 x →
      ∃! c : Fin 4, ∃ u : Fin 4 → ℤ, isD4 u ∧ x = d4PiCosetRep c + piSimilitudeInt.mulVec u) := by
  have hCast : ∀ i j : Fin 4, (piSimilitudeInt i j : ℝ) = piSimilitudeMat i j := by
    intro i j
    fin_cases i <;> fin_cases j <;> simp [piSimilitudeInt, piSimilitudeMat]
  have hPres : ∀ x : Fin 4 → ℤ, isD4 x → isD4 (piSimilitudeInt.mulVec x) := by
    intro x _
    rw [piSimilitudeInt_mulVec]
    unfold isD4
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two, Matrix.cons_val_three,
      Matrix.head_cons, Matrix.tail_cons]
    refine ⟨x 0 + x 2, ?_⟩
    ring
  have hMem : ∀ x : Fin 4 → ℤ,
      (∃ u : Fin 4 → ℤ, isD4 u ∧ piSimilitudeInt.mulVec u = x) ↔
        (x 0 % 2 = x 1 % 2 ∧ x 1 % 2 = x 2 % 2 ∧ x 2 % 2 = x 3 % 2) := by
    intro x
    constructor
    · rintro ⟨u, huD4, hEq⟩
      rw [piSimilitudeInt_mulVec] at hEq
      have h0 : u 0 - u 1 = x 0 := congrFun hEq 0
      have h1 : u 0 + u 1 = x 1 := congrFun hEq 1
      have h2 : u 2 - u 3 = x 2 := congrFun hEq 2
      have h3 : u 2 + u 3 = x 3 := congrFun hEq 3
      rcases huD4 with ⟨k, hk⟩
      omega
    · rintro ⟨h01, h12, h23⟩
      let u : Fin 4 → ℤ := ![(x 0 + x 1) / 2, (x 1 - x 0) / 2, (x 2 + x 3) / 2, (x 3 - x 2) / 2]
      refine ⟨u, ?_, ?_⟩
      · unfold isD4
        simp only [u, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
          Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
        omega
      · rw [piSimilitudeInt_mulVec]
        ext i
        fin_cases i <;>
          (simp [u]
           omega)
  have hSqFwd : ∀ x : Fin 4 → ℤ, isD4 x →
      ∃ y : Fin 4 → ℤ, isD4 y ∧ piSimilitudeInt.mulVec (piSimilitudeInt.mulVec x) = (2 : ℤ) • y := by
    intro x hx
    let y : Fin 4 → ℤ := ![-x 1, x 0, -x 3, x 2]
    refine ⟨y, ?_, ?_⟩
    · unfold isD4 at hx ⊢
      simp only [y, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
        Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
      rcases hx with ⟨k, hk⟩
      omega
    · rw [piSimilitudeInt_mulVec, piSimilitudeInt_mulVec]
      ext i
      fin_cases i <;>
        (simp [y]
         ring)
  have hSqBwd : ∀ y : Fin 4 → ℤ, isD4 y →
      ∃ x : Fin 4 → ℤ, isD4 x ∧ piSimilitudeInt.mulVec (piSimilitudeInt.mulVec x) = (2 : ℤ) • y := by
    intro y hy
    let x : Fin 4 → ℤ := ![y 1, -y 0, y 3, -y 2]
    refine ⟨x, ?_, ?_⟩
    · unfold isD4 at hy ⊢
      simp only [x, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
        Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
      rcases hy with ⟨k, hk⟩
      omega
    · rw [piSimilitudeInt_mulVec, piSimilitudeInt_mulVec]
      ext i
      fin_cases i <;>
        (simp [x]
         ring)
  have hRepsD4 : ∀ c : Fin 4, isD4 (d4PiCosetRep c) := by
    intro c
    fin_cases c <;>
      (unfold isD4 d4PiCosetRep
       simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
         Matrix.cons_val_three, Matrix.head_cons, Matrix.tail_cons]
       omega)
  have hCharReps :
      d4PiQuotientChar (d4PiCosetRep 0) = (0, 0) ∧
      d4PiQuotientChar (d4PiCosetRep 1) = (0, 1) ∧
      d4PiQuotientChar (d4PiCosetRep 2) = (1, 0) ∧
      d4PiQuotientChar (d4PiCosetRep 3) = (1, 1) := by
    refine ⟨by decide, by decide, by decide, by decide⟩
  have hCharHom : ∀ x y : Fin 4 → ℤ,
      d4PiQuotientChar (x + y) =
        (((d4PiQuotientChar x).1 + (d4PiQuotientChar y).1) % 2,
         ((d4PiQuotientChar x).2 + (d4PiQuotientChar y).2) % 2) := by
    intro x y
    unfold d4PiQuotientChar
    ext <;> simp only [Pi.add_apply] <;> omega
  have hCosetEq : ∀ x y : Fin 4 → ℤ, isD4 x → isD4 y →
      ((∃ u : Fin 4 → ℤ, isD4 u ∧ piSimilitudeInt.mulVec u = x - y) ↔
        d4PiQuotientChar x = d4PiQuotientChar y) := by
    intro x y hx hy
    rw [hMem (x - y)]
    unfold isD4 at hx hy
    unfold d4PiQuotientChar
    rcases hx with ⟨kx, hkx⟩
    rcases hy with ⟨ky, hky⟩
    simp only [Pi.sub_apply, Prod.mk.injEq]
    omega
  have hRepsDisj : ∀ c₁ c₂ : Fin 4, c₁ ≠ c₂ →
      ¬ ∃ u : Fin 4 → ℤ, isD4 u ∧ piSimilitudeInt.mulVec u = d4PiCosetRep c₁ - d4PiCosetRep c₂ := by
    intro c₁ c₂ hne hEx
    have hEq := (hCosetEq (d4PiCosetRep c₁) (d4PiCosetRep c₂) (hRepsD4 c₁) (hRepsD4 c₂)).mp hEx
    fin_cases c₁ <;> fin_cases c₂ <;>
      first
      | exact absurd rfl hne
      | (simp [hCharReps.1, hCharReps.2.1, hCharReps.2.2.1, hCharReps.2.2.2] at hEq)
  have hUniqueCoset : ∀ x : Fin 4 → ℤ, isD4 x →
      ∃! c : Fin 4, ∃ u : Fin 4 → ℤ, isD4 u ∧ x = d4PiCosetRep c + piSimilitudeInt.mulVec u := by
    intro x hx
    have hCharBound :
        ((x 0 + x 1) % 2 = 0 ∨ (x 0 + x 1) % 2 = 1) ∧
        ((x 1 + x 3) % 2 = 0 ∨ (x 1 + x 3) % 2 = 1) := by
      constructor <;> omega
    have hPick : ∃ c : Fin 4, d4PiQuotientChar x = d4PiQuotientChar (d4PiCosetRep c) := by
      rcases hCharBound.1 with hA0 | hA1 <;> rcases hCharBound.2 with hB0 | hB1
      · exact ⟨0, (Prod.ext hA0 hB0).trans hCharReps.1.symm⟩
      · exact ⟨1, (Prod.ext hA0 hB1).trans hCharReps.2.1.symm⟩
      · exact ⟨2, (Prod.ext hA1 hB0).trans hCharReps.2.2.1.symm⟩
      · exact ⟨3, (Prod.ext hA1 hB1).trans hCharReps.2.2.2.symm⟩
    obtain ⟨c, hc⟩ := hPick
    obtain ⟨u, huD4, huEq⟩ := (hCosetEq x (d4PiCosetRep c) hx (hRepsD4 c)).mpr hc
    refine ⟨c, ⟨u, huD4, ?_⟩, ?_⟩
    · ext i
      have hi := congrFun huEq i
      simp only [Pi.sub_apply, Pi.add_apply] at hi ⊢
      linarith
    · rintro c' ⟨u', hu'D4, hx'⟩
      by_contra hne
      have hDiff : piSimilitudeInt.mulVec u' = x - d4PiCosetRep c' := by
        ext i
        have hi := congrFun hx' i
        simp only [Pi.sub_apply, Pi.add_apply] at hi ⊢
        linarith
      have hChar' := (hCosetEq x (d4PiCosetRep c') hx (hRepsD4 c')).mp ⟨u', hu'D4, hDiff⟩
      have hRepEq : d4PiQuotientChar (d4PiCosetRep c') = d4PiQuotientChar (d4PiCosetRep c) := by
        rw [← hChar', hc]
      have hSub := (hCosetEq (d4PiCosetRep c') (d4PiCosetRep c) (hRepsD4 c') (hRepsD4 c)).mpr hRepEq
      exact hRepsDisj c' c hne hSub
  exact ⟨hCast, hPres, hMem, ⟨hSqFwd, hSqBwd⟩, hRepsD4, hCharReps, hCharHom, hCosetEq, hRepsDisj,
    hUniqueCoset⟩

private theorem walsh_wavelet_matrix_and_parseval_identities :
    walshH4ᵀ = walshH4 ∧
    walshH4ᵀ * walshH4 = 1 ∧
    walshH4 * walshH4 = 1 ∧
    walshLowPassR * walshLowPassR = walshLowPassR ∧
    walshDetailD * walshDetailD = walshDetailD ∧
    walshLowPassR * walshDetailD = 0 ∧
    walshDetailD * walshLowPassR = 0 ∧
    walshLowPassRᵀ = walshLowPassR ∧
    walshDetailDᵀ = walshDetailD ∧
    (∀ ψ : Fin 4 → ℝ,
      vecNormSq4 (walshLowPassR.mulVec ψ) = (walshH4.mulVec ψ 0) ^ 2 ∧
      vecNormSq4 (walshDetailD.mulVec ψ) =
        (walshH4.mulVec ψ 1) ^ 2 + (walshH4.mulVec ψ 2) ^ 2 + (walshH4.mulVec ψ 3) ^ 2 ∧
      vecNormSq4 ψ = vecNormSq4 (walshLowPassR.mulVec ψ) + vecNormSq4 (walshDetailD.mulVec ψ) ∧
      vecNormSq4 ψ = ∑ c : Fin 4, (walshH4.mulVec ψ c) ^ 2 ∧
      (∑ i : Fin 4, walshLowPassR.mulVec ψ i * walshDetailD.mulVec ψ i) = 0) := by
  have hSym : walshH4ᵀ = walshH4 := by
    ext i j
    rw [Matrix.transpose_apply]
    fin_cases i <;> fin_cases j <;> simp [walshH4]
  have hInv : walshH4 * walshH4 = 1 := by
    ext i j
    rw [Matrix.mul_apply]
    fin_cases i <;> fin_cases j <;>
      (simp [walshH4, Fin.sum_univ_four]
       try norm_num)
  have hOrth : walshH4ᵀ * walshH4 = 1 := by
    rw [hSym, hInv]
  have hR2 : walshLowPassR * walshLowPassR = walshLowPassR := by
    ext i j
    rw [Matrix.mul_apply]
    fin_cases i <;> fin_cases j <;>
      (simp [walshLowPassR, walshH4, Fin.sum_univ_four]
       try norm_num)
  have hD2 : walshDetailD * walshDetailD = walshDetailD := by
    unfold walshDetailD
    rw [sub_mul, mul_sub, mul_sub, one_mul, one_mul, mul_one, hR2]
    abel
  have hRD : walshLowPassR * walshDetailD = 0 := by
    unfold walshDetailD
    rw [mul_sub, mul_one, hR2, sub_self]
  have hDR : walshDetailD * walshLowPassR = 0 := by
    unfold walshDetailD
    rw [sub_mul, one_mul, hR2, sub_self]
  have hRT : walshLowPassRᵀ = walshLowPassR := by
    ext i j
    fin_cases i <;> fin_cases j <;> simp [walshLowPassR, walshH4]
  have hDT : walshDetailDᵀ = walshDetailD := by
    unfold walshDetailD
    rw [Matrix.transpose_sub, Matrix.transpose_one, hRT]
  have hParseval : ∀ ψ : Fin 4 → ℝ,
      vecNormSq4 (walshLowPassR.mulVec ψ) = (walshH4.mulVec ψ 0) ^ 2 ∧
      vecNormSq4 (walshDetailD.mulVec ψ) =
        (walshH4.mulVec ψ 1) ^ 2 + (walshH4.mulVec ψ 2) ^ 2 + (walshH4.mulVec ψ 3) ^ 2 ∧
      vecNormSq4 ψ = vecNormSq4 (walshLowPassR.mulVec ψ) + vecNormSq4 (walshDetailD.mulVec ψ) ∧
      vecNormSq4 ψ = ∑ c : Fin 4, (walshH4.mulVec ψ c) ^ 2 ∧
      (∑ i : Fin 4, walshLowPassR.mulVec ψ i * walshDetailD.mulVec ψ i) = 0 := by
    intro ψ
    refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · simp [vecNormSq4, walshLowPassR, walshH4, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
      ring
    · simp [vecNormSq4, walshDetailD, walshLowPassR, walshH4, Matrix.mulVec, dotProduct,
        Fin.sum_univ_four]
      ring
    · simp [vecNormSq4, walshDetailD, walshLowPassR, walshH4, Matrix.mulVec, dotProduct,
        Fin.sum_univ_four]
      ring
    · simp [vecNormSq4, walshH4, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
      ring
    · simp [walshDetailD, walshLowPassR, walshH4, Matrix.mulVec, dotProduct, Fin.sum_univ_four]
      ring
  exact ⟨hSym, hOrth, hInv, hR2, hD2, hRD, hDR, hRT, hDT, hParseval⟩

private theorem exp_neg_scaleNeutralAlpha (b : ℝ) (hb : 0 < b) :
    Real.exp (-scaleNeutralAlpha b) = 1 / Real.sqrt b := by
  unfold scaleNeutralAlpha
  have hPos : 0 ≤ Real.exp ((1 / 2 : ℝ) * Real.log b) := (Real.exp_pos _).le
  have hSq : Real.exp ((1 / 2 : ℝ) * Real.log b) * Real.exp ((1 / 2 : ℝ) * Real.log b) = b := by
    rw [← Real.exp_add]
    have hSum : (1 / 2 : ℝ) * Real.log b + (1 / 2 : ℝ) * Real.log b = Real.log b := by ring
    rw [hSum, Real.exp_log hb]
  have hSqrt : Real.exp ((1 / 2 : ℝ) * Real.log b) = Real.sqrt b :=
    ((Real.sqrt_eq_iff_mul_self_eq hb.le hPos).mpr hSq.symm).symm
  rw [Real.exp_neg, hSqrt, one_div]

private theorem scale_neutral_threshold_identities :
    (∀ b : ℝ, 0 < b → Real.exp (-scaleNeutralAlpha b) = 1 / Real.sqrt b) ∧
    (∀ b₁ b₂ : ℝ, 0 < b₁ → b₁ < b₂ →
      scaleNeutralAlpha b₁ < scaleNeutralAlpha b₂ ∧
      Real.exp (-scaleNeutralAlpha b₂) < Real.exp (-scaleNeutralAlpha b₁)) ∧
    scaleNeutralAlpha 4 = Real.log 2 ∧
    Real.exp (-scaleNeutralAlpha 4) = 1 / 2 ∧
    (1617 / 110 : ℝ) = 147 / 10 ∧
    Real.exp (-scaleNeutralAlpha (147 / 10)) = 1 / Real.sqrt (147 / 10) ∧
    Real.exp (-scaleNeutralAlpha (147 / 10)) < 1 / 2 ∧
    scaleNeutralAlpha 4 < scaleNeutralAlpha (147 / 10) := by
  have hMono : ∀ b₁ b₂ : ℝ, 0 < b₁ → b₁ < b₂ →
      scaleNeutralAlpha b₁ < scaleNeutralAlpha b₂ ∧
      Real.exp (-scaleNeutralAlpha b₂) < Real.exp (-scaleNeutralAlpha b₁) := by
    intro b₁ b₂ hb₁ hlt
    have hLog : Real.log b₁ < Real.log b₂ := Real.log_lt_log hb₁ hlt
    have hAlpha : scaleNeutralAlpha b₁ < scaleNeutralAlpha b₂ := by
      unfold scaleNeutralAlpha
      linarith
    have hExp : Real.exp (-scaleNeutralAlpha b₂) < Real.exp (-scaleNeutralAlpha b₁) :=
      Real.exp_lt_exp.mpr (by linarith)
    exact ⟨hAlpha, hExp⟩
  have hAlpha4 : scaleNeutralAlpha 4 = Real.log 2 := by
    unfold scaleNeutralAlpha
    have h4 : (4 : ℝ) = (2 : ℝ) ^ (2 : ℕ) := by norm_num
    rw [h4, Real.log_pow]
    push_cast
    ring
  have hExp4 : Real.exp (-scaleNeutralAlpha 4) = 1 / 2 := by
    rw [exp_neg_scaleNeutralAlpha 4 (by norm_num)]
    have hSqrt4 : Real.sqrt 4 = 2 := by
      rw [Real.sqrt_eq_iff_mul_self_eq (by norm_num) (by norm_num)]
      norm_num
    rw [hSqrt4]
  have hRatioEq : (1617 / 110 : ℝ) = 147 / 10 := by norm_num
  have hExpHyp : Real.exp (-scaleNeutralAlpha (147 / 10)) = 1 / Real.sqrt (147 / 10) :=
    exp_neg_scaleNeutralAlpha (147 / 10) (by norm_num)
  have hSep := hMono 4 (147 / 10) (by norm_num) (by norm_num)
  have hExpLt : Real.exp (-scaleNeutralAlpha (147 / 10)) < 1 / 2 := by
    rw [← hExp4]
    exact hSep.2
  exact ⟨exp_neg_scaleNeutralAlpha, hMono, hAlpha4, hExp4, hRatioEq, hExpHyp, hExpLt, hSep.1⟩

private def supportedOnEquiv {I : Type} [DecidableEq I] (S : Finset I) :
    subspaceSupportedOn S ≃ₗ[ℝ] (S → ℝ) where
  toFun y u := y.1 u.1
  map_add' _ _ := rfl
  map_smul' _ _ := rfl
  invFun z :=
    ⟨fun u => if h : u ∈ S then z ⟨u, h⟩ else 0, by
      intro u hu
      simp [hu]⟩
  left_inv y := by
    ext u
    by_cases h : u ∈ S
    · simp [h]
    · simp [h, y.2 u h]
  right_inv z := by
    ext u
    simp [u.2]

private theorem finrank_subspaceSupportedOn {I : Type} [Fintype I] [DecidableEq I] (S : Finset I) :
    Module.finrank ℝ (subspaceSupportedOn S) = S.card := by
  rw [(supportedOnEquiv S).finrank_eq, Module.finrank_pi, Fintype.card_coe]

private theorem ker_mul_transpose_iff {I B : Type} [Fintype I] [Fintype B] [DecidableEq I]
    (M : Matrix I B ℝ) (x : I → ℝ) :
    x ∈ LinearMap.ker (Matrix.toLin' (M * Mᵀ)) ↔ x ∈ LinearMap.ker (Matrix.toLin' Mᵀ) := by
  simp only [LinearMap.mem_ker, Matrix.toLin'_apply]
  constructor
  · intro hMMT
    have hDot : x ⬝ᵥ ((M * Mᵀ).mulVec x) = 0 := by
      rw [hMMT, dotProduct_zero]
    have hQuad : x ⬝ᵥ ((M * Mᵀ).mulVec x) = (Mᵀ.mulVec x) ⬝ᵥ (Mᵀ.mulVec x) := by
      rw [← Matrix.mulVec_mulVec]
      unfold dotProduct Matrix.mulVec
      calc
        ∑ i : I, x i * (∑ b : B, M i b * (∑ j : I, Mᵀ b j * x j))
            = ∑ i : I, ∑ b : B, x i * (M i b * (∑ j : I, Mᵀ b j * x j)) := by
              refine Finset.sum_congr rfl fun i _ => Finset.mul_sum _ _ _
        _ = ∑ b : B, ∑ i : I, x i * (M i b * (∑ j : I, Mᵀ b j * x j)) := Finset.sum_comm
        _ = ∑ b : B, (∑ i : I, Mᵀ b i * x i) * (∑ j : I, Mᵀ b j * x j) := by
              refine Finset.sum_congr rfl fun b _ => ?_
              rw [Finset.sum_mul]
              refine Finset.sum_congr rfl fun i _ => ?_
              simp only [Matrix.transpose_apply]
              ring
    have hSumSq : (∑ b : B, (Mᵀ.mulVec x b) ^ 2) = 0 := by
      rw [hQuad] at hDot
      simpa [dotProduct, sq] using hDot
    ext b
    have hSqZero : (Mᵀ.mulVec x b) ^ 2 = 0 :=
      (Finset.sum_eq_zero_iff_of_nonneg (fun c _ => sq_nonneg (Mᵀ.mulVec x c))).mp hSumSq b
        (Finset.mem_univ b)
    exact sq_eq_zero_iff.mp hSqZero
  · intro hMT
    rw [← Matrix.mulVec_mulVec, hMT, Matrix.mulVec_zero]

private theorem harmonic_poisson_rank_and_zero_eigenvalue_bound
    {I B : Type} [Fintype I] [Fintype B] [DecidableEq I] [DecidableEq B]
    (S : Finset I) (L_IB : Matrix I B ℝ) (L_II_inv : Matrix I I ℝ)
    (hZero : ∀ u : I, u ∉ S → ∀ b : B, L_IB u b = 0) :
    let M : Matrix I B ℝ := L_II_inv * (-L_IB)
    Module.finrank ℝ (LinearMap.range (Matrix.toLin' M)) ≤ S.card ∧
    Module.finrank ℝ (LinearMap.range (Matrix.toLin' (M * Mᵀ))) ≤ S.card ∧
    Fintype.card I - S.card ≤ Module.finrank ℝ (LinearMap.ker (Matrix.toLin' (M * Mᵀ))) ∧
    (∀ x : I → ℝ,
      x ∈ LinearMap.ker (Matrix.toLin' (M * Mᵀ)) ↔ x ∈ LinearMap.ker (Matrix.toLin' Mᵀ)) ∧
    (∀ L_II : Matrix I I ℝ, L_II * L_II_inv = 1 →
      ∀ z : I → ℝ, (∀ u ∈ S, z u = 0) →
        L_IIᵀ.mulVec z ∈ LinearMap.ker (Matrix.toLin' (M * Mᵀ))) := by
  intro M
  have hRangeIB : LinearMap.range (Matrix.toLin' (-L_IB)) ≤ subspaceSupportedOn S := by
    rintro y ⟨φ, rfl⟩ u hu
    simp only [Matrix.toLin'_apply, Matrix.mulVec, dotProduct, Matrix.neg_apply]
    refine Finset.sum_eq_zero fun b _ => ?_
    rw [hZero u hu b]
    ring
  have hFinIB : Module.finrank ℝ (LinearMap.range (Matrix.toLin' (-L_IB))) ≤ S.card := by
    calc
      Module.finrank ℝ (LinearMap.range (Matrix.toLin' (-L_IB)))
          ≤ Module.finrank ℝ (subspaceSupportedOn S) := Submodule.finrank_mono hRangeIB
      _ = S.card := finrank_subspaceSupportedOn S
  have hCompM :
      Matrix.toLin' M = (Matrix.toLin' L_II_inv).comp (Matrix.toLin' (-L_IB)) := by
    change Matrix.toLin' (L_II_inv * (-L_IB)) = _
    rw [Matrix.toLin'_mul]
  have hFinM : Module.finrank ℝ (LinearMap.range (Matrix.toLin' M)) ≤ S.card := by
    rw [hCompM, LinearMap.range_comp]
    exact (Submodule.finrank_map_le (Matrix.toLin' L_II_inv) _).trans hFinIB
  have hRangeMMT :
      LinearMap.range (Matrix.toLin' (M * Mᵀ)) ≤ LinearMap.range (Matrix.toLin' M) := by
    rw [Matrix.toLin'_mul, LinearMap.range_comp]
    rintro y ⟨x, _, rfl⟩
    exact ⟨x, rfl⟩
  have hFinMMT : Module.finrank ℝ (LinearMap.range (Matrix.toLin' (M * Mᵀ))) ≤ S.card :=
    (Submodule.finrank_mono hRangeMMT).trans hFinM
  have hRN :
      Module.finrank ℝ (LinearMap.range (Matrix.toLin' (M * Mᵀ))) +
        Module.finrank ℝ (LinearMap.ker (Matrix.toLin' (M * Mᵀ))) =
      Fintype.card I := by
    have h := (LinearMap.ker (Matrix.toLin' (M * Mᵀ))).finrank_quotient_add_finrank
    rw [LinearEquiv.finrank_eq (Matrix.toLin' (M * Mᵀ)).quotKerEquivRange, Module.finrank_pi] at h
    exact h
  have hNullity :
      Fintype.card I - S.card ≤ Module.finrank ℝ (LinearMap.ker (Matrix.toLin' (M * Mᵀ))) := by
    omega
  have hWitness :
      ∀ L_II : Matrix I I ℝ, L_II * L_II_inv = 1 →
        ∀ z : I → ℝ, (∀ u ∈ S, z u = 0) →
          L_IIᵀ.mulVec z ∈ LinearMap.ker (Matrix.toLin' (M * Mᵀ)) := by
    intro L_II hInv z hzS
    rw [ker_mul_transpose_iff M (L_IIᵀ.mulVec z)]
    simp only [LinearMap.mem_ker, Matrix.toLin'_apply]
    have hMT : Mᵀ = (-L_IB)ᵀ * L_II_invᵀ := by
      change (L_II_inv * (-L_IB))ᵀ = _
      exact Matrix.transpose_mul L_II_inv (-L_IB)
    have hInvT : L_II_invᵀ * L_IIᵀ = (1 : Matrix I I ℝ) := by
      rw [← Matrix.transpose_mul, hInv, Matrix.transpose_one]
    rw [hMT, Matrix.mulVec_mulVec, Matrix.mul_assoc, hInvT, Matrix.mul_one]
    ext b
    simp only [Matrix.mulVec, dotProduct, Matrix.transpose_apply, Matrix.neg_apply, Pi.zero_apply]
    refine Finset.sum_eq_zero fun u _ => ?_
    by_cases hu : u ∈ S
    · rw [hzS u hu, mul_zero]
    · rw [hZero u hu b]
      ring
  exact ⟨hFinM, hFinMMT, hNullity, ker_mul_transpose_iff M, hWitness⟩

private theorem discrete_harmonic_local_max_principle {V : Type} [Fintype V]
    (W : V → V → ℝ) (hWNonneg : ∀ u v : V, 0 ≤ W u v)
    (h : V → ℝ) (u : V) (hDegPos : 0 < ∑ v : V, W u v)
    (hHarm : (∑ v : V, W u v) * h u = ∑ v : V, W u v * h v) :
    (∀ M : ℝ, (∀ v : V, 0 < W u v → h v ≤ M) → h u ≤ M) ∧
    (∀ m : ℝ, (∀ v : V, 0 < W u v → m ≤ h v) → m ≤ h u) ∧
    ((∀ v : V, 0 < W u v → h v ≤ h u) → ∀ v : V, 0 < W u v → h v = h u) := by
  have hUp : ∀ M : ℝ, (∀ v : V, 0 < W u v → h v ≤ M) → h u ≤ M := by
    intro M hBound
    have hSumLe : (∑ v : V, W u v * h v) ≤ (∑ v : V, W u v) * M := by
      rw [Finset.sum_mul]
      refine Finset.sum_le_sum fun v _ => ?_
      rcases lt_or_eq_of_le (hWNonneg u v) with hPos | hEq
      · exact mul_le_mul_of_nonneg_left (hBound v hPos) hPos.le
      · rw [← hEq]
        simp
    rw [← hHarm] at hSumLe
    exact le_of_mul_le_mul_left hSumLe hDegPos
  have hLo : ∀ m : ℝ, (∀ v : V, 0 < W u v → m ≤ h v) → m ≤ h u := by
    intro m hBound
    have hSumGe : (∑ v : V, W u v) * m ≤ (∑ v : V, W u v * h v) := by
      rw [Finset.sum_mul]
      refine Finset.sum_le_sum fun v _ => ?_
      rcases lt_or_eq_of_le (hWNonneg u v) with hPos | hEq
      · exact mul_le_mul_of_nonneg_left (hBound v hPos) hPos.le
      · rw [← hEq]
        simp
    rw [← hHarm] at hSumGe
    exact le_of_mul_le_mul_left hSumGe hDegPos
  have hStrong :
      (∀ v : V, 0 < W u v → h v ≤ h u) → ∀ v : V, 0 < W u v → h v = h u := by
    intro hMax v hvPos
    have hDiffZero : (∑ w : V, W u w * (h u - h w)) = 0 := by
      have hExp :
          (∑ w : V, W u w * (h u - h w)) =
            (∑ w : V, W u w) * h u - (∑ w : V, W u w * h w) := by
        simp_rw [mul_sub]
        rw [Finset.sum_sub_distrib, ← Finset.sum_mul]
      rw [hExp, hHarm, sub_self]
    have hNonnegTerm : ∀ w ∈ (Finset.univ : Finset V), 0 ≤ W u w * (h u - h w) := by
      intro w _
      rcases lt_or_eq_of_le (hWNonneg u w) with hPos | hEq
      · exact mul_nonneg hPos.le (sub_nonneg.mpr (hMax w hPos))
      · rw [← hEq]
        simp
    have hTermZero : W u v * (h u - h v) = 0 :=
      (Finset.sum_eq_zero_iff_of_nonneg hNonnegTerm).mp hDiffZero v (Finset.mem_univ v)
    have hSubZero : h u - h v = 0 := (mul_eq_zero.mp hTermZero).resolve_left hvPos.ne'
    linarith
  exact ⟨hUp, hLo, hStrong⟩

private theorem reaches_boundary_deg_pos {V : Type} [Fintype V]
    (W : V → V → ℝ) (I : Finset V) (hWNonneg : ∀ u v : V, 0 ≤ W u v)
    (u : V) (hu : u ∈ I) (n : ℕ) (hReach : ReachesBoundary W I n u) :
    0 < ∑ v : V, W u v := by
  cases hReach with
  | boundary hv => exact absurd hu hv
  | @step _ _ v hWuv _ =>
      exact lt_of_lt_of_le hWuv
        (Finset.single_le_sum (fun w _ => hWNonneg u w) (Finset.mem_univ v))

private theorem reaches_boundary_propagates_max {V : Type} [Fintype V]
    (W : V → V → ℝ) (I : Finset V) (hWNonneg : ∀ u v : V, 0 ≤ W u v)
    (h : V → ℝ) (hHarm : ∀ u ∈ I, (∑ v : V, W u v) * h u = ∑ v : V, W u v * h v)
    (M0 : ℝ) (hAllLe : ∀ x : V, h x ≤ M0) :
    ∀ (n : ℕ) (u : V), ReachesBoundary W I n u → h u = M0 → ∃ b : V, b ∉ I ∧ h b = M0 := by
  intro n
  induction n with
  | zero =>
      intro u hReach hu
      cases hReach with
      | boundary hv => exact ⟨u, hv, hu⟩
  | succ n ih =>
      intro u hReach hu
      cases hReach with
      | step hWuv hNext =>
          rename_i v
          by_cases huI : u ∈ I
          · have hDegPos : 0 < ∑ w : V, W u w :=
              reaches_boundary_deg_pos W I hWNonneg u huI (n + 1)
                (ReachesBoundary.step hWuv hNext)
            have hLoc :=
              (discrete_harmonic_local_max_principle W hWNonneg h u hDegPos
                (hHarm u huI)).2.2
            have hvEq : h v = h u := hLoc (fun w _ => by rw [hu]; exact hAllLe w) v hWuv
            exact ih v hNext (by rw [hvEq, hu])
          · exact ⟨u, huI, hu⟩

private theorem discrete_harmonic_global_maximum_principle {V : Type} [Fintype V]
    (W : V → V → ℝ) (I : Finset V)
    (hWNonneg : ∀ u v : V, 0 ≤ W u v)
    (hReach : ∀ u ∈ I, ∃ n : ℕ, ReachesBoundary W I n u)
    (h : V → ℝ) (hHarm : ∀ u ∈ I, (∑ v : V, W u v) * h u = ∑ v : V, W u v * h v)
    (m M : ℝ) (hBndLo : ∀ b : V, b ∉ I → m ≤ h b) (hBndHi : ∀ b : V, b ∉ I → h b ≤ M) :
    ∀ u : V, m ≤ h u ∧ h u ≤ M := by
  have hUpper : ∀ (g : V → ℝ) (Bhi : ℝ),
      (∀ u ∈ I, (∑ v : V, W u v) * g u = ∑ v : V, W u v * g v) →
      (∀ b : V, b ∉ I → g b ≤ Bhi) →
      ∀ u : V, g u ≤ Bhi := by
    intro g Bhi hgHarm hgBnd u
    have hNonempty : (Finset.univ : Finset V).Nonempty := ⟨u, Finset.mem_univ u⟩
    obtain ⟨uMax, _, huMax⟩ := Finset.exists_max_image (Finset.univ : Finset V) g hNonempty
    have hAllLe : ∀ x : V, g x ≤ g uMax := fun x => huMax x (Finset.mem_univ x)
    have hMaxLe : g uMax ≤ Bhi := by
      by_cases huI : uMax ∈ I
      · obtain ⟨n, hn⟩ := hReach uMax huI
        obtain ⟨b, hbNotI, hgb⟩ :=
          reaches_boundary_propagates_max W I hWNonneg g hgHarm (g uMax) hAllLe n uMax hn rfl
        rw [← hgb]
        exact hgBnd b hbNotI
      · exact hgBnd uMax huI
    exact (hAllLe u).trans hMaxLe
  intro u
  refine ⟨?_, hUpper h M hHarm hBndHi u⟩
  have hNegHarm : ∀ w ∈ I, (∑ v : V, W w v) * (-h w) = ∑ v : V, W w v * (-h v) := by
    intro w hw
    calc
      (∑ v : V, W w v) * (-h w) = -((∑ v : V, W w v) * h w) := by ring
      _ = -(∑ v : V, W w v * h v) := by rw [hHarm w hw]
      _ = ∑ v : V, -(W w v * h v) := by rw [Finset.sum_neg_distrib]
      _ = ∑ v : V, W w v * (-h v) := by
            refine Finset.sum_congr rfl fun v _ => by ring
  have hNegBnd : ∀ b : V, b ∉ I → -h b ≤ -m := fun b hb => neg_le_neg (hBndLo b hb)
  have hNegLe : -h u ≤ -m := hUpper (fun x => -h x) (-m) hNegHarm hNegBnd u
  linarith

/-- **Headline Theorem 3 (Fractal `π = 1 + i` `D₄` Lattice Quotient and Walsh-Hadamard Wavelet
    Defect Balance, Scale-Neutral Branching Threshold, and Discrete Harmonic Bulk-to-Boundary Rank
    and Local/Global Maximum Principles).**

1. Proves exact `π = 1 + i` `D₄` similitude matrix identities (`M_πᵀ M_π = 2 I₄`, `det M_π = 4`,
   `M_π²` scaling by `2`), genuine integer lattice preservation `π D₄ ⊆ D₄`, exact parity
   characterization of `π D₄`, exact two-sided lattice scaling `π² D₄ = 2 D₄`, and the exact
   4-coset quotient isomorphism `D₄ / π D₄ ≅ ℤ₂ × ℤ₂` via canonical coset representatives and the
   explicit parity homomorphism `χ(x) = ((x₀ + x₁) mod 2, (x₁ + x₃) mod 2)`, together with exact
   4-channel Walsh-Hadamard orthogonal wavelet algebra (`H₄ᵀ = H₄`, `H₄ᵀ H₄ = I₄`, `R_π² = R_π`,
   `D_π² = D_π`, `R_π D_π = 0`, and Parseval balance `‖ψ‖² = ‖R_π ψ‖² + ‖D_π ψ‖² = ∑_c (H₄ ψ)_c²`).
2. Proves the exact scale-neutral branching identity `exp(-α_c) = b^{-1/2}` at `α_c = (1/2) ln b`
   for all `b > 0`, strict monotonicity in `b`, exact `D₄` wavelet match at `b = 4` (`1/2`,
   `α_c = ln 2`), and strict separation at the companion-lab outer-shell ratio `b = 147 / 10 = 1617 / 110`
   of the `1,736`-cell `{3, 3, 3, 4, 3}` half-space ball (`1 / √(147 / 10) < 1/2`).
3. Proves on arbitrary finite graphs that whenever the boundary coupling `L_{I, ∂}` vanishes outside
   the boundary-adjacent shell `S ⊆ I`, the harmonic Poisson operator `M = L_{II}⁻¹ (-L_{I, ∂})`
   satisfies `finrank(range M) ≤ |S|`, `finrank(range (M Mᵀ)) ≤ |S|`, and
   `finrank(ker (M Mᵀ)) ≥ |I| - |S|` (with explicit annihilator subspace `L_{II}ᵀ(I \ S)`),
   together with both the exact local discrete harmonic maximum/minimum/strong-rigidity principle
   and the global discrete harmonic maximum principle `m ≤ h(u) ≤ M` (deriving positive interior
   degree directly from non-negative weights and boundary reachability).

Does not prove: Concrete `625`-cell and `1,736`-cell singular-value conditioning ratios `R_∂(+)`,
explicit graph construction generating the `1,736`-cell `{3, 3, 3, 4, 3}` shell ratio `1617 / 110`
(computed deterministically in the companion TypeScript lab), or continuum PDE boundary trace regularity.
-/
theorem thm_fbcb_d4_walsh_wavelet_defect_balance_scale_threshold_and_harmonic_rank :
    -- (1) Exact pi = 1 + i D_4 similitude, genuine D_4 lattice preservation & quotient D_4 / pi D_4 = Z_2 x Z_2, and 4-channel Walsh-Hadamard wavelet balance
    ((piSimilitudeMatᵀ * piSimilitudeMat = (2 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ) ∧
      Matrix.det piSimilitudeMat = 4 ∧
      piSimilitudeMat * piSimilitudeMat =
        ![![0, -2, 0, 0], ![2, 0, 0, 0], ![0, 0, 0, -2], ![0, 0, 2, 0]] ∧
      (piSimilitudeMat * piSimilitudeMat)ᵀ * (piSimilitudeMat * piSimilitudeMat) =
        (4 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) ∧
     ((∀ i j : Fin 4, (piSimilitudeInt i j : ℝ) = piSimilitudeMat i j) ∧
      (∀ x : Fin 4 → ℤ, isD4 x → isD4 (piSimilitudeInt.mulVec x)) ∧
      (∀ x : Fin 4 → ℤ,
        (∃ u : Fin 4 → ℤ, isD4 u ∧ piSimilitudeInt.mulVec u = x) ↔
          (x 0 % 2 = x 1 % 2 ∧ x 1 % 2 = x 2 % 2 ∧ x 2 % 2 = x 3 % 2)) ∧
      ((∀ x : Fin 4 → ℤ, isD4 x →
          ∃ y : Fin 4 → ℤ, isD4 y ∧
            piSimilitudeInt.mulVec (piSimilitudeInt.mulVec x) = (2 : ℤ) • y) ∧
       (∀ y : Fin 4 → ℤ, isD4 y →
          ∃ x : Fin 4 → ℤ, isD4 x ∧
            piSimilitudeInt.mulVec (piSimilitudeInt.mulVec x) = (2 : ℤ) • y)) ∧
      (∀ c : Fin 4, isD4 (d4PiCosetRep c)) ∧
      (d4PiQuotientChar (d4PiCosetRep 0) = (0, 0) ∧
       d4PiQuotientChar (d4PiCosetRep 1) = (0, 1) ∧
       d4PiQuotientChar (d4PiCosetRep 2) = (1, 0) ∧
       d4PiQuotientChar (d4PiCosetRep 3) = (1, 1)) ∧
      (∀ x y : Fin 4 → ℤ,
        d4PiQuotientChar (x + y) =
          (((d4PiQuotientChar x).1 + (d4PiQuotientChar y).1) % 2,
           ((d4PiQuotientChar x).2 + (d4PiQuotientChar y).2) % 2)) ∧
      (∀ x y : Fin 4 → ℤ, isD4 x → isD4 y →
        ((∃ u : Fin 4 → ℤ, isD4 u ∧ piSimilitudeInt.mulVec u = x - y) ↔
          d4PiQuotientChar x = d4PiQuotientChar y)) ∧
      (∀ c₁ c₂ : Fin 4, c₁ ≠ c₂ →
        ¬ ∃ u : Fin 4 → ℤ, isD4 u ∧ piSimilitudeInt.mulVec u = d4PiCosetRep c₁ - d4PiCosetRep c₂) ∧
      (∀ x : Fin 4 → ℤ, isD4 x →
        ∃! c : Fin 4, ∃ u : Fin 4 → ℤ, isD4 u ∧ x = d4PiCosetRep c + piSimilitudeInt.mulVec u)) ∧
     (walshH4ᵀ = walshH4 ∧
      walshH4ᵀ * walshH4 = 1 ∧
      walshH4 * walshH4 = 1 ∧
      walshLowPassR * walshLowPassR = walshLowPassR ∧
      walshDetailD * walshDetailD = walshDetailD ∧
      walshLowPassR * walshDetailD = 0 ∧
      walshDetailD * walshLowPassR = 0 ∧
      walshLowPassRᵀ = walshLowPassR ∧
      walshDetailDᵀ = walshDetailD ∧
      (∀ ψ : Fin 4 → ℝ,
        vecNormSq4 (walshLowPassR.mulVec ψ) = (walshH4.mulVec ψ 0) ^ 2 ∧
        vecNormSq4 (walshDetailD.mulVec ψ) =
          (walshH4.mulVec ψ 1) ^ 2 + (walshH4.mulVec ψ 2) ^ 2 + (walshH4.mulVec ψ 3) ^ 2 ∧
        vecNormSq4 ψ = vecNormSq4 (walshLowPassR.mulVec ψ) + vecNormSq4 (walshDetailD.mulVec ψ) ∧
        vecNormSq4 ψ = ∑ c : Fin 4, (walshH4.mulVec ψ c) ^ 2 ∧
        (∑ i : Fin 4, walshLowPassR.mulVec ψ i * walshDetailD.mulVec ψ i) = 0))) ∧
    -- (2) Exact scale-neutral branching threshold V^{-1/2} = exp(-alpha_c)
    ((∀ b : ℝ, 0 < b → Real.exp (-scaleNeutralAlpha b) = 1 / Real.sqrt b) ∧
     (∀ b₁ b₂ : ℝ, 0 < b₁ → b₁ < b₂ →
       scaleNeutralAlpha b₁ < scaleNeutralAlpha b₂ ∧
       Real.exp (-scaleNeutralAlpha b₂) < Real.exp (-scaleNeutralAlpha b₁)) ∧
     scaleNeutralAlpha 4 = Real.log 2 ∧
     Real.exp (-scaleNeutralAlpha 4) = 1 / 2 ∧
     (1617 / 110 : ℝ) = 147 / 10 ∧
     Real.exp (-scaleNeutralAlpha (147 / 10)) = 1 / Real.sqrt (147 / 10) ∧
     Real.exp (-scaleNeutralAlpha (147 / 10)) < 1 / 2 ∧
     scaleNeutralAlpha 4 < scaleNeutralAlpha (147 / 10)) ∧
    -- (3) Exact discrete harmonic bulk-to-boundary rank bound, zero-eigenvalue nullity, and local/global maximum principles
    ((∀ (I B : Type) [Fintype I] [Fintype B] [DecidableEq I] [DecidableEq B]
        (S : Finset I) (L_IB : Matrix I B ℝ) (L_II_inv : Matrix I I ℝ),
        (∀ u : I, u ∉ S → ∀ b : B, L_IB u b = 0) →
          let M : Matrix I B ℝ := L_II_inv * (-L_IB)
          Module.finrank ℝ (LinearMap.range (Matrix.toLin' M)) ≤ S.card ∧
          Module.finrank ℝ (LinearMap.range (Matrix.toLin' (M * Mᵀ))) ≤ S.card ∧
          Fintype.card I - S.card ≤ Module.finrank ℝ (LinearMap.ker (Matrix.toLin' (M * Mᵀ))) ∧
          (∀ x : I → ℝ,
            x ∈ LinearMap.ker (Matrix.toLin' (M * Mᵀ)) ↔
              x ∈ LinearMap.ker (Matrix.toLin' Mᵀ)) ∧
          (∀ L_II : Matrix I I ℝ, L_II * L_II_inv = 1 →
            ∀ z : I → ℝ, (∀ u ∈ S, z u = 0) →
              L_IIᵀ.mulVec z ∈ LinearMap.ker (Matrix.toLin' (M * Mᵀ)))) ∧
     (∀ (V : Type) [Fintype V] (W : V → V → ℝ),
        (∀ u v : V, 0 ≤ W u v) →
        ∀ (h : V → ℝ) (u : V),
          0 < ∑ v : V, W u v →
          (∑ v : V, W u v) * h u = ∑ v : V, W u v * h v →
          (∀ M : ℝ, (∀ v : V, 0 < W u v → h v ≤ M) → h u ≤ M) ∧
          (∀ m : ℝ, (∀ v : V, 0 < W u v → m ≤ h v) → m ≤ h u) ∧
          ((∀ v : V, 0 < W u v → h v ≤ h u) → ∀ v : V, 0 < W u v → h v = h u)) ∧
     (∀ (V : Type) [Fintype V] (W : V → V → ℝ) (I : Finset V),
        (∀ u v : V, 0 ≤ W u v) →
        (∀ u ∈ I, ∃ n : ℕ, ReachesBoundary W I n u) →
        ∀ (h : V → ℝ),
          (∀ u ∈ I, (∑ v : V, W u v) * h u = ∑ v : V, W u v * h v) →
          ∀ m M : ℝ,
            (∀ b : V, b ∉ I → m ≤ h b) →
            (∀ b : V, b ∉ I → h b ≤ M) →
            ∀ u : V, m ≤ h u ∧ h u ≤ M)) := by
  exact ⟨⟨piSimilitude_properties, d4_pi_lattice_quotient_identities,
      walsh_wavelet_matrix_and_parseval_identities⟩,
    scale_neutral_threshold_identities,
    ⟨fun _ _ _ _ _ _ S L_IB L_II_inv hZero =>
       harmonic_poisson_rank_and_zero_eigenvalue_bound S L_IB L_II_inv hZero,
     fun _ _ W hWNonneg h u hDegPos hHarm =>
       discrete_harmonic_local_max_principle W hWNonneg h u hDegPos hHarm,
     fun _ _ W I hWNonneg hReach h hHarm m M hLo hHi =>
       discrete_harmonic_global_maximum_principle W I hWNonneg hReach h hHarm m M hLo hHi⟩⟩

end FiveDBKLSFluidGravityBusemannConformalAndD4WaveletBridge
end Vibe

end
end
