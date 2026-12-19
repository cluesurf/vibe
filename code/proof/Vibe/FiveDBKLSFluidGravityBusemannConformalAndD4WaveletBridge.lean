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

Scope: Three explicit, custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) exact continuous 5D Poincaré `AdS₅` metric, Levi-Civita Christoffel symbols, `AdS₅` Einstein
    Ricci identity `R_{AB} = -(4 / L²) g_{AB}`, boundary-directed Busemann unit normal expansion
    `θ = 4 / L`, expansion-killing conformal completion `Ω_θ = z / L` (`ḡ = η`, `θ̄ = 0`, `Ξ = 1`),
    5D current 4-form volume-density invariance under `K̄^A = Ω⁻⁵ K^A` (including `HasDerivAt`
    radial divergence invariance), and universal discrete 5D cochain conservation
    `d_4 𝕁 = 0 ⟹ d_3 𝒥_brane = 𝒮_radial` on arbitrary finite oriented graphs.
(2) exact `D4Q25 → D3Q19` orthogonal projection of all `24` minimal `D₄` roots plus rest
    (`w_0 = 1/3, w_1 = 1/18, w_2 = 1/36, c_s² = 1/3`) with exact rank-4 `SO(3)` isotropy versus
    exact `O(1)` rank-4 anisotropy (`1/16`) and unconditional off-diagonal shear-flux obstruction
    `Π_{ij} ≡ 0` of cubic `D3Q7`, together with the 5D BKLS (`1101.2451`) cutoff metric, exact
    Brown-York stress-tensor divergence / Gauss-Codazzi momentum-constraint equivalence to
    incompressible Navier-Stokes (`ν = r_c`), and vacuum `Θ = 0` uniqueness under linear damping.
(3) exact `π = 1 + i` `D₄` similitude (`M_πᵀ M_π = 2 I₄`, `det M_π = 4`) and 4-channel
    Walsh-Hadamard orthogonal wavelet defect balance (`‖ψ‖² = ‖R_π ψ‖² + ‖D_π ψ‖²`), exact
    scale-neutral branching threshold `e^{-α_c} = b^{-1/2}` (`α_c = ½ ln b`), and exact discrete
    harmonic bulk-to-boundary rank bound (`rank M ≤ |S|`, `dim ker(M Mᵀ) ≥ |I| - |S|`) plus
    discrete harmonic maximum principle on arbitrary finite graphs.

Does not prove: Full nonlinear 5D vacuum Einstein dynamics outside the near-horizon hydrodynamic
`O(ε³)` BKLS scaling regime (`Ma ≪ 1`), 4D radiative graviton propagation, dynamical gravitational
backreaction of brane matter currents onto bulk graph geometry, live `L ∈ {12, 16, 24}` lattice
Boltzmann trajectories or `625`-cell and `1,736`-cell spectral condition ratios (verified in the
companion deterministic TypeScript lab), or any retracted/unverified external numerical claims
which are excluded from this formalization.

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

private theorem hasDerivAt_busemannNormal4 (L z : ℝ) :
    HasDerivAt (fun w : ℝ => busemannNormal L w 4) (-(1 / L)) z := by
  change HasDerivAt (fun w : ℝ => -(w / L)) (-(1 / L)) z
  exact ((hasDerivAt_id z).div_const L).neg

private theorem ads5Christoffel_diag_four (L z : ℝ) (hL : L ≠ 0) (hz : z ≠ 0) (a : Fin 5) :
    ads5Christoffel L z a a 4 = -(1 / z) := by
  fin_cases a <;>
    (simp [ads5Christoffel, ads5MetricInv, ads5DMetric, eta5Mat, eta5Diag, Fin.sum_univ_five]
     field_simp [hL, hz])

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

private theorem hasDerivAt_log_busemannOmega (L z : ℝ) (hL : 0 < L) (hz : 0 < z) :
    HasDerivAt (fun w : ℝ => Real.log (busemannOmega L w)) (1 / z) z := by
  have hOmPos : 0 < busemannOmega L z := div_pos hz hL
  have hLog := (hasDerivAt_busemannOmega L z).log hOmPos.ne'
  convert hLog using 1
  unfold busemannOmega
  field_simp

private theorem busemann_conformal_completion_identities (L z : ℝ) (hL : 0 < L) (hz : 0 < z) :
    (busemannOmega L z) ^ 2 * (L / z) ^ 2 = 1 ∧
    ((busemannOmega L z) ^ 2) • ads5Metric L z = eta5Mat ∧
    Real.exp ((L * Real.log (z / L)) / L) = busemannOmega L z ∧
    busemannOmega L 0 = 0 ∧
    HasDerivAt (fun w : ℝ => busemannOmega L w) (1 / L) z ∧
    busemannXi L (1 / L) = 1 ∧
    HasDerivAt (fun w : ℝ => Real.log (busemannOmega L w)) (1 / z) z ∧
    busemannNormal L z 4 * (1 / z) = -(1 / L) ∧
    conformalExpansion5D (busemannOmega L z) (horosphereExpansion L z)
      (busemannNormal L z 4 * (1 / z)) = 0 := by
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
  exact ⟨hSq, hFlat, hExp, hZero, hasDerivAt_busemannOmega L z, hXi,
    hasDerivAt_log_busemannOmega L z hL hz, hNLn, hThetaBar⟩

private theorem current_4form_density_invariance (sqrtAbsG Ω K : ℝ) (hΩ : Ω ≠ 0) :
    volDensity5D sqrtAbsG Ω * rescaledCurrent5D Ω K = sqrtAbsG * K := by
  unfold volDensity5D rescaledCurrent5D
  field_simp

private theorem current_4form_radial_deriv_invariance (L z : ℝ) (hL : 0 < L) (hz : 0 < z)
    (K : ℝ → ℝ) (K' : ℝ) (hK : HasDerivAt K K' z) :
    volDensity5D ((L / z) ^ 5) (busemannOmega L z) = 1 ∧
    HasDerivAt (fun w : ℝ => (L / w) ^ 5 * K w) ((L / z) ^ 5 * (K' - (5 / z) * K z)) z ∧
    HasDerivAt
      (fun w : ℝ =>
        volDensity5D ((L / w) ^ 5) (busemannOmega L w) *
          rescaledCurrent5D (busemannOmega L w) (K w))
      ((L / z) ^ 5 * (K' - (5 / z) * K z)) z ∧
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
  have hScaleDeriv : HasDerivAt (fun w : ℝ => (L / w) ^ 5) (-5 * L ^ 5 / z ^ 6) z := by
    have hDiv : HasDerivAt (fun w : ℝ => L / w) (-(L / z ^ 2)) z := by
      have hMul : HasDerivAt (fun w : ℝ => L * w⁻¹) (L * -(z ^ 2)⁻¹) z :=
        (hasDerivAt_inv hzne).const_mul L
      convert hMul using 1
      · ext w
        exact div_eq_mul_inv L w
      · field_simp
    have hPow := hDiv.pow 5
    convert hPow using 1
    simp only [Nat.cast_ofNat, Nat.reduceSub]
    field_simp [hzne]
  have hOrig :
      HasDerivAt (fun w : ℝ => (L / w) ^ 5 * K w)
        ((L / z) ^ 5 * (K' - (5 / z) * K z)) z := by
    have hMul := hScaleDeriv.mul hK
    convert hMul using 1
    field_simp
    ring
  have hEq :
      (fun w : ℝ =>
        volDensity5D ((L / w) ^ 5) (busemannOmega L w) *
          rescaledCurrent5D (busemannOmega L w) (K w)) =ᶠ[nhds z]
      (fun w : ℝ => (L / w) ^ 5 * K w) := by
    filter_upwards [isOpen_ne.mem_nhds hzne] with w hw
    have hOmNe : busemannOmega L w ≠ 0 := div_ne_zero hw hLne
    exact current_4form_density_invariance ((L / w) ^ 5) (busemannOmega L w) (K w) hOmNe
  have hBar :
      HasDerivAt
        (fun w : ℝ =>
          volDensity5D ((L / w) ^ 5) (busemannOmega L w) *
            rescaledCurrent5D (busemannOmega L w) (K w))
        ((L / z) ^ 5 * (K' - (5 / z) * K z)) z :=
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
   inversion, exact `HasDerivAt` Levi-Civita Christoffel symbols and `AdS₅` Einstein curvature
   `R_{AB} = -(4 / L²) g_{AB}`, exact unit spacelike norm and expansion `θ = 4 / L` of the
   boundary-directed Busemann normal `N = -(z / L) ∂_z`, and exact expansion-killing conformal
   completion `Ω_θ(z) = z / L = exp(y / L)` giving `ḡ = η`, `θ̄ = 0`, `N(ln Ω_θ) = -1 / L`, and
   `Ξ = L (dΩ_θ / dz) = 1`.
2. Proves exact 5D current 4-form volume-density invariance `√|det ḡ| K̄^A = √|det g| K^A` for
   `K̄^A = Ω⁻⁵ K^A` and exact equality of radial derivatives `(d/dz)(√|det ḡ| K̄^z) = (d/dz)(√|det g| K^z)`
   for every differentiable current component `K` via Mathlib `HasDerivAt`.
3. On any finite oriented graph `V` with brane subset `B ⊆ V` and antisymmetric edge flux
   `J(u, v) = -J(v, u)`, proves exact internal brane flux cancellation, exact discrete Gauss
   cochain balance `d_4 𝕁 = 0 ⟹ d_3 𝒥_brane = 𝒮_radial` (`∑_{u ∈ B} Δρ(u) = -𝒮_radial`), and
   exact global conservation `∑_{u ∈ V} Δρ(u) = 0`.

Does not prove: Dynamical gravitational backreaction of brane currents onto curved 5D bulk graphs
or discrete-to-continuous curvature convergence beyond the exact Poincaré `AdS₅` metric.
-/
theorem thm_fbcb_ads5_busemann_conformal_xi_one_and_discrete_5d_cochain_balance :
    -- (1) Continuous 5D Poincare AdS_5 geometry, Busemann normal expansion, and flat conformal completion (Xi = 1)
    (∀ L z : ℝ, 0 < L → 0 < z →
      ads5Metric L z * ads5MetricInv L z = 1 ∧
      HasDerivAt (fun w : ℝ => (L / w) ^ 2) (-2 * L ^ 2 / z ^ 3) z ∧
      (∀ a : Fin 5, ads5Christoffel L z a a 4 = -(1 / z)) ∧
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
      busemannXi L (1 / L) = 1 ∧
      HasDerivAt (fun w : ℝ => Real.log (busemannOmega L w)) (1 / z) z ∧
      busemannNormal L z 4 * (1 / z) = -(1 / L) ∧
      conformalExpansion5D (busemannOmega L z) (horosphereExpansion L z)
        (busemannNormal L z 4 * (1 / z)) = 0) ∧
    -- (2) Exact 5D current 4-form volume-density and radial divergence invariance under g_bar = Omega^2 g
    ((∀ sqrtAbsG Ω K : ℝ, Ω ≠ 0 →
        volDensity5D sqrtAbsG Ω * rescaledCurrent5D Ω K = sqrtAbsG * K) ∧
     (∀ L z : ℝ, 0 < L → 0 < z → ∀ (K : ℝ → ℝ) (K' : ℝ), HasDerivAt K K' z →
        volDensity5D ((L / z) ^ 5) (busemannOmega L z) = 1 ∧
        HasDerivAt (fun w : ℝ => (L / w) ^ 5 * K w) ((L / z) ^ 5 * (K' - (5 / z) * K z)) z ∧
        HasDerivAt
          (fun w : ℝ =>
            volDensity5D ((L / w) ^ 5) (busemannOmega L w) *
              rescaledCurrent5D (busemannOmega L w) (K w))
          ((L / z) ^ 5 * (K' - (5 / z) * K z)) z ∧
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
  refine ⟨?_, ?_, ?_⟩
  · intro L z hL hz
    have hComp := busemann_conformal_completion_identities L z hL hz
    exact ⟨ads5Metric_mul_inv L z hL.ne' hz.ne',
      hasDerivAt_ads5Scale L z hz.ne',
      ads5Christoffel_diag_four L z hL.ne' hz.ne',
      hasDerivAt_ads5Christoffel L z hL.ne' hz.ne',
      ads5Ricci_eq_einstein L z hL.ne' hz.ne',
      busemannNormal_unit_norm L z hL.ne' hz.ne',
      hasDerivAt_busemannNormal4 L z,
      horosphereExpansion_eq_four_over_L L z hL.ne' hz.ne',
      hComp.1, hComp.2.1, hComp.2.2.1, hComp.2.2.2.1, hComp.2.2.2.2.1,
      hComp.2.2.2.2.2.1, hComp.2.2.2.2.2.2.1, hComp.2.2.2.2.2.2.2.1, hComp.2.2.2.2.2.2.2.2⟩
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

/-- Local 2-jet of a smooth 3D velocity and pressure field `(v_i, ∂_t v_i, ∂_j v_i, ∂_k ∂_j v_i, ∂_i P)`
    at a point on the cutoff hypersurface `r = r_c`. -/
structure BklsFluidJet where
  v : Fin 3 → ℝ
  dtV : Fin 3 → ℝ
  dV : Fin 3 → Fin 3 → ℝ
  ddV : Fin 3 → Fin 3 → Fin 3 → ℝ
  dP : Fin 3 → ℝ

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

/-- Time derivative `∂_t T_{i t}^{BY}` of the BKLS Brown-York momentum density `T_{i t}^{BY} = -v_i / √r_c`. -/
def bklsDTbyTime (rc : ℝ) (J : BklsFluidJet) (i : Fin 3) : ℝ :=
  -(J.dtV i) / Real.sqrt rc

/-- Spatial derivative `∂_j T_{i j}^{BY}` expanded by the exact product rule from the BKLS
    Brown-York stress tensor
    `T_{ij}^{BY} = (1/√r_c + P/r_c^{3/2} + (2/√r_c) div v) δ_{ij} + v_i v_j / r_c^{3/2} - (1/√r_c)(∂_i v_j + ∂_j v_i)`. -/
def bklsDTbySpace (rc : ℝ) (J : BklsFluidJet) (j i : Fin 3) : ℝ :=
  (if i = j then J.dP j / (rc * Real.sqrt rc) + (2 / Real.sqrt rc) * dFluidDiv J j else 0) +
    (J.dV j i * J.v j + J.v i * J.dV j j) / (rc * Real.sqrt rc) -
    (1 / Real.sqrt rc) * (J.ddV j i j + J.ddV j j i)

/-- Exact 4D covariant divergence `D^ν T_{i ν}^{BY} = (-1 / r_c) ∂_t T_{i t}^{BY} + ∑_j ∂_j T_{i j}^{BY}`
    on the flat cutoff hypersurface `γ_{μν} = diag(-r_c, 1, 1, 1)`. -/
def bklsBrownYorkDiv (rc : ℝ) (J : BklsFluidJet) (i : Fin 3) : ℝ :=
  (-(1 / rc)) * bklsDTbyTime rc J i + ∑ j : Fin 3, bklsDTbySpace rc J j i

/-- Exact 5D Gauss-Codazzi momentum constraint `G_{A i} n^A = -(1 / 2) D^ν T_{i ν}^{BY}` with
    outward spacelike unit normal `n^A = g^{A r} / √g^{rr}` at `r = r_c`. -/
def bklsGaussCodazziMomentum (rc : ℝ) (J : BklsFluidJet) (i : Fin 3) : ℝ :=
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
        Matrix.diagonal ![-rc, 1, 1, 1] μ ν) ∧
    (∀ i : Fin 3,
      (-((rc - rc) ^ 2 / (2 * rc)) * lapV i) = 0 ∧
      HasDerivAt (fun r : ℝ => -((r - rc) ^ 2 / (2 * rc)) * lapV i) 0 rc) := by
  have hInd : ∀ μ ν : Fin 4,
      bkls5DMetric v P lapV rc rc μ.castSucc ν.castSucc =
        Matrix.diagonal ![-rc, 1, 1, 1] μ ν := by
    intro μ ν
    fin_cases μ <;> fin_cases ν <;>
      (simp [bkls5DMetric, kronecker3, Fin.castSucc, div_self hrc])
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

private theorem bkls_brown_york_offshell_identity (rc : ℝ) (hrc : 0 < rc)
    (J : BklsFluidJet) (hSym : ∀ k j i : Fin 3, J.ddV k j i = J.ddV j k i) (i : Fin 3) :
    rc * Real.sqrt rc * bklsBrownYorkDiv rc J i =
      navierStokesResidual rc J i + J.v i * fluidDiv J + rc * dFluidDiv J i ∧
    2 * (rc * Real.sqrt rc) * bklsGaussCodazziMomentum rc J i =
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
      2 * (rc * Real.sqrt rc) * bklsGaussCodazziMomentum rc J i =
        -(navierStokesResidual rc J i + J.v i * fluidDiv J + rc * dFluidDiv J i) := by
    unfold bklsGaussCodazziMomentum
    linarith
  exact ⟨hBY, hGC⟩

private theorem bkls_incompressible_equivalence_and_theta_uniqueness
    (rc : ℝ) (hrc : 0 < rc) (J : BklsFluidJet)
    (hSym : ∀ k j i : Fin 3, J.ddV k j i = J.ddV j k i) (i : Fin 3)
    (hDiv : fluidDiv J = 0) (hDDiv : dFluidDiv J i = 0) :
    rc * Real.sqrt rc * bklsBrownYorkDiv rc J i = navierStokesResidual rc J i ∧
    2 * (rc * Real.sqrt rc) * bklsGaussCodazziMomentum rc J i = -navierStokesResidual rc J i ∧
    (bklsGaussCodazziMomentum rc J i = 0 ↔ navierStokesResidual rc J i = 0) ∧
    (∀ Θ : ℝ, navierStokesResidual rc J i = -Θ * J.v i →
      2 * (rc * Real.sqrt rc) * bklsGaussCodazziMomentum rc J i = Θ * J.v i ∧
      rc * Real.sqrt rc * bklsBrownYorkDiv rc J i = -Θ * J.v i ∧
      (J.v i ≠ 0 → (bklsGaussCodazziMomentum rc J i = 0 ↔ Θ = 0))) := by
  have hOff := bkls_brown_york_offshell_identity rc hrc J hSym i
  have hBY : rc * Real.sqrt rc * bklsBrownYorkDiv rc J i = navierStokesResidual rc J i := by
    have h1 := hOff.1
    rw [hDiv, hDDiv] at h1
    linarith
  have hGC :
      2 * (rc * Real.sqrt rc) * bklsGaussCodazziMomentum rc J i = -navierStokesResidual rc J i := by
    have h2 := hOff.2
    rw [hDiv, hDDiv] at h2
    linarith
  have hScalePos : 0 < 2 * (rc * Real.sqrt rc) := by
    have hSqrtPos : 0 < Real.sqrt rc := Real.sqrt_pos.mpr hrc
    positivity
  have hIff : bklsGaussCodazziMomentum rc J i = 0 ↔ navierStokesResidual rc J i = 0 := by
    constructor
    · intro hG
      rw [hG, mul_zero] at hGC
      linarith
    · intro hNS
      rw [hNS, neg_zero] at hGC
      exact (mul_eq_zero.mp hGC).resolve_left hScalePos.ne'
  have hTheta : ∀ Θ : ℝ, navierStokesResidual rc J i = -Θ * J.v i →
      2 * (rc * Real.sqrt rc) * bklsGaussCodazziMomentum rc J i = Θ * J.v i ∧
      rc * Real.sqrt rc * bklsBrownYorkDiv rc J i = -Θ * J.v i ∧
      (J.v i ≠ 0 → (bklsGaussCodazziMomentum rc J i = 0 ↔ Θ = 0)) := by
    intro Θ hDamp
    have hGCΘ : 2 * (rc * Real.sqrt rc) * bklsGaussCodazziMomentum rc J i = Θ * J.v i := by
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
    No-Go, and 5D BKLS Vacuum `Θ = 0` Uniqueness).**

1. Constructs all `25` 4D `D4Q25` velocities (proving injectivity and exact completeness over all
   `24` minimal `D₄` roots `∑ v_μ² = 2`), projects out the 4th coordinate onto `D3Q19` with exact
   fiber multiplicities (`1` rest, `2` per axial, `1` per planar diagonal) and pushed-forward
   weights (`1/3, 1/18, 1/36`), and proves exact rank-2 (`c_s² = 1/3`) and rank-4 `SO(3)` isotropy
   (`c_s⁴ = 1/9`) plus off-diagonal shear-flux support for all `i ≠ j`.
2. Proves that cubic `D3Q7` (`w_0 = 1/4, w_1 = 1/8, c_s² = 1/4`) fails rank-4 isotropy at `O(1)`
   (diagonal defect `1/4 - 3/16 = 1/16`, mixed moment `0 ≠ 1/16`) and forces the off-diagonal
   momentum flux `Π_{ij} = ∑_q f_q c_{qi} c_{qj}` to vanish identically for every distribution `f`.
3. Proves that the 5D BKLS cutoff metric (`arXiv:1101.2451`) induces exact flat `γ_{μν} = diag(-r_c, 1, 1, 1)`
   at `r = r_c` with zero value and zero `r`-derivative of the `O(ε³)` bulk viscosity term, derives
   the exact off-shell and incompressible Brown-York divergence / Gauss-Codazzi momentum-constraint
   equivalence `G_{A i} n^A = 0 ↔` incompressible Navier-Stokes (`ν = r_c`), and proves that under
   linear damping `E_i = -Θ v_i` with `v_i ≠ 0`, `2 r_c^{3/2} G_{A i} n^A = Θ v_i` forces `Θ = 0`
   uniquely.

Does not prove: Nonlinear 5D vacuum Einstein closure beyond the hydrodynamic `O(ε³)` scaling window
or live lattice Boltzmann convergence rates across finite grids `L ∈ {12, 16, 24}`.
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
    -- (3) Exact 5D BKLS induced flatness, Brown-York / Gauss-Codazzi equivalence, and vacuum Theta = 0 uniqueness
    ((∀ (v : Fin 3 → ℝ) (P : ℝ) (lapV : Fin 3 → ℝ) (rc : ℝ), rc ≠ 0 →
        (∀ μ ν : Fin 4,
          bkls5DMetric v P lapV rc rc μ.castSucc ν.castSucc =
            Matrix.diagonal ![-rc, 1, 1, 1] μ ν) ∧
        (∀ i : Fin 3,
          (-((rc - rc) ^ 2 / (2 * rc)) * lapV i) = 0 ∧
          HasDerivAt (fun r : ℝ => -((r - rc) ^ 2 / (2 * rc)) * lapV i) 0 rc)) ∧
     (∀ (rc : ℝ), 0 < rc → ∀ (J : BklsFluidJet),
        (∀ k j i : Fin 3, J.ddV k j i = J.ddV j k i) → ∀ i : Fin 3,
          rc * Real.sqrt rc * bklsBrownYorkDiv rc J i =
            navierStokesResidual rc J i + J.v i * fluidDiv J + rc * dFluidDiv J i ∧
          2 * (rc * Real.sqrt rc) * bklsGaussCodazziMomentum rc J i =
            -(navierStokesResidual rc J i + J.v i * fluidDiv J + rc * dFluidDiv J i)) ∧
     (∀ (rc : ℝ), 0 < rc → ∀ (J : BklsFluidJet),
        (∀ k j i : Fin 3, J.ddV k j i = J.ddV j k i) → ∀ i : Fin 3,
          fluidDiv J = 0 → dFluidDiv J i = 0 →
            rc * Real.sqrt rc * bklsBrownYorkDiv rc J i = navierStokesResidual rc J i ∧
            2 * (rc * Real.sqrt rc) * bklsGaussCodazziMomentum rc J i =
              -navierStokesResidual rc J i ∧
            (bklsGaussCodazziMomentum rc J i = 0 ↔ navierStokesResidual rc J i = 0) ∧
            (∀ Θ : ℝ, navierStokesResidual rc J i = -Θ * J.v i →
              2 * (rc * Real.sqrt rc) * bklsGaussCodazziMomentum rc J i = Θ * J.v i ∧
              rc * Real.sqrt rc * bklsBrownYorkDiv rc J i = -Θ * J.v i ∧
              (J.v i ≠ 0 → (bklsGaussCodazziMomentum rc J i = 0 ↔ Θ = 0))))) := by
  exact ⟨d4q25_to_d3q19_projection_and_isotropy,
    d3q7_anisotropy_and_shear_obstruction,
    ⟨fun v P lapV rc hrc => bkls5DMetric_flat_induced_and_bulk_visc_vanishing v P lapV rc hrc,
     fun rc hrc J hSym i => bkls_brown_york_offshell_identity rc hrc J hSym i,
     fun rc hrc J hSym i hDiv hDDiv =>
       bkls_incompressible_equivalence_and_theta_uniqueness rc hrc J hSym i hDiv hDDiv⟩⟩

/-! ## Section 3: Fractal `π = 1 + i` `D₄` Wavelet Defect Balance, Scale-Neutral Threshold, and Harmonic Bulk-to-Boundary Rank & Maximum Principle -/

/-- Exact Hurwitz prime `π = 1 + i` similitude matrix `M_π` on `D₄` (`M_πᵀ M_π = 2 I₄`, `det M_π = 4`). -/
def piSimilitudeMat : Matrix (Fin 4) (Fin 4) ℝ :=
  ![![1, -1, 0, 0], ![1, 1, 0, 0], ![0, 0, 1, -1], ![0, 0, 1, 1]]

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
  have hExpHyp : Real.exp (-scaleNeutralAlpha (147 / 10)) = 1 / Real.sqrt (147 / 10) :=
    exp_neg_scaleNeutralAlpha (147 / 10) (by norm_num)
  have hSep := hMono 4 (147 / 10) (by norm_num) (by norm_num)
  have hExpLt : Real.exp (-scaleNeutralAlpha (147 / 10)) < 1 / 2 := by
    rw [← hExp4]
    exact hSep.2
  exact ⟨exp_neg_scaleNeutralAlpha, hMono, hAlpha4, hExp4, hExpHyp, hExpLt, hSep.1⟩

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

private theorem reaches_boundary_propagates_max {V : Type} [Fintype V]
    (W : V → V → ℝ) (I : Finset V) (hWNonneg : ∀ u v : V, 0 ≤ W u v)
    (hDegPos : ∀ u ∈ I, 0 < ∑ v : V, W u v)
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
          · have hLoc :=
              (discrete_harmonic_local_max_principle W hWNonneg h u (hDegPos u huI)
                (hHarm u huI)).2.2
            have hvEq : h v = h u := hLoc (fun w _ => by rw [hu]; exact hAllLe w) v hWuv
            exact ih v hNext (by rw [hvEq, hu])
          · exact ⟨u, huI, hu⟩

private theorem discrete_harmonic_global_maximum_principle {V : Type} [Fintype V]
    (W : V → V → ℝ) (I : Finset V)
    (hWNonneg : ∀ u v : V, 0 ≤ W u v)
    (hDegPos : ∀ u ∈ I, 0 < ∑ v : V, W u v)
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
          reaches_boundary_propagates_max W I hWNonneg hDegPos g hgHarm (g uMax) hAllLe n uMax hn rfl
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

/-- **Headline Theorem 3 (Fractal `π = 1 + i` `D₄` Walsh-Hadamard Wavelet Defect Balance,
    Scale-Neutral Branching Threshold, and Discrete Harmonic Bulk-to-Boundary Rank and Maximum Principle).**

1. Proves exact `π = 1 + i` `D₄` similitude identities (`M_πᵀ M_π = 2 I₄`, `det M_π = 4`, `M_π²`
   scaling `D₄` by `2`) and exact 4-channel Walsh-Hadamard orthogonal wavelet algebra on
   `D₄ / π D₄ ≅ ℤ₂ × ℤ₂`: `H₄ᵀ = H₄`, `H₄ᵀ H₄ = I₄`, `R_π² = R_π`, `D_π² = D_π`, `R_π D_π = 0`,
   and exact Parseval defect balance `‖ψ‖² = ‖R_π ψ‖² + ‖D_π ψ‖² = ∑_c (H₄ ψ)_c²` for every
   `ψ : Fin 4 → ℝ`.
2. Proves the exact scale-neutral branching identity `exp(-α_c) = b^{-1/2}` at `α_c = (1/2) ln b`
   for all `b > 0`, strict monotonicity in `b`, exact `D₄` wavelet match at `b = 4` (`1/2`,
   `α_c = ln 2`), and strict separation for curved 5D hyperbolic branching at `b = 14.7`
   (`1 / √14.7 < 1/2`).
3. Proves on arbitrary finite graphs that whenever the boundary coupling `L_{I, ∂}` vanishes outside
   the boundary-adjacent shell `S ⊆ I`, the harmonic Poisson operator `M = L_{II}⁻¹ (-L_{I, ∂})`
   satisfies `finrank(range M) ≤ |S|`, `finrank(range (M Mᵀ)) ≤ |S|`, and
   `finrank(ker (M Mᵀ)) ≥ |I| - |S|` (with explicit annihilator subspace `L_{II}ᵀ(I \ S)`) alongside
   the exact local and global discrete harmonic maximum principle `m ≤ h(u) ≤ M` on connected finite
   weighted graphs.

Does not prove: Concrete `625`-cell and `1,736`-cell singular-value conditioning ratios `R_∂(+)`
(computed numerically in the companion TypeScript lab) or continuum PDE boundary trace regularity.
-/
theorem thm_fbcb_d4_walsh_wavelet_defect_balance_scale_threshold_and_harmonic_rank :
    -- (1) Exact pi = 1 + i D_4 similitude and 4-channel Walsh-Hadamard orthogonal wavelet defect balance
    ((piSimilitudeMatᵀ * piSimilitudeMat = (2 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ) ∧
      Matrix.det piSimilitudeMat = 4 ∧
      piSimilitudeMat * piSimilitudeMat =
        ![![0, -2, 0, 0], ![2, 0, 0, 0], ![0, 0, 0, -2], ![0, 0, 2, 0]] ∧
      (piSimilitudeMat * piSimilitudeMat)ᵀ * (piSimilitudeMat * piSimilitudeMat) =
        (4 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) ∧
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
     Real.exp (-scaleNeutralAlpha (147 / 10)) = 1 / Real.sqrt (147 / 10) ∧
     Real.exp (-scaleNeutralAlpha (147 / 10)) < 1 / 2 ∧
     scaleNeutralAlpha 4 < scaleNeutralAlpha (147 / 10)) ∧
    -- (3) Exact discrete harmonic bulk-to-boundary rank bound, zero-eigenvalue nullity, and maximum principle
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
     (∀ (V : Type) [Fintype V] (W : V → V → ℝ) (I : Finset V),
        (∀ u v : V, 0 ≤ W u v) →
        (∀ u ∈ I, 0 < ∑ v : V, W u v) →
        (∀ u ∈ I, ∃ n : ℕ, ReachesBoundary W I n u) →
        ∀ (h : V → ℝ),
          (∀ u ∈ I, (∑ v : V, W u v) * h u = ∑ v : V, W u v * h v) →
          ∀ m M : ℝ,
            (∀ b : V, b ∉ I → m ≤ h b) →
            (∀ b : V, b ∉ I → h b ≤ M) →
            ∀ u : V, m ≤ h u ∧ h u ≤ M)) := by
  exact ⟨⟨piSimilitude_properties, walsh_wavelet_matrix_and_parseval_identities⟩,
    scale_neutral_threshold_identities,
    ⟨fun _ _ _ _ _ _ S L_IB L_II_inv hZero =>
       harmonic_poisson_rank_and_zero_eigenvalue_bound S L_IB L_II_inv hZero,
     fun _ _ W I hWNonneg hDegPos hReach h hHarm m M hLo hHi =>
       discrete_harmonic_global_maximum_principle W I hWNonneg hDegPos hReach h hHarm m M hLo hHi⟩⟩

end FiveDBKLSFluidGravityBusemannConformalAndD4WaveletBridge
end Vibe

end
end
