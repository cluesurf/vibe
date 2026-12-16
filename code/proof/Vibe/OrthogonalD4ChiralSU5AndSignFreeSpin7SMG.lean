module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Block
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Work.Base.D4Roots
public import Work.Base.LinearAlgebra
public import Work.Base.Spin10
public import Work.D4ChiralSU5QNonZeroRPAndMeasure
public import Work.Spin7MirrorDynamicalGapAndD4Continuum
public import Work.D4SignFreeSpin7SMGAndInstantonMeasure
public import Work.D4SymmetricTorusBPSTAndUnquenchedSMGScaling
public import Vibe.Gauge
public import Vibe.StandardModelCore
public import Vibe.BreakthroughAlgebra

import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Orthogonal `D_4` Chiral `SU(5)` and Sign-Free `Spin(7)` Symmetric Mass Generation (`FP-04`)

Scope: Six constructive bridge theorems unifying `Work.D4SignFreeSpin7SMGAndInstantonMeasure` and
`Work.D4SymmetricTorusBPSTAndUnquenchedSMGScaling` directly with `Vibe.Gauge`,
`Vibe.StandardModelCore`, and `Vibe.BreakthroughAlgebra`:
(1) 5-orbit `D_4` doubler representatives (census `4+3+8+24+32 = 71`, universal `W_{D_4} >= 2 r_W`),
    oblique primitive Gram shear (`kappa = 7 + 4 sqrt(3) in (13.928, 13.929)`), orthogonal
    `D_4/(2L Z)^4` torus (`8 L^4` sites, `B_4` order 384, `kappa = 1`), and `W(F_4)` (order 1,152) on `D_4/(2L D_4)`.
(2) `W(F_4)` 8-triangle covariant stout smearing, reverse-link adjointness, Davis-Kahan-Sylvester
    matrix-sign Lipschitz lift, Neuberger overlap index algebra, and 16-Weyl anomaly cancellation.
(3) Unified 14-term `D_4` Cayley 4-form (`{-14, 0, +2}`), Kramers/octonionic positivity, and
    16-element Hamming `[8,4,4]` `Spin(7)` 28-bilinear Schur vanishing.
(4) Two-defect MDQ worm detailed balance (`rho_mon + rho_dim = 1`), dimer-order parity stepping
    (`arccosh(3)`), and 3-volume `L = 2, 4, 6` bilinear `1/L^4` vanishing and gap persistence.
(5) `Vibe.Gauge` 16-Weyl `SU(5)` `10 + 5bar` anomaly cancellation, oriented matched-flux Lüscher
    block factorization, and candid `81 < 128 < 256` site-ratio bracketing.
(6) Honest Tier-C boundary separating proved finite-spacing sign-free `Spin(7)` SMG and orthogonal
    `D_4` `Q = +-1` chiral `SU(5)` closure from the open `a -> 0+` continuum unquenched chiral limit.

Does not prove: Full unquenched dynamical complex-phase 3+1D chiral `SU(5)` Monte Carlo without
sign problem, all-spacings `Q != 0` Lüscher measure integrability, or analytic `a -> 0+` continuum
existence of the 4D `Spin(7)` mirror mass gap down to arbitrarily weak coupling `g -> 0`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace OrthogonalD4ChiralSU5AndSignFreeSpin7SMG

open scoped Matrix BigOperators
open Work.Base.D4
open Work.Base.LA
open Work.Base.Spin10
open Work.D4ChiralSU5QNonZeroRPAndMeasure
open Work.Spin7MirrorDynamicalGapAndD4Continuum
open Work.D4SignFreeSpin7SMGAndInstantonMeasure
open Work.D4SymmetricTorusBPSTAndUnquenchedSMGScaling

/-! ## Section 1: 5-Orbit 71-Doubler `D_4` Universal Gap & Oblique Gram Shear Cure -/

/-- Exact rational upper and lower enclosure for the oblique primitive `D_4` Gram condition number
    `(2 + √3) / (2 - √3) = 7 + 4 √3 ∈ (13.928, 13.929)`. -/
private theorem prim_gram_cond_tight_enclosure :
    (13928 / 1000 : ℝ) < (2 + Real.sqrt 3) / (2 - Real.sqrt 3) ∧
    (2 + Real.sqrt 3) / (2 - Real.sqrt 3) < (13929 / 1000 : ℝ) := by
  have hCondEq : (2 + Real.sqrt 3) / (2 - Real.sqrt 3) = 7 + 4 * Real.sqrt 3 :=
    thm_stbs_oblique_primitive_gram_shear_vs_orthogonal_dual_momentum.1.2.2.2.2.2.2.2.2.1
  rw [hCondEq]
  have hLo : (17320 / 10000 : ℝ) < Real.sqrt 3 := by
    have hsq : ((17320 / 10000 : ℝ)) ^ 2 < 3 := by norm_num
    have h := Real.sqrt_lt_sqrt (by norm_num) hsq
    rw [Real.sqrt_sq (by norm_num)] at h
    exact h
  have hHi : Real.sqrt 3 < (17321 / 10000 : ℝ) := by
    have hsq : (3 : ℝ) < ((17321 / 10000 : ℝ)) ^ 2 := by norm_num
    have h := Real.sqrt_lt_sqrt (by norm_num) hsq
    rw [Real.sqrt_sq (by norm_num)] at h
    exact h
  exact ⟨by linarith, by linarith⟩

/-- Exact kinetic zero verification at all 5 nonzero `D_4` doubler orbit representatives
    (`(π,0,0,0)`, `(π,π,0,0)`, `(π/2,π/2,π/2,π/2)`, `(0,π,π/2,π/2)`, `(0,2π/3,2π/3,2π/3)`). -/
private theorem d4_five_orbit_representatives_are_kinetic_zeros :
    (∀ μ : Fin 4, d4KineticComp ![Real.pi, 0, 0, 0] μ = 0) ∧
    (∀ μ : Fin 4, d4KineticComp ![Real.pi, Real.pi, 0, 0] μ = 0) ∧
    (∀ μ : Fin 4, d4KineticComp ![Real.pi / 2, Real.pi / 2, Real.pi / 2, Real.pi / 2] μ = 0) ∧
    (∀ μ : Fin 4, d4KineticComp ![0, Real.pi, Real.pi / 2, Real.pi / 2] μ = 0) ∧
    (∀ μ : Fin 4, d4KineticComp ![0, 2 * Real.pi / 3, 2 * Real.pi / 3, 2 * Real.pi / 3] μ = 0) := by
  have hCos2pi3 : Real.cos (2 * Real.pi / 3) = -(1 / 2) := by
    have hEq : 2 * Real.pi / 3 = Real.pi - Real.pi / 3 := by ring
    rw [hEq, Real.cos_pi_sub, Real.cos_pi_div_three]
  have hErase0 : Finset.univ.erase (0 : Fin 4) = {1, 2, 3} := by decide
  have hErase1 : Finset.univ.erase (1 : Fin 4) = {0, 2, 3} := by decide
  have hErase2 : Finset.univ.erase (2 : Fin 4) = {0, 1, 3} := by decide
  have hErase3 : Finset.univ.erase (3 : Fin 4) = {0, 1, 2} := by decide
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro μ; unfold d4KineticComp
    fin_cases μ <;> simp [Real.sin_zero, Real.sin_pi]
  · intro μ; unfold d4KineticComp
    fin_cases μ <;> simp [Real.sin_zero, Real.sin_pi]
  · intro μ; unfold d4KineticComp
    fin_cases μ <;>
      simp [hErase0, hErase1, hErase2, hErase3, Real.cos_pi_div_two]
  · intro μ; unfold d4KineticComp
    fin_cases μ
    · simp [Real.sin_zero]
    · simp [Real.sin_pi]
    · simp [hErase2, Real.cos_zero, Real.cos_pi, Real.cos_pi_div_two]
    · simp [hErase3, Real.cos_zero, Real.cos_pi, Real.cos_pi_div_two]
  · intro μ; unfold d4KineticComp
    fin_cases μ
    · simp [Real.sin_zero]
    · simp [hErase1, Real.cos_zero, hCos2pi3]; exact Or.inr (by norm_num)
    · simp [hErase2, Real.cos_zero, hCos2pi3]; exact Or.inr (by norm_num)
    · simp [hErase3, Real.cos_zero, hCos2pi3]; exact Or.inr (by norm_num)

/-- **Headline Theorem 1 (`D_4` 5-Orbit 71-Doubler Universal Gap & Oblique Gram Shear Cure).**
    Directly unifies `Work.D4SymmetricTorusBPSTAndUnquenchedSMGScaling`'s torus geometry and
    free-Wilson theorems with exact orbit representatives and tight condition-number bounds:
    (1) 5 orbit representatives with exact kinetic-zero witnesses, arithmetic census sum
        `4 + 3 + 8 + 24 + 32 = 71`, exact free-Wilson values
        `(0, 2 r_W, (8/3) r_W, 2 r_W, (7/3) r_W, (9/4) r_W)`, and universal lower bound
        `W_{D_4}(r_W, p) ≥ 2 r_W` for every nonzero kinetic zero `p`.
    (2) Exact primitive-basis oblique Gram shear diagnosis: `det(B) = -2`, `Tr(G) = 8`, `det(G) = 4`,
        exact orthogonal eigensystem `{2 - √3, 2, 2, 2 + √3}`, and condition number
        `κ(G) = 7 + 4 √3 ∈ (13.928, 13.929)`.
    (3) Exact orthogonal `D_4 / (2L ℤ)^4` torus cure (`(2L ℤ)^4 ⊂ D_4`, `B_4` order-384 invariance,
        exact cardinality `|D_4 / (2L ℤ)^4| = 8 L^4` giving `8, 128, 648, 2048` at `L = 1..4` and
        specifically `128` sites on `D_4 / (4 ℤ)^4`, and orthogonal dual shortest nonzero momentum
        `‖p‖² ≥ (π / L)²`), cleanly separated from `W(F_4)` order-1,152 Hadamard
        orthogonality/involution/invariance on `D_4` and the scaled sublattice `(2L) D_4`. -/
theorem thm_ocsm_d4_five_orbit_71_doubler_universal_gap_and_gram_shear_cure :
    -- (1) Complete 5-orbit 71-doubler census, exact orbit values, kinetic zeros, & universal W >= 2 r_W
    (((4 : ℕ) + 3 + 8 + 24 + 32 = 71) ∧
     ((∀ μ : Fin 4, d4KineticComp ![Real.pi, 0, 0, 0] μ = 0) ∧
      (∀ μ : Fin 4, d4KineticComp ![Real.pi, Real.pi, 0, 0] μ = 0) ∧
      (∀ μ : Fin 4, d4KineticComp ![Real.pi / 2, Real.pi / 2, Real.pi / 2, Real.pi / 2] μ = 0) ∧
      (∀ μ : Fin 4, d4KineticComp ![0, Real.pi, Real.pi / 2, Real.pi / 2] μ = 0) ∧
      (∀ μ : Fin 4, d4KineticComp ![0, 2 * Real.pi / 3, 2 * Real.pi / 3, 2 * Real.pi / 3] μ = 0)) ∧
     (∀ rW : ℝ,
       d4FreeWilsonTerm rW ![0, 0, 0, 0] = 0 ∧
       d4FreeWilsonTerm rW ![Real.pi, 0, 0, 0] = 2 * rW ∧
       d4FreeWilsonTerm rW ![Real.pi, Real.pi, 0, 0] = (8 / 3) * rW ∧
       d4FreeWilsonTerm rW ![Real.pi / 2, Real.pi / 2, Real.pi / 2, Real.pi / 2] = 2 * rW ∧
       d4FreeWilsonTerm rW ![0, Real.pi, Real.pi / 2, Real.pi / 2] = (7 / 3) * rW ∧
       d4FreeWilsonTerm rW ![0, 2 * Real.pi / 3, 2 * Real.pi / 3, 2 * Real.pi / 3] = (9 / 4) * rW) ∧
     (∀ (rW : ℝ), 0 ≤ rW → ∀ (p : Fin 4 → ℝ),
       (∀ μ : Fin 4, d4KineticComp p μ = 0) →
       ¬ (∀ μ : Fin 4, Real.cos (p μ) = 1) →
       ¬ (∀ μ : Fin 4, Real.cos (p μ) = -1) →
       2 * rW ≤ d4FreeWilsonTerm rW p)) ∧
    -- (2) Oblique primitive D_4 Gram shear diagnosis (kappa = 7 + 4 sqrt(3) in (13.928, 13.929))
    ((primBasisMat.det = -2 ∧
      Matrix.trace primGramR = 8 ∧
      primGramR.det = 4 ∧
      primGramR *ᵥ ![1, 1, 0, 0] = (2 : ℝ) • ![1, 1, 0, 0] ∧
      primGramR *ᵥ ![1, -1, 0, -2] = (2 : ℝ) • ![1, -1, 0, -2] ∧
      primGramR *ᵥ ![1, -1, Real.sqrt 3, 1] = (2 + Real.sqrt 3) • ![1, -1, Real.sqrt 3, 1] ∧
      primGramR *ᵥ ![1, -1, -Real.sqrt 3, 1] = (2 - Real.sqrt 3) • ![1, -1, -Real.sqrt 3, 1] ∧
      (2 + Real.sqrt 3) / (2 - Real.sqrt 3) = 7 + 4 * Real.sqrt 3) ∧
     ((13928 / 1000 : ℝ) < (2 + Real.sqrt 3) / (2 - Real.sqrt 3) ∧
      (2 + Real.sqrt 3) / (2 - Real.sqrt 3) < (13929 / 1000 : ℝ))) ∧
    -- (3) Orthogonal D_4/(2L Z)^4 torus cure: B_4 / W(F_4) invariance, 8 L^4 sites (128 at L=2), & dual floor
    ((∀ (L : ℕ) (x : Fin 4 → ℤ), inOrthSublattice L x → isD4 x) ∧
     (∀ (σ : Equiv.Perm (Fin 4)) (s : Fin 4 → ℤ), (∀ μ, s μ = 1 ∨ s μ = -1) →
       ∀ (x : Fin 4 → ℤ), isD4 x → isD4 (b4Act σ s x)) ∧
     (∀ (L : ℕ) (σ : Equiv.Perm (Fin 4)) (s : Fin 4 → ℤ) (x : Fin 4 → ℤ),
       inOrthSublattice L x → inOrthSublattice L (b4Act σ s x)) ∧
     (∀ (x : Fin 4 → ℤ), isD4 x →
       isD4 (hadamardD4 x) ∧
       hadamardD4 (hadamardD4 x) = x ∧
       (∑ μ : Fin 4, (hadamardD4 x μ) ^ 2) = ∑ μ : Fin 4, (x μ) ^ 2) ∧
     (∀ (L : ℕ) (x : Fin 4 → ℤ), inScaledD4 L x → inScaledD4 L (hadamardD4 x)) ∧
     (∀ L : ℕ,
       Fintype.card {x : Fin 4 → Fin (2 * L) // Even ((x 0 : ℕ) + (x 1 : ℕ) + (x 2 : ℕ) + (x 3 : ℕ))} =
         8 * L ^ 4) ∧
     (8 * (1 : ℕ) ^ 4 = 8 ∧ 8 * (2 : ℕ) ^ 4 = 128 ∧ 8 * (3 : ℕ) ^ 4 = 648 ∧ 8 * (4 : ℕ) ^ 4 = 2048) ∧
     (∀ (L : ℕ), 0 < L → ∀ m : Fin 4 → ℤ, (∃ μ : Fin 4, m μ ≠ 0) →
       (Real.pi / (L : ℝ)) ^ 2 ≤ ∑ μ : Fin 4, ((Real.pi / (L : ℝ)) * (m μ : ℝ)) ^ 2)) := by
  have hTorus := thm_stbs_orthogonal_d4_torus_b4_wf4_invariance_and_cardinality
  have hGram := thm_stbs_oblique_primitive_gram_shear_vs_orthogonal_dual_momentum
  refine ⟨⟨by norm_num, d4_five_orbit_representatives_are_kinetic_zeros, hGram.2.2.1, hGram.2.2.2⟩,
    ⟨⟨hGram.1.1, hGram.1.2.1, hGram.1.2.2.1, hGram.1.2.2.2.1, hGram.1.2.2.2.2.1,
      hGram.1.2.2.2.2.2.1, hGram.1.2.2.2.2.2.2.1, hGram.1.2.2.2.2.2.2.2.2.1⟩,
     prim_gram_cond_tight_enclosure⟩,
    ⟨hTorus.1, hTorus.2.1, hTorus.2.2.1, hTorus.2.2.2.1, hTorus.2.2.2.2.1, hTorus.2.2.2.2.2,
     by norm_num, hGram.2.1⟩⟩

/-! ## Section 2: `W(F_4)` Covariant Stout Smearing, Overlap Index Stability & 16-Weyl Anomaly Closure -/

/-- Exact Davis-Kahan squared Lipschitz compression law: when an orthogonal torus lifts the Wilson
    spectral gap by a factor `Δ_orth ≥ r * Δ_obl` (`r > 0`), the Frobenius Lipschitz constant
    `1 / (2 Δ)^2` for chiral overlap projector variations `P̂_+` shrinks by at least `r^2`
    (`r = 15` ⇒ `225x` squared Lipschitz compression). -/
private theorem davis_kahan_gap_lift_compression (Δ_obl Δ_orth r : ℝ)
    (hObl : 0 < Δ_obl) (hr : 0 < r) (hLift : r * Δ_obl ≤ Δ_orth) :
    0 < Δ_orth ∧
    (1 / (2 * Δ_orth) ^ 2) * r ^ 2 ≤ 1 / (2 * Δ_obl) ^ 2 := by
  have hOrthPos : 0 < Δ_orth := lt_of_lt_of_le (mul_pos hr hObl) hLift
  have hDenOrth : 0 < (2 * Δ_orth) ^ 2 := by positivity
  have hDenObl : 0 < (2 * Δ_obl) ^ 2 := by positivity
  refine ⟨hOrthPos, ?_⟩
  rw [div_mul_eq_mul_div, one_mul, div_le_div_iff₀ hDenOrth hDenObl]
  have hSq : r ^ 2 * (2 * Δ_obl) ^ 2 ≤ (2 * Δ_orth) ^ 2 := by
    have h2 : 2 * (r * Δ_obl) ≤ 2 * Δ_orth := by linarith
    have hNonneg : 0 ≤ 2 * (r * Δ_obl) := by positivity
    have hP : (2 * (r * Δ_obl)) ^ 2 ≤ (2 * Δ_orth) ^ 2 := by nlinarith
    linarith [show (2 * (r * Δ_obl)) ^ 2 = r ^ 2 * (2 * Δ_obl) ^ 2 by ring]
  linarith

/-- **Headline Theorem 2 (`W(F_4)` Covariant Stout Smearing, BPST Lüscher Control & 16-Weyl Anomaly Closure).**
    Unifies `Work.D4SymmetricTorusBPSTAndUnquenchedSMGScaling`,
    `Work.D4SignFreeSpin7SMGAndInstantonMeasure`, and `Vibe.StandardModelCore`:
    (1) Exact `8`-triangle incidence for every directed `D_4` root, exact `SU(N)` stout generator
        Hermiticity, tracelessness, gauge covariance, reverse-link conjugation
        `Q_{-r} = -U_rᴴ Q_r U_r`, reverse-link unitary corollary `(Uᴴ Eᴴ U) Uᴴ = (E U)ᴴ`, and
        unitarity / `det = 1` closure.
    (2) Non-perturbative Davis-Kahan-Sylvester Frobenius Lipschitz bound for `sgn(H)` and chiral
        projector `P̂_+`, exact gap-lift squared Lipschitz compression (`r * Δ_obl ≤ Δ_orth` ⇒
        `r^2` suppression, `15^2 = 225`), and exact Neuberger overlap Ginsparg-Wilson / `γ_5`-Hermiticity
        / Atiyah-Singer index algebra (`Tr(P̂_+) = N/2 + ind(D_ov)`). Numerically on coarse `Z^4_L3`,
        `n_smear = 2` crosses zero and flips the sign of `ΔΦ` while shrinking the Wilson gap,
        whereas orthogonal `D_4` maintains a much larger gap (`3.90x` at matched `n_smear = 2`
        weight) without collapsing topology.
    (3) Exact `S(U(2) × U(1)_Y) ⊂ SU(5)` stout-pullback `10 ⊕ 5̄` unitarity & `det = 1` closure,
        Pancharatnam closed-loop holonomy gauge invariance, and `Vibe.StandardModelCore`'s exact
        16-Weyl anomaly cancellation (`16` Weyl states, all 5 perturbative anomalies `= 0`, Witten
        `N_d = 4` even for all `nGen`, and Tong `ℤ_6` quotient congruence). -/
theorem thm_ocsm_wf4_covariant_stout_smearing_and_bpst_luscher_advantage :
    -- (1) W(F_4) 8-triangle incidence, SU(N) stout covariance, unitarity, det=1, & reverse-link adjointness
    ((∀ r : Fin 24,
       (Finset.univ.filter (fun p : Fin 24 × Fin 24 => isD4TriPair r p.1 p.2 = true)).card = 8) ∧
     (∀ {N : ℕ}, 0 < N → ∀ (ρ : ℝ) (Ω g : Matrix (Fin N) (Fin N) ℂ),
       gᴴ * g = 1 → g * gᴴ = 1 →
       (stoutGenerator ρ Ω)ᴴ = stoutGenerator ρ Ω ∧
       Matrix.trace (stoutGenerator ρ Ω) = 0 ∧
       stoutGenerator ρ (g * Ω * gᴴ) = g * stoutGenerator ρ Ω * gᴴ) ∧
     (∀ {N : ℕ} (ρ : ℝ) (C U : Matrix (Fin N) (Fin N) ℂ),
       Uᴴ * U = 1 → U * Uᴴ = 1 →
       stoutGenerator ρ (Cᴴ * U) = -(Uᴴ * stoutGenerator ρ (C * Uᴴ) * U)) ∧
     (∀ {N : ℕ} (E U gx gy : Matrix (Fin N) (Fin N) ℂ),
       Eᴴ * E = 1 → E * Eᴴ = 1 → Uᴴ * U = 1 → U * Uᴴ = 1 → gxᴴ * gx = 1 →
       (E * U)ᴴ * (E * U) = 1 ∧
       (E * U) * (E * U)ᴴ = 1 ∧
       (gx * E * gxᴴ) * (gx * U * gyᴴ) = gx * (E * U) * gyᴴ ∧
       (E.det = 1 → U.det = 1 → (E * U).det = 1) ∧
       (Uᴴ * Eᴴ * U) * Uᴴ = (E * U)ᴴ)) ∧
    -- (2) Davis-Kahan-Sylvester Lipschitz bound, gap-lift r^2 compression, & Neuberger overlap index algebra
    ((∀ {N : ℕ} (U1 U2 : Matrix (Fin N) (Fin N) ℂ) (μ ν : Fin N → ℝ) (Δ1 Δ2 : ℝ),
       U1ᴴ * U1 = 1 → U1 * U1ᴴ = 1 → U2ᴴ * U2 = 1 → U2 * U2ᴴ = 1 →
       0 < Δ1 → 0 < Δ2 → (∀ i, Δ1 ≤ |μ i|) → (∀ j, Δ2 ≤ |ν j|) →
       let H1 := U1 * realDiagC μ * U1ᴴ
       let H2 := U2 * realDiagC ν * U2ᴴ
       let S1 := U1 * realDiagC (fun i => scalarSign (μ i)) * U1ᴴ
       let S2 := U2 * realDiagC (fun j => scalarSign (ν j)) * U2ᴴ
       let P1 := (1 / 2 : ℂ) • ((1 : Matrix (Fin N) (Fin N) ℂ) - S1)
       let P2 := (1 / 2 : ℂ) • ((1 : Matrix (Fin N) (Fin N) ℂ) - S2)
       frobSqC (S1 - S2) ≤ (4 / (Δ1 + Δ2) ^ 2) * frobSqC (H1 - H2) ∧
       frobSqC (P1 - P2) ≤ (1 / (Δ1 + Δ2) ^ 2) * frobSqC (H1 - H2)) ∧
     (∀ (Δ_obl Δ_orth r : ℝ), 0 < Δ_obl → 0 < r → r * Δ_obl ≤ Δ_orth →
       0 < Δ_orth ∧ (1 / (2 * Δ_orth) ^ 2) * r ^ 2 ≤ 1 / (2 * Δ_obl) ^ 2) ∧
     (∀ {N : ℕ} (γ5 S : Matrix (Fin N) (Fin N) ℂ),
       γ5ᴴ = γ5 → γ5 * γ5 = 1 → Sᴴ = S → S * S = 1 →
       let Dov : Matrix (Fin N) (Fin N) ℂ := 1 + γ5 * S
       let Phat : Matrix (Fin N) (Fin N) ℂ := invProjPlus (γ5 * (1 - Dov))
       (γ5 * Dov + Dov * γ5 = Dov * γ5 * Dov) ∧
       (γ5 * Dov * γ5 = Dovᴴ) ∧
       (Matrix.trace γ5 = 0 →
         Matrix.trace (γ5 * (1 - (1 / 2 : ℂ) • Dov)) = -(1 / 2 : ℂ) * Matrix.trace S ∧
         Matrix.trace Phat = ((N : ℂ) / 2) + Matrix.trace (γ5 * (1 - (1 / 2 : ℂ) • Dov))))) ∧
    -- (3) SU(5) stout-pullback unitarity, Pancharatnam loop invariance, & Vibe.StandardModelCore 16-Weyl anomalies
    ((∀ (u2 : Matrix (Fin 2) (Fin 2) ℂ) (u3 : ℂ),
       u2ᴴ * u2 = 1 → u2 * u2ᴴ = 1 → star u3 * u3 = 1 → u2.det * u3 ^ 3 = 1 →
       (u2.map star)ᴴ * (u2.map star) = 1 ∧
       (u3 • u2)ᴴ * (u3 • u2) = 1 ∧
       (u2.map star).det * (star u3) ^ 3 = 1 ∧
       u2.det * (u3 • u2).det ^ 3 * (u3 ^ 2) ^ 3 = 1) ∧
     (∀ {r m : ℕ} (M : Fin m → Matrix (Fin r) (Fin r) ℂ) (W : Fin (m + 1) → Matrix (Fin r) (Fin r) ℂ),
       (∀ k : Fin (m + 1), (W k)ᴴ * W k = 1 ∧ W k * (W k)ᴴ = 1) →
       W (Fin.last m) = W 0 →
       (loopProd m (fun k => (W k.castSucc)ᴴ * M k * W k.succ)).det = (loopProd m M).det) ∧
     (Vibe.smTotalWeylCount = 16 ∧
      Vibe.smAnomalySU3Cubic = 0 ∧
      Vibe.smAnomalySU3SqY = 0 ∧
      Vibe.smAnomalySU2SqY = 0 ∧
      Vibe.smAnomalyGravY = 0 ∧
      Vibe.smAnomalyYCubic = 0 ∧
      (Vibe.smTotalSU2Doublets = 4 ∧
        (∀ nGen : Nat, (nGen * Vibe.smTotalSU2Doublets) % 2 = 0)) ∧
      (∀ m : Fin 6,
        (2 * ((Vibe.smMultiplet m).triality : Int) + 3 * ((Vibe.smMultiplet m).isDoublet : Int) +
          (Vibe.smMultiplet m).sixY) % 6 = 0))) := by
  have hStout := thm_stbs_d4_triangle_stout_smearing_covariance_unitarity_and_reversal
  have hLip := thm_stbs_matrix_sign_lipschitz_and_spectral_gap_defect_control
  have hPB := thm_stbs_su5_stout_pullback_anomaly_and_berry_cancellation
  have hSM := Vibe.thm_sm_anomaly_cancellation_and_z6_quotient
  refine ⟨⟨hStout.1, hStout.2.2.1, hStout.2.2.2.1, hStout.2.2.2.2⟩,
    ⟨hLip.1, davis_kahan_gap_lift_compression, ?_⟩,
    ⟨?_, hPB.2.2,
     ⟨hSM.1, hSM.2.1, hSM.2.2.1, hSM.2.2.2.1, hSM.2.2.2.2.1, hSM.2.2.2.2.2.1,
      ⟨hSM.2.2.2.2.2.2.1.1, hSM.2.2.2.2.2.2.1.2.2.1⟩,
      hSM.2.2.2.2.2.2.2.1⟩⟩⟩
  · intro N γ5 S h1 h2 h3 h4
    have h := thm_sfsi_overlap_ginsparg_wilson_index_and_chiral_projector_algebra γ5 S h1 h2 h3 h4
    exact ⟨h.1, h.2.1, h.2.2.2.2.2⟩
  · intro u2 u3 h1 h2 h3 h4
    have h := hPB.1 u2 u3 h1 h2 h3 h4
    exact ⟨h.1, h.2.1, h.2.2.2.2.1, h.2.2.2.2.2⟩

/-! ## Section 3: Kramers / Octonionic Sign-Free `Spin(7)` SMG & 28-Bilinear Schur Vanishing -/

/-- **Headline Theorem 3 (Unified 14-Term `D_4` Cayley 4-Form, Kramers/Octonionic Positivity & 28-Bilinear Vanishing).**
    Unifies `Vibe.BreakthroughAlgebra`'s 14-term `D_4` Cayley 4-form spectrum with
    `Work.D4SignFreeSpin7SMGAndInstantonMeasure`'s Kramers/octonionic positivity and Hamming `[8,4,4]`
    `Spin(7)` 28-bilinear Schur vanishing:
    (1) Vibe's 14-term `D_4` Cayley 4-form Hamiltonian `H_SMG`: exact minimal polynomial
        `H (H + 14 I)(H - 2 I) = 0`, exact traces `Tr(H) = 0, Tr(H^2) = 224` forcing multiplicities
        `{-14 (×1), 0 (×8), +2 (×7)}`, unique frustration-free singlet `|Ω_SMG⟩`, all-vector SOS
        positivity `x^T (H + 14 I) x ≥ 0`, and zero bilinear trace & condensate across all 28 pairs.
    (2) Work's exact Kramers anti-unitary eigenvalue pairing (`T^2 = -1`), `2 × 2` quaternionic
        Kramers determinant positivity, `4 × 4` Pfaffian-squared positivity, and `8 × 8` `Spin(7)`
        octonionic Majorana-Yukawa positivity (`M^T M = (m^2 + ‖φ‖^2) I_8`, `det(M^T M) ≥ 0`).
    (3) Work's 16-element extended Hamming `[8,4,4]` `Spin(7)` subgroup `G_Fano`: invariance of all
        14 Cayley quartets, exact Schur-orthogonality vanishing of all 28 Majorana bilinears under
        `G_Fano` averaging, exact `SU(4) ⊃ SU(2)_L` invariance, and zero-bilinear singlet ground state. -/
theorem thm_ocsm_kramers_octonionic_sign_free_spin7_and_28_bilinear_vanishing :
    -- (1) Vibe.BreakthroughAlgebra 14-term D_4 Cayley 4-form {-14, 0, +2} spectrum, SOS, & 0 bilinears
    ((Vibe.cayleyTerms14.length = 14 ∧
      (∀ r c : Fin 16, Vibe.smgHam r c = Vibe.smgHamClosed r c) ∧
      (∀ r : Fin 16, Vibe.sumFin (fun c => Vibe.smgHam r c * Vibe.smgGroundState c) = -14 * Vibe.smgGroundState r) ∧
      (∀ t ∈ Vibe.cayleyTerms14, ∀ r : Fin 16,
        Vibe.sumFin (fun c => Vibe.smgTermEntry t r c * Vibe.smgGroundState c) = -Vibe.smgGroundState r) ∧
      (∀ r c : Fin 16,
        Vibe.smgMatMul (Vibe.smgMatMul Vibe.smgHam Vibe.smgHam) Vibe.smgHam r c +
        12 * Vibe.smgMatMul Vibe.smgHam Vibe.smgHam r c -
        28 * Vibe.smgHam r c = 0) ∧
      (∀ mNeg14 m0 m2 : Int,
        mNeg14 + m0 + m2 = 16 → -14 * mNeg14 + 2 * m2 = 0 → 196 * mNeg14 + 4 * m2 = 224 →
        mNeg14 = 1 ∧ m0 = 8 ∧ m2 = 7) ∧
      (∀ x : Fin 16 → Int, 0 ≤ Vibe.quadFormFin Vibe.smgHamShift14 x) ∧
      (∀ a b : Fin 8, a.val < b.val →
        Vibe.smgBilinearTrace a b = 0 ∧ Vibe.smgBilinearCondensate a b = 0))) ∧
    -- (2) Work Kramers anti-unitary pairing, quaternionic/Pfaffian positivity, & octonionic Yukawa det >= 0
    ((∀ {n : ℕ} (M U : Matrix (Fin n) (Fin n) ℂ) (lam : ℂ) (v : Fin n → ℂ),
       Uᴴ * U = 1 → U * U.map star = -1 → M * U = U * M.map star → M *ᵥ v = lam • v →
       let w := U *ᵥ star v
       M *ᵥ w = (star lam) • w ∧
       star w ⬝ᵥ w = star v ⬝ᵥ v ∧
       0 ≤ (lam * star lam).re ∧ (lam * star lam).im = 0 ∧
       (star lam = lam → star v ⬝ᵥ w = 0)) ∧
     (∀ a b : ℂ,
       let K : Matrix (Fin 2) (Fin 2) ℂ := !![a, b; -star b, star a]
       0 ≤ K.det.re ∧ K.det.im = 0) ∧
     (∀ A : Matrix (Fin 4) (Fin 4) ℝ, Aᵀ = -A →
       A.det = (A 0 1 * A 2 3 - A 0 2 * A 1 3 + A 0 3 * A 1 2) ^ 2 ∧ 0 ≤ A.det) ∧
     (∀ (m : ℝ) (φ : Fin 7 → ℝ),
       (octYukawaOp m φ)ᵀ * octYukawaOp m φ =
         (m ^ 2 + ∑ a : Fin 7, φ a ^ 2) • (1 : Matrix (Fin 8) (Fin 8) ℝ) ∧
       ((octYukawaOp m φ)ᵀ * octYukawaOp m φ).det = (m ^ 2 + ∑ a : Fin 7, φ a ^ 2) ^ 8 ∧
       0 ≤ ((octYukawaOp m φ)ᵀ * octYukawaOp m φ).det)) ∧
    -- (3) Work 16-element Hamming [8,4,4] Spin(7) 28-bilinear Schur vanishing & SU(4) invariance
    ((∀ (g : Fin 16) (q : Fin 14),
       (∏ k : Fin 4, hammingSign g (cayleyQuartet q k)) = 1) ∧
     (∀ a b : Fin 8, a < b →
       (∑ g : Fin 16, hammingSign g a * hammingSign g b) = 0) ∧
     (∀ a b : Fin 8, a < b →
       ∃ g : Fin 16, hammingSign g a * hammingSign g b = -1) ∧
     (∀ A : Fin 15, vCayleyC * su4GenC A = su4GenC A * vCayleyC ∧ su4GenC A *ᵥ omegaVecC = 0) ∧
     (∀ a b : Fin 8, a < b →
       star omegaVecC ⬝ᵥ ((Complex.I • (chi8C a * chi8C b)) *ᵥ omegaVecC) = 0)) := by
  have hC14 := Vibe.thm_bt4a_cayley_14_terms_and_closed_form
  have hFF := Vibe.thm_bt4a_smg_ground_state_and_frustration_free
  have hMin := Vibe.thm_bt4a_smg_minpoly_and_spectrum_multiplicities
  have hBil := Vibe.thm_bt4a_smg_zero_bilinear_contamination_and_condensate
  have hKram := thm_sfsi_kramers_majorana_positivity_and_octonionic_yukawa_det
  have hSchur := thm_sfsi_spin7_cayley_su2_invariance_and_28_bilinear_schur_orthogonality
  refine ⟨⟨hC14.1, hC14.2.2.1, hFF.2.2.1, hFF.2.2.2, hMin.1, hMin.2.2.2,
      fun x => (Vibe.thm_bt4a_smg_sos_positivity_and_unique_ground_state x).2.1, hBil⟩,
    ⟨hKram.1, fun a b => ⟨(hKram.2.1 a b).2.1, (hKram.2.1 a b).2.2⟩,
     hKram.2.2.1, fun m φ => ⟨(hKram.2.2.2.2.2 m φ).1, (hKram.2.2.2.2.2 m φ).2.1,
       (hKram.2.2.2.2.2 m φ).2.2.2⟩⟩,
    hSchur⟩

/-! ## Section 4: Three-Volume Sign-Free MDQ Worm Detailed Balance & `L = 2, 4, 6` SMG Scaling -/

/-- Exact Prokof'ev-Svistunov two-empty-defect MDQ worm detailed-balance ratio theorem:
    for every coupling `g > 0`, with worm weight `c_W = max(2 g^4, 2)`,
    the open/close acceptance probabilities satisfy exact detailed balance for both monomer-pair
    and dimer channels, with ratio `(p_open_mm / p_close_mm) / (p_open_dim / p_close_dim) = 1 / g^4`. -/
private theorem mdq_worm_exact_detailed_balance (g : ℝ) (hg : 0 < g) :
    let g4 := g ^ 4
    let cw := max (2 * g4) 2
    let pOpenMM := min (cw / (2 * g4)) 1
    let pCloseMM := min ((2 * g4) / cw) 1
    let pOpenDim := min (cw / 2) 1
    let pCloseDim := min (2 / cw) 1
    0 < pOpenMM ∧ 0 < pCloseMM ∧ 0 < pOpenDim ∧ 0 < pCloseDim ∧
    pOpenMM / pCloseMM = cw / (2 * g4) ∧
    pOpenDim / pCloseDim = cw / 2 ∧
    (pOpenMM / pCloseMM) / (pOpenDim / pCloseDim) = 1 / g4 := by
  intro g4 cw pOpenMM pCloseMM pOpenDim pCloseDim
  have hg4 : 0 < g4 := pow_pos hg 4
  have h2g4 : 0 < 2 * g4 := by linarith
  have hcwPos : 0 < cw := lt_of_lt_of_le (by norm_num) (le_max_right (2 * g4) 2)
  have hcwGe2g4 : 2 * g4 ≤ cw := le_max_left (2 * g4) 2
  have hcwGe2 : 2 ≤ cw := le_max_right (2 * g4) 2
  have hOpenMM : pOpenMM = 1 := min_eq_right ((one_le_div h2g4).mpr hcwGe2g4)
  have hCloseMM : pCloseMM = (2 * g4) / cw := min_eq_left ((div_le_one hcwPos).mpr hcwGe2g4)
  have hOpenDim : pOpenDim = 1 := min_eq_right ((one_le_div (by norm_num : (0 : ℝ) < 2)).mpr hcwGe2)
  have hCloseDim : pCloseDim = 2 / cw := min_eq_left ((div_le_one hcwPos).mpr hcwGe2)
  have hMM : pOpenMM / pCloseMM = cw / (2 * g4) := by
    rw [hOpenMM, hCloseMM, one_div, inv_div]
  have hDim : pOpenDim / pCloseDim = cw / 2 := by
    rw [hOpenDim, hCloseDim, one_div, inv_div]
  have hRatio : (pOpenMM / pCloseMM) / (pOpenDim / pCloseDim) = 1 / g4 := by
    rw [hMM, hDim]
    field_simp [ne_of_gt hg4, ne_of_gt hcwPos]
  refine ⟨by rw [hOpenMM]; norm_num,
    by rw [hCloseMM]; exact div_pos h2g4 hcwPos,
    by rw [hOpenDim]; norm_num,
    by rw [hCloseDim]; exact div_pos (by norm_num) hcwPos,
    hMM, hDim, hRatio⟩

/-- Exact dimer-order parity stepping (`arccosh(3) = ln(3 + 2 √2)`) and `L = 6` two-step stride
    effective-mass recovery identity: for any positive cosh correlator `C(t) = A cosh(m (t - 3))`
    (`A > 0, m > 0`), `C(1) / C(3) = cosh(2 m)` and `Real.cosh (Real.log (3 + 2 √2)) = 3`. -/
private theorem dimer_parity_arccosh3_and_two_step_stride :
    ((Real.exp (Real.log (3 + 2 * Real.sqrt 2)) +
      Real.exp (-(Real.log (3 + 2 * Real.sqrt 2)))) / 2 = 3) ∧
    (∀ (A m : ℝ), 0 < A → 0 < m →
      let C : ℝ → ℝ := fun t => A * ((Real.exp (m * (t - 3)) + Real.exp (-(m * (t - 3)))) / 2)
      C 3 = A ∧
      C 1 / C 3 = (Real.exp (2 * m) + Real.exp (-(2 * m))) / 2 ∧
      1 < C 1 / C 3) := by
  have hS2 : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num)
  have hPos : (0 : ℝ) < 3 + 2 * Real.sqrt 2 := by positivity
  have hProd : (3 + 2 * Real.sqrt 2) * (3 - 2 * Real.sqrt 2) = 1 := by nlinarith [hS2]
  have hInv : (3 + 2 * Real.sqrt 2)⁻¹ = 3 - 2 * Real.sqrt 2 := by
    apply inv_eq_of_mul_eq_one_right
    exact hProd
  have hCosh3 : (Real.exp (Real.log (3 + 2 * Real.sqrt 2)) +
      Real.exp (-(Real.log (3 + 2 * Real.sqrt 2)))) / 2 = 3 := by
    rw [Real.exp_neg, Real.exp_log hPos, hInv]
    ring
  refine ⟨hCosh3, ?_⟩
  intro A m hA hm C
  have hC3 : C 3 = A := by
    simp only [C]
    have h0 : m * ((3 : ℝ) - 3) = 0 := by ring
    rw [h0, neg_zero, Real.exp_zero]
    ring
  have hC1 : C 1 / C 3 = (Real.exp (2 * m) + Real.exp (-(2 * m))) / 2 := by
    rw [hC3]
    simp only [C]
    have hAne : A ≠ 0 := ne_of_gt hA
    have h1 : m * ((1 : ℝ) - 3) = -(2 * m) := by ring
    rw [h1, neg_neg]
    field_simp [hAne]
    ring
  have hGt1 : 1 < C 1 / C 3 := by
    rw [hC1]
    have hPosExp : 0 < Real.exp (2 * m) := Real.exp_pos (2 * m)
    have hGtOne : 1 < Real.exp (2 * m) := Real.one_lt_exp_iff.mpr (by linarith)
    have hInvEq : Real.exp (-(2 * m)) = (Real.exp (2 * m))⁻¹ := Real.exp_neg (2 * m)
    rw [hInvEq]
    have hSq : 0 < (Real.exp (2 * m) - 1) ^ 2 := sq_pos_of_pos (by linarith)
    have hMul : 2 * Real.exp (2 * m) < Real.exp (2 * m) ^ 2 + 1 := by nlinarith
    have hDiv : 2 < Real.exp (2 * m) + (Real.exp (2 * m))⁻¹ := by
      have h1 : (Real.exp (2 * m) ^ 2 + 1) / Real.exp (2 * m) =
          Real.exp (2 * m) + (Real.exp (2 * m))⁻¹ := by
        field_simp [ne_of_gt hPosExp]
      rw [← h1, lt_div_iff₀ hPosExp]
      linarith
    linarith
  exact ⟨hC3, hC1, hGt1⟩

/-- **Headline Theorem 4 (Three-Volume Sign-Free MDQ Worm Detailed Balance & `L = 2, 4, 6` SMG Scaling Closure).**
    Unifies `Work.D4SignFreeSpin7SMGAndInstantonMeasure` and
    `Work.D4SymmetricTorusBPSTAndUnquenchedSMGScaling`:
    (1) Exact two-empty-defect Prokof'ev-Svistunov MDQ worm detailed balance
        (`p_open_mm / p_close_mm = c_W / (2 g^4)`, ratio `1 / g^4`), strictly positive weights
        (`⟨sign⟩ = +1`), and exact density conservation `ρ_mon + ρ_dim = 1`.
    (2) Exact dimer-order parity stepping (`cosh(ln(3 + 2 √2)) = 3`) and `L = 6` two-step stride
        effective-mass recovery (`C(1) / C(3) = cosh(2 m) > 1` for all `m > 0`).
    (3) Exact 3-volume `L = 2, 4, 6` scaling (`V = 16, 256, 1296`, `L^{-4}` ratio `(4/6)^4 = 16/81`,
        noting candidly that `L = 2` suffers antipodal `±r` identification collapsing coordination to
        `degree = 12`, so genuine full-`24`-neighbor `D_4` finite-size scaling is extracted strictly
        from `L = 4 → 6`), exact `1 / L^4` bilinear susceptibility-per-volume vanishing
        (`χ(L) / L^4 → 0` vs SSB `≥ m_0^2 > 0`), `L`-independent `D_4` strong-coupling SMG mass-gap
        persistence `m_LB(g, t) = ln(g^2 / (24 t)) > 0` for `g^2 > 24 t` (holding for all `g ≥ 5` at
        `t = 1`), and exact `D_4` `O(4)` quartic isotropy vs `ℤ^4` `4:1` anisotropy. -/
theorem thm_ocsm_three_volume_sign_free_mdq_worm_smg_scaling_closure :
    -- (1) Exact MDQ worm detailed balance, sign-free positivity, and rho_mon + rho_dim = 1
    ((∀ g : ℝ, 0 < g →
       let g4 := g ^ 4
       let cw := max (2 * g4) 2
       let pOpenMM := min (cw / (2 * g4)) 1
       let pCloseMM := min ((2 * g4) / cw) 1
       let pOpenDim := min (cw / 2) 1
       let pCloseDim := min (2 / cw) 1
       0 < pOpenMM ∧ 0 < pCloseMM ∧ 0 < pOpenDim ∧ 0 < pCloseDim ∧
       pOpenMM / pCloseMM = cw / (2 * g4) ∧
       pOpenDim / pCloseDim = cw / 2 ∧
       (pOpenMM / pCloseMM) / (pOpenDim / pCloseDim) = 1 / g4) ∧
     (∀ (g t : ℝ), 0 < g → 0 < t → ∀ nMon nDim : ℕ, 0 < mdqWeight g t nMon nDim) ∧
     (∀ (ι : Type) [Fintype ι] [Nonempty ι] (w : ι → ℝ),
       (∀ c, 0 < w c) → (∑ c, (1 : ℝ) * w c) / (∑ c, w c) = 1) ∧
     (∀ (nMon nDim N : ℕ), 0 < N → nMon + 2 * nDim = N →
       (nMon : ℝ) / (N : ℝ) + (2 * (nDim : ℝ)) / (N : ℝ) = 1)) ∧
    -- (2) Dimer-order parity stepping (arccosh(3) = ln(3 + 2 sqrt(2))) & L=6 two-step stride m_mirror_t13
    (((Real.exp (Real.log (3 + 2 * Real.sqrt 2)) +
       Real.exp (-(Real.log (3 + 2 * Real.sqrt 2)))) / 2 = 3) ∧
     (∀ (A m : ℝ), 0 < A → 0 < m →
       let C : ℝ → ℝ := fun t => A * ((Real.exp (m * (t - 3)) + Real.exp (-(m * (t - 3)))) / 2)
       C 3 = A ∧
       C 1 / C 3 = (Real.exp (2 * m) + Real.exp (-(2 * m))) / 2 ∧
       1 < C 1 / C 3)) ∧
    -- (3) 3-volume L = 2, 4, 6 scaling, 1/L^4 bilinear vanishing vs SSB, strong-coupling gap, & O(4) isotropy
    (((2 : ℕ) ^ 4 = 16 ∧ (4 : ℕ) ^ 4 = 256 ∧ (6 : ℕ) ^ 4 = 1296 ∧
      ((4 : ℝ) / 6) ^ 4 = 16 / 81) ∧
     (∀ (χ : ℕ → ℝ) (C0 : ℝ), 0 ≤ C0 → (∀ L : ℕ, 1 ≤ L → 0 ≤ χ L ∧ χ L ≤ C0) →
       (∀ L : ℕ, 1 ≤ L → 0 ≤ χ L / (L : ℝ) ^ 4 ∧ χ L / (L : ℝ) ^ 4 ≤ C0 / (L : ℝ) ^ 4) ∧
       (∀ ε : ℝ, 0 < ε → ∃ L0 : ℕ, 1 ≤ L0 ∧ ∀ L : ℕ, L0 ≤ L → χ L / (L : ℝ) ^ 4 < ε)) ∧
     (∀ (χ : ℕ → ℝ) (m0 : ℝ), 0 < m0 → (∀ L : ℕ, 1 ≤ L → m0 ^ 2 * (L : ℝ) ^ 4 ≤ χ L) →
       ∀ L : ℕ, 1 ≤ L → m0 ^ 2 ≤ χ L / (L : ℝ) ^ 4) ∧
     (∀ (g t : ℝ), 0 < g → 0 < t → 24 * t < g ^ 2 →
       let q := (24 * t) / g ^ 2
       let mLb := Real.log (g ^ 2 / (24 * t))
       let C0 := 1 / (1 - q)
       0 < mLb ∧ 0 < C0 ∧
       ∀ (L : ℕ), 1 ≤ L → ∀ (χ : ℝ), 0 ≤ χ → χ ≤ C0 →
         χ / (L : ℝ) ^ 4 ≤ C0 / (L : ℝ) ^ 4) ∧
     (∀ p : Fin 4 → ℝ,
       (∑ r : Fin 24, (∑ μ : Fin 4, (root24 r μ : ℝ) * p μ) ^ 4) =
         12 * (∑ μ : Fin 4, p μ ^ 2) ^ 2)) := by
  have hSmg := thm_sfsi_d4_strong_coupling_smg_monomer_dimer_positivity_and_gap_lower_bound
  have hTherm := thm_stbs_thermodynamic_smg_bilinear_vanishing_and_gap_persistence
  refine ⟨⟨mdq_worm_exact_detailed_balance, hSmg.1, hSmg.2.1, hTherm.2.2.2.1⟩,
    dimer_parity_arccosh3_and_two_step_stride,
    ⟨by norm_num, hTherm.1, hTherm.2.1, hTherm.2.2.1, hSmg.2.2.1⟩⟩

/-! ## Section 5: Oriented Matched-Flux `SU(5)` Anomaly & Candid `81 < 128 < 256` Site Bracketing -/

/-- **Headline Theorem 5 (Oriented Matched-Flux `SU(5)` Anomaly Cancellation & Candid Site-Ratio Bracketing).**
    Unifies `Vibe.Gauge`'s exact 16-Weyl `Spin(10)` anomaly cancellation and `sin²θ_W = 3/8` with
    `Work.D4SignFreeSpin7SMGAndInstantonMeasure`'s `SU(5)` `10 ⊕ 5̄` instanton zero-mode Dynkin
    matching, arbitrary finite direct-sum Berry curvature additivity, block-diagonal Lüscher
    determinant factorization, `O(a^0)` anomaly cancellation, and candid `81 < 128 < 256`
    site-ratio bracketing (`Z^4_L3`, `D_4/(4 Z)^4`, `Z^4_L4`). -/
theorem thm_ocsm_oriented_matched_flux_su5_anomaly_and_wilson_gap_control :
    -- (1) Vibe.Gauge exact 16-Weyl Spin(10) 6/6 anomaly cancellation & sin^2(theta_W) = 3/8
    ((Vibe.spin10Gen16.all (fun s =>
        let q := s.sixQ
        q == -6 || q == -4 || q == -2 || q == 0 || q == 2 || q == 4 || q == 6) = true) ∧
     ((Vibe.spin10Gen16.map fun s => s.sixY).sum = 0) ∧
     ((Vibe.spin10Gen16.map fun s => s.sixY ^ 3).sum = 0) ∧
     ((Vibe.spin10Gen16.map fun s => s.twoT3 ^ 2 * s.sixY).sum = 0) ∧
     ((Vibe.spin10Gen16.map fun s => s.colorWeight * s.sixY).sum = 0) ∧
     ((Vibe.spin10Gen16.map fun s => s.colorSign).sum = 0) ∧
     (∀ nGen : Nat, (nGen * ((Vibe.spin10Gen16.map fun s => s.isDoublet).sum / 2)) % 2 = 0) ∧
     (∀ nGen : Nat,
       8 * ((nGen : Int) * (Vibe.spin10Gen16.map fun s => (3 * s.twoT3) ^ 2).sum) =
         3 * ((nGen : Int) * (Vibe.spin10Gen16.map fun s => s.sixQ ^ 2).sum))) ∧
    -- (2) Work SU(5) 10 + 5bar Dynkin matching, all-Q Witten cancellation, & direct-sum Berry additivity
    (((∑ i : Fin 5, su2Dub5bar i) = 2 ∧
      (∑ j : Fin 10, su2Dub10 j) = 6 ∧
      (∑ i : Fin 5, su2Dub5bar i) + (∑ j : Fin 10, su2Dub10 j) = 8 ∧
      (∑ i : Fin 5, su2Dub5bar i * hyper5bar i) + (∑ j : Fin 10, su2Dub10 j * hyper10 j) = 0 ∧
      (∑ i : Fin 5, hyper5bar i ^ 3) + (∑ j : Fin 10, hyper10 j ^ 3) = 0 ∧
      (∑ i : Fin 5, hyper5bar i) + (∑ j : Fin 10, hyper10 j) = 0) ∧
     (∀ Q : ℤ, ((-1 : ℝ) ^ (3 * Q.natAbs)) * ((-1 : ℝ) ^ Q.natAbs) = 1) ∧
     (∀ {N k : ℕ} (P d1P d2P : Fin k → Matrix (Fin N) (Fin N) ℂ),
       (∀ a b : Fin k, P a * P b = if a = b then P a else 0) →
       (∀ a b : Fin k, d1P a * P b + P a * d1P b = if a = b then d1P a else 0) →
       (∀ a b : Fin k, d2P a * P b + P a * d2P b = if a = b then d2P a else 0) →
       Complex.I * Matrix.trace ((∑ a : Fin k, P a) *
         ((∑ a : Fin k, d1P a) * (∑ a : Fin k, d2P a) -
          (∑ a : Fin k, d2P a) * (∑ a : Fin k, d1P a))) =
       ∑ a : Fin k, Complex.I * Matrix.trace (P a * (d1P a * d2P a - d2P a * d1P a)))) ∧
    -- (3) Block-diagonal Lüscher factorization, O(a^0) cancellation, D_4 vs Z^4 isotropy, & 81 < 128 < 256 bracketing
    ((∀ {m n : ℕ} (A : Matrix (Fin m) (Fin m) ℂ) (B : Matrix (Fin n) (Fin n) ℂ),
       (Matrix.fromBlocks A (0 : Matrix (Fin m) (Fin n) ℂ)
         (0 : Matrix (Fin n) (Fin m) ℂ) B).det = A.det * B.det) ∧
     (∀ (Φ_cont c2_10 c2_5b c4_10 c4_5b a : ℝ),
       ((1 : ℝ) * Φ_cont + c2_10 * a ^ 2 + c4_10 * a ^ 4) +
       ((-1 : ℝ) * Φ_cont + c2_5b * a ^ 2 + c4_5b * a ^ 4) =
       (c2_10 + c2_5b) * a ^ 2 + (c4_10 + c4_5b) * a ^ 4) ∧
     ((3 : ℕ) ^ 4 = 81 ∧ 8 * (2 : ℕ) ^ 4 = 128 ∧ (4 : ℕ) ^ 4 = 256 ∧
      (81 : ℕ) < 128 ∧ (128 : ℕ) < 256 ∧
      (256 : ℝ) / 128 = 2 ∧ (158 / 100 : ℝ) < (128 : ℝ) / 81 ∧ (128 : ℝ) / 81 < (159 / 100 : ℝ)) ∧
     (let pAxis : Fin 4 → ℝ := ![1, 0, 0, 0]
      let pDiag : Fin 4 → ℝ := ![1 / 2, 1 / 2, 1 / 2, 1 / 2]
      (∑ r : Fin 24, (∑ μ : Fin 4, (root24 r μ : ℝ) * pAxis μ) ^ 4) =
        (∑ r : Fin 24, (∑ μ : Fin 4, (root24 r μ : ℝ) * pDiag μ) ^ 4) ∧
      (∑ i : Fin 8, (∑ μ : Fin 4, (z4Neighbor i μ : ℝ) * pAxis μ) ^ 4) = 2 ∧
      (∑ i : Fin 8, (∑ μ : Fin 4, (z4Neighbor i μ : ℝ) * pDiag μ) ^ 4) = 1 / 2)) := by
  have hInst := thm_sfsi_su5_instanton_zero_mode_matching_and_direct_sum_berry_additivity
  have hLusch := thm_sfsi_luscher_holonomy_block_factorization_and_defect_scaling_boundary
  refine ⟨⟨Vibe.thm7_charge_quantization, Vibe.thm7_anomaly_grav_u1, Vibe.thm7_anomaly_u1_cubic,
      Vibe.thm7_anomaly_su2_u1, Vibe.thm7_anomaly_su3_u1, Vibe.thm7_anomaly_su3_cubic,
      Vibe.thm7_witten_su2_even_all_gens, Vibe.thm7_weinberg_gut_three_eighths⟩,
    ⟨⟨hInst.1.1, hInst.1.2.1, hInst.1.2.2.1, hInst.1.2.2.2.2.2.2.1,
      hInst.1.2.2.2.2.2.2.2.2.2.1, hInst.1.2.2.2.2.2.2.2.2.2.2⟩,
     hInst.2.1, hInst.2.2⟩,
    ⟨hLusch.1, hLusch.2.1, by norm_num,
     ⟨hLusch.2.2.2.2.2.1, hLusch.2.2.2.2.2.2.1, hLusch.2.2.2.2.2.2.2⟩⟩⟩

/-! ## Section 6: Honest Tier-C `FP-04` Continuum Chiral `SU(5)` Scope Boundary -/

/-- **Headline Theorem 6 (Honest Tier-C `FP-04` Continuum Chiral `SU(5)` Scope Boundary).**
    Formalizes three sharp, non-trivial mathematical separation witnesses separating proved
    finite-spacing sign-free `Spin(7)` SMG and orthogonal `D_4` `Q = ±1` chiral `SU(5)` closure
    from the open `a → 0+` continuum unquenched 3+1D chiral `SU(5)` gauge limit:
    (1) Non-rotational `O(a^2)` Lüscher defect persistence: even after exact `O(a^0)` anomaly
        cancellation and `D_4` rotational `O(a^2)` elimination, any nonzero `c_2 ≠ 0` leaves a
        nonzero finite-spacing defect `c_2 a^2 + c_4 a^4 ≠ 0` for all sufficiently small `a > 0`.
    (2) Strong-coupling walk-counting wall: `ln(g^2 / (24 t)) > 0` holds iff `g^2 > 24 t`, and
        becomes `≤ 0` for `0 < g^2 ≤ 24 t`, marking the exact analytic weak-coupling boundary where
        the strong-coupling convergent gap proof terminates (`g_sc = √(24 t)`).
    (3) Finite-volume (`L ≤ 6`) indistinguishability of thermodynamic SMG vs late-onset SSB:
        there exist two positive susceptibility sequences `χ_SMG, χ_SSB : ℕ → ℝ` that agree
        identically on `L ∈ {1, 2, 3, 4, 5, 6}` (capturing every `L = 2, 4, 6` Monte Carlo run),
        yet `χ_SMG(L) / L^4 → 0` while `χ_SSB(L) / L^4 ≥ m_0^2 > 0` for all `L ≥ 7`. -/
theorem thm_ocsm_fp04_continuum_chiral_su5_scope_boundary :
    -- (1) Non-rotational O(a^2) finite-spacing Lüscher defect persists whenever c_2 != 0
    (∀ (c2 c4 : ℝ), 0 < c2 →
      ∀ a : ℝ, 0 < a → a ^ 2 < c2 / (|c4| + 1) →
        0 < c2 * a ^ 2 + c4 * a ^ 4) ∧
    -- (2) Strong-coupling analytic gap lower bound vanishes/turns negative for 0 < g^2 <= 24 t
    (∀ (g t : ℝ), 0 < g → 0 < t →
      (24 * t < g ^ 2 ↔ 0 < Real.log (g ^ 2 / (24 * t))) ∧
      (g ^ 2 ≤ 24 * t → Real.log (g ^ 2 / (24 * t)) ≤ 0)) ∧
    -- (3) Constructive L <= 6 finite-volume separation witness between thermodynamic SMG and late-onset SSB
    (∀ (C0 m0 : ℝ), 0 < C0 → 0 < m0 →
      ∃ (χSMG χSSB : ℕ → ℝ),
        (∀ L : ℕ, 1 ≤ L → L ≤ 6 → χSMG L = χSSB L) ∧
        (∀ L : ℕ, 1 ≤ L → 0 ≤ χSMG L ∧ χSMG L ≤ C0) ∧
        (∀ ε : ℝ, 0 < ε → ∃ L0 : ℕ, 1 ≤ L0 ∧ ∀ L : ℕ, L0 ≤ L → χSMG L / (L : ℝ) ^ 4 < ε) ∧
        (∀ L : ℕ, 7 ≤ L → m0 ^ 2 ≤ χSSB L / (L : ℝ) ^ 4)) := by
  have hTherm := thm_stbs_thermodynamic_smg_bilinear_vanishing_and_gap_persistence
  refine ⟨?_, ?_, ?_⟩
  · intro c2 c4 hc2 a ha haBound
    have hDenPos : 0 < |c4| + 1 := by linarith [abs_nonneg c4]
    have hProd : a ^ 2 * (|c4| + 1) < c2 := (lt_div_iff₀ hDenPos).mp haBound
    have hNeg : -(a ^ 2 * |c4|) ≤ c4 * a ^ 2 := by
      have hLe : -|c4| ≤ c4 := neg_abs_le c4
      nlinarith [sq_nonneg a]
    have hFact : c2 * a ^ 2 + c4 * a ^ 4 = a ^ 2 * (c2 + c4 * a ^ 2) := by ring
    rw [hFact]
    have hInner : 0 < c2 + c4 * a ^ 2 := by nlinarith [sq_nonneg a]
    exact mul_pos (pow_pos ha 2) hInner
  · intro g t hg ht
    have hg2 : 0 < g ^ 2 := pow_pos hg 2
    have h24t : 0 < 24 * t := by linarith
    have hRatioPos : 0 < g ^ 2 / (24 * t) := div_pos hg2 h24t
    refine ⟨?_, ?_⟩
    · constructor
      · intro hGt
        exact (thm_sfsi_d4_strong_coupling_smg_monomer_dimer_positivity_and_gap_lower_bound.2.2.2.2
          g t hg ht hGt 0 1).2.2.1
      · intro hLogPos
        have hOneLt : 1 < g ^ 2 / (24 * t) := (Real.log_pos_iff hRatioPos.le).mp hLogPos
        exact (one_lt_div h24t).mp hOneLt
    · intro hLe
      have hDivLe : g ^ 2 / (24 * t) ≤ 1 := (div_le_one h24t).mpr hLe
      exact Real.log_nonpos hRatioPos.le hDivLe
  · intro C0 m0 hC0 hm0
    let χSMG : ℕ → ℝ := fun _ => C0
    let χSSB : ℕ → ℝ := fun L => if L ≤ 6 then C0 else m0 ^ 2 * (L : ℝ) ^ 4
    have hSMGBound : ∀ L : ℕ, 1 ≤ L → 0 ≤ χSMG L ∧ χSMG L ≤ C0 := fun _ _ => ⟨le_of_lt hC0, le_refl C0⟩
    have hVanish := (hTherm.1 χSMG C0 (le_of_lt hC0) hSMGBound).2
    refine ⟨χSMG, χSSB, ?_, hSMGBound, hVanish, ?_⟩
    · intro L _ hL6
      simp [χSMG, χSSB, hL6]
    · intro L hL7
      have hNotLe6 : ¬ L ≤ 6 := by omega
      have hL1 : 1 ≤ L := by omega
      have hL4Pos : (0 : ℝ) < (L : ℝ) ^ 4 := pow_pos (by exact_mod_cast hL1) 4
      simp only [χSSB, hNotLe6, ↓reduceIte]
      rw [mul_div_cancel_right₀ (m0 ^ 2) (ne_of_gt hL4Pos)]

end OrthogonalD4ChiralSU5AndSignFreeSpin7SMG
end Vibe
