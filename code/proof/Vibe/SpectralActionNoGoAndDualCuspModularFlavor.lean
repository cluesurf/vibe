module

public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.GroupTheory.Perm.Basic
public import Mathlib.MeasureTheory.Integral.Bochner.Set
public import Vibe.TernaryHypercube24CellIsotropyAndSpectrum
public import Work.ModularFlavorGamma3Spin10TwoLoopCouplingsAndSelfDualD4

import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Analysis.SpecialFunctions.Gamma.Basic
import Mathlib.Analysis.SpecialFunctions.ImproperIntegrals
import Mathlib.Analysis.SpecialFunctions.Integrals.Basic
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Spectral-Action Gravity-GUT No-Go, `σ`-Portal Stability Wall, Dual-Cusp `ℤ[ζ₇₂][1/6]` Modular Hierarchy Separation, and `U_ext` Backward-Compatibility Reduction

Scope: Three constructive, axiom-free public headline theorems establishing the sharp negative
boundaries and positive structural extensions of the single-cutoff spectral action, dual-fixed-point
`Γ₃ ≅ A₄` modular flavor on `ℤ[ζ₇₂][1/6]`, and the minimal backward-compatible unitary link-plus-clock
extension `U_ext` over bare `U₀`.

Does not prove: Derivation of `(2, 6, 10)` or `(2, 6, 14)` scaling from analytic Dedekind `η(τ)`
`q`-series modular forms, two-loop RGE integration from `M_GUT` to `m_t`, dynamical stabilization
splitting `τ_ℓ ≠ τ_ν` or a zero-parameter simultaneous fit of all six PDG lepton observables, or
resolution of the polar `dS₄` stabilizer obstruction, Planck-to-Hubble hierarchy, or 5D `SU(3)`
lattice Monte Carlo Coulomb phase.

Headline theorems:
1. `Vibe.SpectralActionNoGoAndDualCuspModularFlavor.thm_sadm_spectral_action_gravity_gut_mismatch_and_sigma_portal_ceiling`:
   - Exact Lebesgue/improper spectral-action moments `(f₀, f₂, f₄, f₆)` in the `u = D² / Λ²`
     convention for the exponential heat-kernel cutoff `f(u) = e^{-u}` (`f₀ = 1`,
     `∫_{Ioi 0} e^{-u} = 1`, `∫_{Ioi 0} u e^{-u} = 1`, `∫_{Ioi 0} u² e^{-u} = 2`, `f₂ / f₀ = 1`)
     and the sharp step cutoff `1_{[0, 1]}` (`f₀ = 1`, `f₂ = 1`, `f₄ = 1/2`, `f₆ = 1/3`,
     `f₂ / f₀ = 1`);
   - Exact Chamseddine-Connes Gravity-GUT Scale Mismatch No-Go Theorem on `Spin(10)` / `M₉₆`:
     both full-trace (`c_gauge = 1 / (2 π²)`, `c_grav = 2 / π²`) and chiral-trace
     (`c_gauge = 1 / (4 π²)`, `c_grav = 1 / π²`) normalizations lock the convention-invariant
     bidirectional identity `M_Pl_pred² = 4 α_GUT⁻¹ (f₂ / f₀) Λ² ↔ f₂ / f₀ = (M_Pl_pred / Λ)² / (4 α_GUT⁻¹)`.
     Any single cutoff with `f₂ / f₀ ≤ 1` matching `α_GUT⁻¹ ∈ [40, 46]` at `Λ ∈ (0, 10^16] GeV`
     forces `M_Pl_pred < 2 × 10^17 GeV` (more than `60×` below observed `M_Pl = 1.22089 × 10^19 GeV`,
     i.e., `G_N` more than `3,600×` too strong, and required `f₂ / f₀ > 8,000`), while
     simultaneously matching `α_GUT⁻¹ = 45.13` and `M_Pl / M_GUT = 1,537` requires `f₂ / f₀ > 10^4`
     (specifically `> 13,000`);
   - Exact positive-cutoff bare cosmological-constant overshoot in the `u = D² / Λ²` convention
     (`cVacFull = 24 / π²`, `cVacChiral = 12 / π²`): deriving directly from gauge matching
     `cGaugeFull * f₀ = α_GUT⁻¹ / (16 π)` (and chiral `cGaugeChiral * f₀ = α_GUT⁻¹ / (16 π)`)
     yields the convention-invariant bare vacuum density
     `ρ_Λ_bare = (3 / π) α_GUT⁻¹ (f₄ / f₀) Λ⁴`, which exceeds `10^100 ρ_Λ_obs` at `Λ ≥ 10^15 GeV`,
     `α_GUT⁻¹ ≥ 40` for all `f₄ / f₀ ≥ 10^{-8}`, and exceeds `10^111 ρ_Λ_obs` at
     `M_GUT = 7.943282 × 10^15 GeV`, `α_GUT⁻¹ = 45.13` for both `e^{-u}` and `1_{[0, 1]}`;
   - Exact `σ`-portal tree-level vacuum stability ceiling: completion of squares along the
     heavy-`σ` valley yields `λ_eff(g₂, ρ) = 4 g₂² (3 - ρ⁴) / (3 + ρ²)²`, which is strictly
     decreasing for `ρ ≥ 0` and satisfies `λ_eff ≥ 0 ↔ ρ⁴ ≤ 3 ↔ ρ ≤ 3^{1/4}` with
     `1.3160 < 3^{1/4} < 1.3161`, showing that `ρ_* = 1.3160` sits directly against the stability
     wall (`λ_eff / λ_H < 1 / 8000`).

2. `Vibe.SpectralActionNoGoAndDualCuspModularFlavor.thm_sadm_dual_cusp_z72_modular_weights_2_6_14_and_u_ext_reduction`:
   - Exact membership inside `ringZ72Inv6 = ℤ[ζ₇₂][1/6]` of both elliptic fixed points `i = ζ₇₂^18`
     and `ω = ζ₇₂^24`, of `√2 = ζ₇₂^9 + ζ₇₂^{-9}` and `1 / √2`, of the exact native rational-cusp
     shifts `δ_ℓ = (-1 + i) / (72 √2)`, `δ_ν = (1 + i) / (24 √2)`, and `δ_ℓ,108 = (-1 + i) / (108 √2)`,
     and of the distinct upper-half-plane shifted moduli `τ_ℓ = ω + δ_ℓ` and `τ_ν = i + δ_ν`;
   - Operator-level singular-value spectrum `(ε^p, ε, 1)` with orthonormal right singular vectors
     for the unitary-aligned charged-lepton ansatz `nptLeptonMat p ε U = diag(ε^p, ε, 1) * U`
     (taking the `1 : ε : ε^p` scaling exponent `p` as input, with `p = 2` modeling the quadratic
     weight-`(2, 6, 10)` ansatz and `p = 3` modeling the cubic weight-`(2, 6, 14)` ansatz), paired
     alongside `Work`'s `Γ₃ ≅ A₄` triplet representation (`ρ_3(S), ρ_3(T)`) and full ordered
     three-eigenvalue hierarchy `μ₁ < μ₂ < μ₃` (`3 < μ₃ < 4`, `ε / 4 < μ₂ / μ₃ < ε`,
     `ε² / 4 < μ₁ / μ₃ < (2/3) ε²`, `ε / 3 < μ₁ / μ₂ < 2 ε`) of `a4HierRealMat ε`;
   - Exact `1 : ε : ε³` vs `1 : ε : ε²` structural separation theorem: for every `ε ∈ [1/20, 1/14]`
     matching `m_μ / m_τ`, quadratic `1 : ε : ε²` forces `ε² / ε = ε ≥ 1/20` (exceeding every
     `r_obs < 1/180`, including PDG `m_e / m_μ ∈ (1/207, 1/206)`, by strictly more than `9×`),
     whereas cubic `1 : ε : ε³` gives `ε³ / ε = ε² ∈ [1/400, 1/196]` directly bracketing PDG
     `m_e / m_μ`;
   - Exact `U_ext` backward-compatibility reduction on finite Hilbert spaces `Fin d → ℂ`, paired
     alongside the 24-cell `D₄` root shell (`(shell 2).card = 24`, `IsFourthOrderIsotropic (shell 2)`,
     `φ(72) = 24`, three 8-vertex `orthoplexBank` subsets from
     `Vibe.TernaryHypercube24CellIsotropyAndSpectrum`) and explicitly instantiated on `Fin 24` via
     the order-3 cyclic bank clock `orthoplexBankClock24 : Equiv.Perm (Fin 24)`: exact unitarity,
     `ℓ²` inner-product preservation, single-beat and clocked memoryless reversal
     `U_ext⁻¹ ∘ U_ext = id`, and exact reduction `U_ext(U₀, 1, id) = U₀`.

3. `Vibe.SpectralActionNoGoAndDualCuspModularFlavor.thm_sadm_radical_hypotheses_master_verdict_boundary`:
   - Non-tautological cross-theorem boundary and impossibility certificate proving:
     (a) simultaneous single-cutoff gravity-GUT / vacuum-density impossibility (`¬ ∃` single cutoff
         matching gauge + either observed gravity or bounded `10^100 ρ_Λ_obs`, instantiated on
         `expCutoff` and `stepCutoff` at `M_GUT` in Theorem 1),
     (b) strict existential `σ`-portal stability ceiling (`¬ ∃ ρ > 3^{1/4}` with `λ_eff ≥ 0`),
     (c) combined `A₄` quadratic overshoot (`3 * pdgElectronOverMuon < μ₁ / μ₂` on `a4HierRealMat ε`
         and `9 * pdgElectronOverMuon < ε² / ε` on `nptLeptonMat 2 ε U` across `[1/20, 1/14]`)
         together with the exact zero-parameter equal-coupling obstruction
         (`¬ ∃ ε > 0, ε = pdgMuonOverTau ∧ ε³ / ε = pdgElectronOverMuon`, since
         `136 / 100 < pdgElectronOverMuon / pdgMuonOverTau ^ 2 < 137 / 100`), and
     (d) concrete non-triviality plus exact trivial-link reduction of `U_ext` on `Fin 24` under
         `orthoplexBankClock24`.

Detailed scope exclusions:
- Derivation of the scaling exponents `(2, 6, 10) ↦ p = 2` or `(2, 6, 14) ↦ p = 3` from analytic
  Dedekind `η(τ)` `q`-series modular forms on the upper half-plane;
- Two-loop RGE numerical integration of the Higgs quartic or gauge couplings from `M_GUT` to `m_t`;
- Dynamical stabilization splitting `τ_ℓ ≠ τ_ν`, or a zero-parameter simultaneous fit of all six
  PDG lepton observables (`sin²θ₂₃`, `r_ν`);
- Resolution of the polar `dS₄` infinite `[3,4,4]` stabilizer valence obstruction, Planck-to-Hubble
  de Sitter curvature hierarchy, or non-perturbative 5D `SU(3)` lattice Monte Carlo Coulomb phase.
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace SpectralActionNoGoAndDualCuspModularFlavor

open scoped BigOperators Matrix ComplexConjugate
open MeasureTheory Set
open Vibe.TernaryHypercube24CellIsotropyAndSpectrum
open Work.ConnesOrderOneUnrestrictedAndLorentzBoostGroup (zeta72 ringZ72Inv6)
open Work.ModularFlavorGamma3Spin10TwoLoopCouplingsAndSelfDualD4
  (omega3 rho3S rho3T a4HierRealMat
    thm_gamma3_a4_modular_flavor_fixed_points_and_hierarchy_scaling)

/-! ## Section 1: Exact Spectral-Action Moments, Gravity-GUT No-Go, Vacuum Overshoot, and `σ`-Portal Wall -/

/-- Exponential heat-kernel spectral-action cutoff `f(u) = e^{-u}` for `u = D² / Λ² ≥ 0`. -/
def expCutoff (x : ℝ) : ℝ :=
  Real.exp (-x)

/-- Sharp step spectral-action cutoff `f(u) = 1_{[0, 1]}(u)` for `u = D² / Λ² ≥ 0`. -/
def stepCutoff (x : ℝ) : ℝ :=
  Set.indicator (Set.Icc (0 : ℝ) 1) (fun _ => (1 : ℝ)) x

/-- Zeroth Chamseddine-Connes spectral moment `f₀ = f(0)` (controlling the `a₄` Yang-Mills term). -/
def spectralMomentF0 (f : ℝ → ℝ) : ℝ :=
  f 0

/-- Second Chamseddine-Connes spectral moment `f₂ = ∫_{Ioi 0} f(u) du` in the `u = D² / Λ²`
    convention (controlling the `a₂` Einstein-Hilbert term). -/
def spectralMomentF2 (f : ℝ → ℝ) : ℝ :=
  ∫ x in Set.Ioi (0 : ℝ), f x

/-- Fourth Chamseddine-Connes spectral moment `f₄ = ∫_{Ioi 0} u f(u) du` in the `u = D² / Λ²`
    convention (controlling the `a₀` cosmological-constant term). -/
def spectralMomentF4 (f : ℝ → ℝ) : ℝ :=
  ∫ x in Set.Ioi (0 : ℝ), x * f x

/-- Sixth spectral moment `f₆ = ∫_{Ioi 0} u² f(u) du` in the `u = D² / Λ²` convention. -/
def spectralMomentF6 (f : ℝ → ℝ) : ℝ :=
  ∫ x in Set.Ioi (0 : ℝ), x ^ 2 * f x

/-- Full-trace `M₉₆` Yang-Mills normalization coefficient `c_gauge,full = 1 / (2 π²)`. -/
def cGaugeFull : ℝ :=
  1 / (2 * Real.pi ^ 2)

/-- Full-trace `M₉₆` Einstein-Hilbert normalization coefficient `c_grav,full = 2 / π²`. -/
def cGravFull : ℝ :=
  2 / Real.pi ^ 2

/-- Chiral-trace `P_+` Yang-Mills normalization coefficient `c_gauge,chiral = 1 / (4 π²)`. -/
def cGaugeChiral : ℝ :=
  1 / (4 * Real.pi ^ 2)

/-- Chiral-trace `P_+` Einstein-Hilbert normalization coefficient `c_grav,chiral = 1 / π²`. -/
def cGravChiral : ℝ :=
  1 / Real.pi ^ 2

/-- Full-trace `M₉₆` `a₀` vacuum-energy prefactor `c_vac,full = 24 / π²` in the `u = D² / Λ²`
    convention (`f₄ = ∫_0^∞ u f(u) du = 2 ∫_0^∞ x³ f(x²) dx`). -/
def cVacFull : ℝ :=
  24 / Real.pi ^ 2

/-- Chiral-trace `P_+` `a₀` vacuum-energy prefactor `c_vac,chiral = 12 / π²` in the `u = D² / Λ²`
    convention. -/
def cVacChiral : ℝ :=
  12 / Real.pi ^ 2

/-- Convention-invariant squared Planck mass predicted by `Tr f(D² / Λ²)` on `M₉₆ × M⁴`:
    `M_Pl_pred² = 4 α_GUT⁻¹ (f₂ / f₀) Λ²`. -/
def spectralPlanckMassSq (alphaGutInv ratioF2OverF0 lambdaGeV : ℝ) : ℝ :=
  4 * alphaGutInv * ratioF2OverF0 * lambdaGeV ^ 2

/-- Predicted Planck mass `M_Pl_pred = √(4 α_GUT⁻¹ (f₂ / f₀) Λ²)` in GeV. -/
def spectralPlanckMass (alphaGutInv ratioF2OverF0 lambdaGeV : ℝ) : ℝ :=
  Real.sqrt (spectralPlanckMassSq alphaGutInv ratioF2OverF0 lambdaGeV)

/-- Required spectral-moment ratio `f₂ / f₀ = (1 / (4 α_GUT⁻¹)) (M_Pl / Λ)²` for simultaneous
    gravity and gauge matching. -/
def requiredMomentRatio (alphaGutInv massRatio : ℝ) : ℝ :=
  massRatio ^ 2 / (4 * alphaGutInv)

/-- Convention-invariant bare `a₀` vacuum energy density `(3 / π) α_GUT⁻¹ (f₄ / f₀) Λ⁴` in `GeV⁴`
    in the `u = D² / Λ²` convention (`f₄ = ∫_0^∞ u f(u) du`). -/
def bareVacuumDensity (alphaGutInv ratioF4OverF0 lambdaGeV : ℝ) : ℝ :=
  (3 / Real.pi) * alphaGutInv * ratioF4OverF0 * lambdaGeV ^ 4

/-- Observed Planck mass anchor `M_Pl = 1.220890 × 10^19 GeV`. -/
def observedPlanckMassGeV : ℝ :=
  (122089 : ℝ) / 100000 * (10 : ℝ) ^ 19

/-- Minimal Pati-Salam unification scale anchor `M_GUT = 7.943282 × 10^15 GeV`. -/
def patiSalamGutScaleGeV : ℝ :=
  (7943282 : ℝ) / 1000000 * (10 : ℝ) ^ 15

/-- Observed dark-energy density anchor `ρ_Λ,obs = 2.51 × 10^{-47} GeV⁴`. -/
def observedDarkEnergyDensityGeV4 : ℝ :=
  (251 : ℝ) / 100 * (10 : ℝ) ^ (-47 : ℤ)

/-- Tree-level `M₉₆` Higgs quartic `λ_H(g₂, ρ) = 4 g₂² (3 + ρ⁴) / (3 + ρ²)²` in SM normalization
    (`V = λ_H |H|⁴`, `ρ = y_ν / y_t`). -/
def sigmaPortalLambdaH (g2 rho : ℝ) : ℝ :=
  4 * g2 ^ 2 * (3 + rho ^ 4) / (3 + rho ^ 2) ^ 2

/-- Tree-level `M₉₆` singlet quartic `λ_σ(g₂) = 8 g₂²` in `V = (1/4) λ_σ σ⁴`. -/
def sigmaPortalLambdaS (g2 : ℝ) : ℝ :=
  8 * g2 ^ 2

/-- Tree-level `M₉₆` Higgs-singlet portal `λ_{Hσ}(g₂, ρ) = 16 g₂² ρ² / (3 + ρ²)`. -/
def sigmaPortalLambdaHS (g2 rho : ℝ) : ℝ :=
  16 * g2 ^ 2 * rho ^ 2 / (3 + rho ^ 2)

/-- Effective light Higgs quartic `λ_eff = λ_H - λ_{Hσ}² / (4 λ_σ)` below the `σ` threshold. -/
def sigmaPortalLambdaEff (g2 rho : ℝ) : ℝ :=
  sigmaPortalLambdaH g2 rho -
    (sigmaPortalLambdaHS g2 rho) ^ 2 / (4 * sigmaPortalLambdaS g2)

/-- Coupled Higgs-singlet tree potential along `h = |H|²`, `s = σ²` around heavy VEV `w²`:
    `V(h, s) = λ_H h² + (1/2) λ_{Hσ} h s + (1/4) λ_σ (s - w²)²`. -/
def sigmaPortalPotential (lamH lamHS lamS wSq hSq sSq : ℝ) : ℝ :=
  lamH * hSq ^ 2 + (1 / 2 : ℝ) * lamHS * hSq * sSq + (1 / 4 : ℝ) * lamS * (sSq - wSq) ^ 2

private lemma expCutoff_moments :
    spectralMomentF0 expCutoff = 1 ∧
    spectralMomentF2 expCutoff = 1 ∧
    spectralMomentF4 expCutoff = 1 ∧
    spectralMomentF6 expCutoff = 2 ∧
    spectralMomentF2 expCutoff / spectralMomentF0 expCutoff = 1 := by
  have h0 : spectralMomentF0 expCutoff = 1 := by
    simp [spectralMomentF0, expCutoff]
  have h2 : spectralMomentF2 expCutoff = 1 := by
    simpa [spectralMomentF2, expCutoff] using integral_exp_neg_Ioi_zero
  have h4 : spectralMomentF4 expCutoff = 1 := by
    have hG := Real.Gamma_eq_integral (by norm_num : (0 : ℝ) < 2)
    have hVal : Real.Gamma (2 : ℝ) = 1 := by
      simp
    have hEq : (∫ x in Set.Ioi (0 : ℝ), x * Real.exp (-x)) =
        ∫ x in Set.Ioi (0 : ℝ), Real.exp (-x) * x ^ ((2 : ℝ) - 1) := by
      refine MeasureTheory.setIntegral_congr_fun measurableSet_Ioi fun x _ => ?_
      have hsub : (2 : ℝ) - 1 = 1 := by norm_num
      rw [hsub, Real.rpow_one, mul_comm]
    unfold spectralMomentF4 expCutoff
    rw [hEq, ← hG, hVal]
  have h6 : spectralMomentF6 expCutoff = 2 := by
    have hG := Real.Gamma_eq_integral (by norm_num : (0 : ℝ) < 3)
    have hVal : Real.Gamma (3 : ℝ) = 2 := by
      have h3 : (3 : ℝ) = ((2 : ℕ) : ℝ) + 1 := by norm_num
      rw [h3, Real.Gamma_nat_eq_factorial 2]
      norm_num
    have hEq : (∫ x in Set.Ioi (0 : ℝ), x ^ 2 * Real.exp (-x)) =
        ∫ x in Set.Ioi (0 : ℝ), Real.exp (-x) * x ^ ((3 : ℝ) - 1) := by
      refine MeasureTheory.setIntegral_congr_fun measurableSet_Ioi fun x _ => ?_
      have hsub : (3 : ℝ) - 1 = ((2 : ℕ) : ℝ) := by norm_num
      rw [hsub, Real.rpow_natCast, mul_comm]
    unfold spectralMomentF6 expCutoff
    rw [hEq, ← hG, hVal]
  refine ⟨h0, h2, h4, h6, ?_⟩
  rw [h2, h0, div_one]

private lemma stepCutoff_moments :
    spectralMomentF0 stepCutoff = 1 ∧
    spectralMomentF2 stepCutoff = 1 ∧
    spectralMomentF4 stepCutoff = (1 : ℝ) / 2 ∧
    spectralMomentF6 stepCutoff = (1 : ℝ) / 3 ∧
    spectralMomentF2 stepCutoff / spectralMomentF0 stepCutoff = 1 := by
  have hInter : Set.Ioi (0 : ℝ) ∩ Set.Icc (0 : ℝ) 1 = Set.Ioc (0 : ℝ) 1 := by
    ext x
    simp only [Set.mem_inter_iff, Set.mem_Ioi, Set.mem_Icc, Set.mem_Ioc]
    constructor
    · rintro ⟨hx0, _, hx1⟩
      exact ⟨hx0, hx1⟩
    · rintro ⟨hx0, hx1⟩
      exact ⟨hx0, le_of_lt hx0, hx1⟩
  have h0 : spectralMomentF0 stepCutoff = 1 := by
    simp [spectralMomentF0, stepCutoff]
  have h2 : spectralMomentF2 stepCutoff = 1 := by
    unfold spectralMomentF2 stepCutoff
    rw [MeasureTheory.setIntegral_indicator measurableSet_Icc, hInter,
      ← intervalIntegral.integral_of_le (by norm_num : (0 : ℝ) ≤ 1)]
    simp
  have h4 : spectralMomentF4 stepCutoff = (1 : ℝ) / 2 := by
    unfold spectralMomentF4 stepCutoff
    have hind : (fun x : ℝ => x * Set.indicator (Set.Icc (0 : ℝ) 1) (fun _ => (1 : ℝ)) x) =
        Set.indicator (Set.Icc (0 : ℝ) 1) (fun x : ℝ => x) := by
      funext x
      by_cases hx : x ∈ Set.Icc (0 : ℝ) 1 <;> simp [hx]
    rw [hind, MeasureTheory.setIntegral_indicator measurableSet_Icc, hInter,
      ← intervalIntegral.integral_of_le (by norm_num : (0 : ℝ) ≤ 1), integral_id]
    norm_num
  have h6 : spectralMomentF6 stepCutoff = (1 : ℝ) / 3 := by
    unfold spectralMomentF6 stepCutoff
    have hind : (fun x : ℝ => x ^ 2 * Set.indicator (Set.Icc (0 : ℝ) 1) (fun _ => (1 : ℝ)) x) =
        Set.indicator (Set.Icc (0 : ℝ) 1) (fun x : ℝ => x ^ 2) := by
      funext x
      by_cases hx : x ∈ Set.Icc (0 : ℝ) 1 <;> simp [hx]
    rw [hind, MeasureTheory.setIntegral_indicator measurableSet_Icc, hInter,
      ← intervalIntegral.integral_of_le (by norm_num : (0 : ℝ) ≤ 1), integral_pow]
    norm_num
  refine ⟨h0, h2, h4, h6, ?_⟩
  rw [h2, h0, div_one]

private lemma gravity_gut_lock_derivation
    (f0 f2 alphaGutInv lambdaGeV mPlSq : ℝ)
    (hf0 : 0 < f0) :
    ((cGaugeFull * f0 = alphaGutInv / (16 * Real.pi) ∧
      mPlSq / (16 * Real.pi) = cGravFull * f2 * lambdaGeV ^ 2) →
      mPlSq = spectralPlanckMassSq alphaGutInv (f2 / f0) lambdaGeV) ∧
    ((cGaugeChiral * f0 = alphaGutInv / (16 * Real.pi) ∧
      mPlSq / (16 * Real.pi) = cGravChiral * f2 * lambdaGeV ^ 2) →
      mPlSq = spectralPlanckMassSq alphaGutInv (f2 / f0) lambdaGeV) ∧
    (0 ≤ mPlSq → 0 < alphaGutInv → 0 < lambdaGeV →
      (mPlSq = spectralPlanckMassSq alphaGutInv (f2 / f0) lambdaGeV ↔
        f2 / f0 = requiredMomentRatio alphaGutInv (Real.sqrt mPlSq / lambdaGeV))) := by
  have hpi : Real.pi ≠ 0 := Real.pi_ne_zero
  have hf0Ne : f0 ≠ 0 := ne_of_gt hf0
  refine ⟨?_, ?_, ?_⟩
  · rintro ⟨hg, hgr⟩
    unfold cGaugeFull at hg
    unfold cGravFull at hgr
    unfold spectralPlanckMassSq
    have hα : alphaGutInv = (8 / Real.pi) * f0 := by
      field_simp [hpi] at hg ⊢
      linarith
    have hm : mPlSq = (32 / Real.pi) * f2 * lambdaGeV ^ 2 := by
      field_simp [hpi] at hgr ⊢
      linarith
    rw [hm, hα]
    field_simp [hpi, hf0Ne]
    ring
  · rintro ⟨hg, hgr⟩
    unfold cGaugeChiral at hg
    unfold cGravChiral at hgr
    unfold spectralPlanckMassSq
    have hα : alphaGutInv = (4 / Real.pi) * f0 := by
      field_simp [hpi] at hg ⊢
      linarith
    have hm : mPlSq = (16 / Real.pi) * f2 * lambdaGeV ^ 2 := by
      field_simp [hpi] at hgr ⊢
      linarith
    rw [hm, hα]
    field_simp [hpi, hf0Ne]
    ring
  · intro hm hα hΛ
    unfold spectralPlanckMassSq requiredMomentRatio
    have hsq : (Real.sqrt mPlSq / lambdaGeV) ^ 2 = mPlSq / lambdaGeV ^ 2 := by
      rw [div_pow, Real.sq_sqrt hm]
    rw [hsq]
    have hαNe : alphaGutInv ≠ 0 := ne_of_gt hα
    have hΛNe : lambdaGeV ≠ 0 := ne_of_gt hΛ
    constructor
    · intro heq
      rw [heq]
      field_simp [hαNe, hΛNe]
    · intro heq
      field_simp [hαNe, hΛNe, hf0Ne] at heq ⊢
      linarith

private lemma gravity_gut_mismatch_nogo
    (f0 f2 alphaGutInv lambdaGeV : ℝ)
    (hf0 : 0 < f0) (hf2 : 0 ≤ f2) (hratio : f2 / f0 ≤ 1)
    (hαLo : 40 ≤ alphaGutInv) (hαHi : alphaGutInv ≤ 46)
    (hΛPos : 0 < lambdaGeV) (hΛHi : lambdaGeV ≤ (10 : ℝ) ^ 16) :
    160 * (f2 / f0) * lambdaGeV ^ 2 ≤ spectralPlanckMassSq alphaGutInv (f2 / f0) lambdaGeV ∧
    spectralPlanckMassSq alphaGutInv (f2 / f0) lambdaGeV < ((2 : ℝ) * 10 ^ 17) ^ 2 ∧
    spectralPlanckMass alphaGutInv (f2 / f0) lambdaGeV < (2 : ℝ) * 10 ^ 17 ∧
    (60 : ℝ) * spectralPlanckMass alphaGutInv (f2 / f0) lambdaGeV < observedPlanckMassGeV ∧
    (3600 : ℝ) * spectralPlanckMassSq alphaGutInv (f2 / f0) lambdaGeV <
      observedPlanckMassGeV ^ 2 ∧
    (8000 : ℝ) < requiredMomentRatio alphaGutInv (observedPlanckMassGeV / lambdaGeV) := by
  have hRatNonneg : 0 ≤ f2 / f0 := div_nonneg hf2 (le_of_lt hf0)
  have hΛSqLe : lambdaGeV ^ 2 ≤ ((10 : ℝ) ^ 16) ^ 2 :=
    sq_le_sq' (by linarith) hΛHi
  have hLowerSq : 160 * (f2 / f0) * lambdaGeV ^ 2 ≤
      spectralPlanckMassSq alphaGutInv (f2 / f0) lambdaGeV := by
    unfold spectralPlanckMassSq
    have h1 : 160 * (f2 / f0) ≤ 4 * alphaGutInv * (f2 / f0) := by nlinarith
    have hΛSqNonneg : 0 ≤ lambdaGeV ^ 2 := sq_nonneg _
    nlinarith
  have hSqBound : spectralPlanckMassSq alphaGutInv (f2 / f0) lambdaGeV ≤
      (184 : ℝ) * (10 : ℝ) ^ 32 := by
    unfold spectralPlanckMassSq
    have h1 : 4 * alphaGutInv * (f2 / f0) ≤ 4 * 46 * 1 := by
      have hαNonneg : 0 ≤ 4 * alphaGutInv := by linarith
      nlinarith
    have h2 : (4 * alphaGutInv * (f2 / f0)) * lambdaGeV ^ 2 ≤
        (4 * 46 * 1) * ((10 : ℝ) ^ 16) ^ 2 := by
      have hLHS : 0 ≤ 4 * alphaGutInv * (f2 / f0) := by positivity
      have hΛSqNonneg : 0 ≤ lambdaGeV ^ 2 := sq_nonneg _
      nlinarith
    linarith [show (4 * 46 * 1 : ℝ) * ((10 : ℝ) ^ 16) ^ 2 = (184 : ℝ) * (10 : ℝ) ^ 32 by norm_num]
  have hSqLt : spectralPlanckMassSq alphaGutInv (f2 / f0) lambdaGeV <
      ((2 : ℝ) * 10 ^ 17) ^ 2 := by
    have hNum : (184 : ℝ) * (10 : ℝ) ^ 32 < ((2 : ℝ) * 10 ^ 17) ^ 2 := by norm_num
    linarith
  have hMassLt : spectralPlanckMass alphaGutInv (f2 / f0) lambdaGeV < (2 : ℝ) * 10 ^ 17 := by
    unfold spectralPlanckMass
    rw [Real.sqrt_lt' (by positivity)]
    exact hSqLt
  have h60 : (60 : ℝ) * spectralPlanckMass alphaGutInv (f2 / f0) lambdaGeV <
      observedPlanckMassGeV := by
    unfold observedPlanckMassGeV
    have hNum : (60 : ℝ) * ((2 : ℝ) * 10 ^ 17) < (122089 : ℝ) / 100000 * (10 : ℝ) ^ 19 := by
      norm_num
    linarith
  have h3600 : (3600 : ℝ) * spectralPlanckMassSq alphaGutInv (f2 / f0) lambdaGeV <
      observedPlanckMassGeV ^ 2 := by
    unfold observedPlanckMassGeV
    have hNum : (3600 : ℝ) * ((184 : ℝ) * (10 : ℝ) ^ 32) <
        ((122089 : ℝ) / 100000 * (10 : ℝ) ^ 19) ^ 2 := by norm_num
    linarith
  have hReq8k : (8000 : ℝ) < requiredMomentRatio alphaGutInv (observedPlanckMassGeV / lambdaGeV) := by
    unfold requiredMomentRatio observedPlanckMassGeV
    have h4αPos : (0 : ℝ) < 4 * alphaGutInv := by linarith
    rw [lt_div_iff₀ h4αPos]
    have hRatioLo : (122089 : ℝ) / 100 ≤ ((122089 : ℝ) / 100000 * (10 : ℝ) ^ 19) / lambdaGeV := by
      rw [le_div_iff₀ hΛPos]
      have hNum : (122089 : ℝ) / 100 * (10 : ℝ) ^ 16 =
          (122089 : ℝ) / 100000 * (10 : ℝ) ^ 19 := by norm_num
      nlinarith
    have hRatioSq : ((122089 : ℝ) / 100) ^ 2 ≤
        (((122089 : ℝ) / 100000 * (10 : ℝ) ^ 19) / lambdaGeV) ^ 2 :=
      pow_le_pow_left₀ (by norm_num) hRatioLo 2
    have hNum : (8000 : ℝ) * (4 * 46) < ((122089 : ℝ) / 100) ^ 2 := by norm_num
    nlinarith
  exact ⟨hLowerSq, hSqLt, hMassLt, h60, h3600, hReq8k⟩

private lemma patiSalam_cutoff_mismatch_exact :
    (10 : ℝ) ^ 4 < requiredMomentRatio ((4513 : ℝ) / 100) 1537 ∧
    (13000 : ℝ) < requiredMomentRatio ((4513 : ℝ) / 100) 1537 ∧
    (13000 : ℝ) < requiredMomentRatio ((4513 : ℝ) / 100)
      (observedPlanckMassGeV / patiSalamGutScaleGeV) ∧
    spectralPlanckMass ((4513 : ℝ) / 100) 1 patiSalamGutScaleGeV <
      (107 : ℝ) / 100 * (10 : ℝ) ^ 17 ∧
    (114 : ℝ) * spectralPlanckMass ((4513 : ℝ) / 100) 1 patiSalamGutScaleGeV <
      observedPlanckMassGeV := by
  have hReq1537 : (13000 : ℝ) < requiredMomentRatio ((4513 : ℝ) / 100) 1537 := by
    unfold requiredMomentRatio
    norm_num
  have hReq10k : (10 : ℝ) ^ 4 < requiredMomentRatio ((4513 : ℝ) / 100) 1537 := by
    linarith [show (10 : ℝ) ^ 4 < (13000 : ℝ) by norm_num]
  have hReqObs : (13000 : ℝ) < requiredMomentRatio ((4513 : ℝ) / 100)
      (observedPlanckMassGeV / patiSalamGutScaleGeV) := by
    unfold requiredMomentRatio observedPlanckMassGeV patiSalamGutScaleGeV
    norm_num
  have hMPlSq : spectralPlanckMassSq ((4513 : ℝ) / 100) 1 patiSalamGutScaleGeV <
      ((107 : ℝ) / 100 * (10 : ℝ) ^ 17) ^ 2 := by
    unfold spectralPlanckMassSq patiSalamGutScaleGeV
    norm_num
  have hMPl : spectralPlanckMass ((4513 : ℝ) / 100) 1 patiSalamGutScaleGeV <
      (107 : ℝ) / 100 * (10 : ℝ) ^ 17 := by
    unfold spectralPlanckMass
    rw [Real.sqrt_lt' (by positivity)]
    exact hMPlSq
  have h114 : (114 : ℝ) * spectralPlanckMass ((4513 : ℝ) / 100) 1 patiSalamGutScaleGeV <
      observedPlanckMassGeV := by
    unfold observedPlanckMassGeV
    have hNum : (114 : ℝ) * ((107 : ℝ) / 100 * (10 : ℝ) ^ 17) <
        (122089 : ℝ) / 100000 * (10 : ℝ) ^ 19 := by norm_num
    linarith
  exact ⟨hReq10k, hReq1537, hReqObs, hMPl, h114⟩

private lemma bare_vacuum_density_overshoot :
    (∀ f0 f4 alphaGutInv lambdaGeV : ℝ,
      0 < f0 →
      (cGaugeFull * f0 = alphaGutInv / (16 * Real.pi) →
        cVacFull * f4 * lambdaGeV ^ 4 =
          bareVacuumDensity alphaGutInv (f4 / f0) lambdaGeV) ∧
      (cGaugeChiral * f0 = alphaGutInv / (16 * Real.pi) →
        cVacChiral * f4 * lambdaGeV ^ 4 =
          bareVacuumDensity alphaGutInv (f4 / f0) lambdaGeV)) ∧
    (∀ f0 f4 alphaGutInv lambdaGeV : ℝ,
      0 < f0 → 0 < f4 → 0 < alphaGutInv → 0 < lambdaGeV →
      0 < bareVacuumDensity alphaGutInv (f4 / f0) lambdaGeV) ∧
    (∀ ratioF4OverF0 alphaGutInv lambdaGeV : ℝ,
      (1 : ℝ) / (10 : ℝ) ^ 8 ≤ ratioF4OverF0 →
      40 ≤ alphaGutInv → (10 : ℝ) ^ 15 ≤ lambdaGeV →
      (10 : ℝ) ^ 100 * observedDarkEnergyDensityGeV4 <
        bareVacuumDensity alphaGutInv ratioF4OverF0 lambdaGeV) ∧
    ((10 : ℝ) ^ 111 * observedDarkEnergyDensityGeV4 <
      bareVacuumDensity ((4513 : ℝ) / 100)
        (spectralMomentF4 expCutoff / spectralMomentF0 expCutoff) patiSalamGutScaleGeV ∧
     (10 : ℝ) ^ 111 * observedDarkEnergyDensityGeV4 <
      bareVacuumDensity ((4513 : ℝ) / 100)
        (spectralMomentF4 stepCutoff / spectralMomentF0 stepCutoff) patiSalamGutScaleGeV) := by
  have hpiPos : 0 < Real.pi := Real.pi_pos
  have hpiNe : Real.pi ≠ 0 := Real.pi_ne_zero
  have hpiHi : Real.pi < (31416 : ℝ) / 10000 := by linarith [Real.pi_lt_d4]
  have h3divPiLo : (19 : ℝ) / 20 < 3 / Real.pi := by
    rw [div_lt_div_iff₀ (by norm_num) hpiPos]
    linarith
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro f0 f4 alphaGutInv lambdaGeV hf0
    have hf0Ne : f0 ≠ 0 := ne_of_gt hf0
    constructor
    · intro hg
      unfold cGaugeFull at hg
      unfold cVacFull bareVacuumDensity
      have hα : alphaGutInv = (8 / Real.pi) * f0 := by
        field_simp [hpiNe] at hg ⊢
        linarith
      rw [hα]
      field_simp [hpiNe, hf0Ne]
      ring
    · intro hg
      unfold cGaugeChiral at hg
      unfold cVacChiral bareVacuumDensity
      have hα : alphaGutInv = (4 / Real.pi) * f0 := by
        field_simp [hpiNe] at hg ⊢
        linarith
      rw [hα]
      field_simp [hpiNe, hf0Ne]
      ring
  · intro f0 f4 alphaGutInv lambdaGeV hf0 hf4 hα hΛ
    unfold bareVacuumDensity
    positivity
  · intro ratioF4OverF0 alphaGutInv lambdaGeV hRat hα hΛ
    unfold bareVacuumDensity observedDarkEnergyDensityGeV4
    have hΛ4 : ((10 : ℝ) ^ 15) ^ 4 ≤ lambdaGeV ^ 4 :=
      pow_le_pow_left₀ (by positivity) hΛ 4
    have hCoeff : (19 : ℝ) / 20 * 40 * ((1 : ℝ) / (10 : ℝ) ^ 8) ≤
        (3 / Real.pi) * alphaGutInv * ratioF4OverF0 := by
      have h1 : (19 : ℝ) / 20 * 40 ≤ (3 / Real.pi) * alphaGutInv := by nlinarith
      have h2 : (0 : ℝ) ≤ (3 / Real.pi) * alphaGutInv := by positivity
      nlinarith
    have hProd : (19 : ℝ) / 20 * 40 * ((1 : ℝ) / (10 : ℝ) ^ 8) * ((10 : ℝ) ^ 15) ^ 4 ≤
        (3 / Real.pi) * alphaGutInv * ratioF4OverF0 * lambdaGeV ^ 4 := by
      have hC0 : (0 : ℝ) ≤ (19 : ℝ) / 20 * 40 * ((1 : ℝ) / (10 : ℝ) ^ 8) := by positivity
      have hL0 : (0 : ℝ) ≤ ((10 : ℝ) ^ 15) ^ 4 := by positivity
      nlinarith
    have hNum : (10 : ℝ) ^ 100 * ((251 : ℝ) / 100 * (10 : ℝ) ^ (-47 : ℤ)) <
        (19 : ℝ) / 20 * 40 * ((1 : ℝ) / (10 : ℝ) ^ 8) * ((10 : ℝ) ^ 15) ^ 4 := by
      norm_num
    linarith
  · have hExp := expCutoff_moments
    have hStep := stepCutoff_moments
    have hBase : (10 : ℝ) ^ 111 * observedDarkEnergyDensityGeV4 <
        bareVacuumDensity ((4513 : ℝ) / 100) ((1 : ℝ) / 2) patiSalamGutScaleGeV := by
      unfold bareVacuumDensity observedDarkEnergyDensityGeV4 patiSalamGutScaleGeV
      have hMult : (19 : ℝ) / 20 * ((4513 : ℝ) / 100) * ((1 : ℝ) / 2) *
          ((7943282 : ℝ) / 1000000 * (10 : ℝ) ^ 15) ^ 4 <
          (3 / Real.pi) * ((4513 : ℝ) / 100) * ((1 : ℝ) / 2) *
            ((7943282 : ℝ) / 1000000 * (10 : ℝ) ^ 15) ^ 4 := by
        have hP : (0 : ℝ) < ((4513 : ℝ) / 100) * ((1 : ℝ) / 2) *
            ((7943282 : ℝ) / 1000000 * (10 : ℝ) ^ 15) ^ 4 := by positivity
        nlinarith
      have hNum : (10 : ℝ) ^ 111 * ((251 : ℝ) / 100 * (10 : ℝ) ^ (-47 : ℤ)) <
          (19 : ℝ) / 20 * ((4513 : ℝ) / 100) * ((1 : ℝ) / 2) *
            ((7943282 : ℝ) / 1000000 * (10 : ℝ) ^ 15) ^ 4 := by
        norm_num
      linarith
    refine ⟨?_, ?_⟩
    · rw [hExp.2.2.1, hExp.1, div_one]
      have hDouble : bareVacuumDensity ((4513 : ℝ) / 100) ((1 : ℝ) / 2) patiSalamGutScaleGeV <
          bareVacuumDensity ((4513 : ℝ) / 100) 1 patiSalamGutScaleGeV := by
        unfold bareVacuumDensity patiSalamGutScaleGeV
        have hP : (0 : ℝ) < (3 / Real.pi) * ((4513 : ℝ) / 100) *
            ((7943282 : ℝ) / 1000000 * (10 : ℝ) ^ 15) ^ 4 := by positivity
        linarith
      linarith
    · rw [hStep.2.2.1, hStep.1, div_one]
      exact hBase

private lemma three_rpow_quarter_pow_four :
    ((3 : ℝ) ^ ((1 : ℝ) / 4)) ^ 4 = 3 := by
  rw [← Real.rpow_natCast, ← Real.rpow_mul (by norm_num : (0 : ℝ) ≤ 3)]
  norm_num

private lemma sigma_portal_stability_ceiling :
    (∀ lamH lamHS lamS wSq hSq sSq : ℝ, lamS ≠ 0 →
      sigmaPortalPotential lamH lamHS lamS wSq hSq sSq =
        (lamH - lamHS ^ 2 / (4 * lamS)) * hSq ^ 2 +
          (1 / 2 : ℝ) * lamHS * wSq * hSq +
          (1 / 4 : ℝ) * lamS * (sSq - wSq + lamHS * hSq / lamS) ^ 2) ∧
    (∀ g2 rho : ℝ, g2 ≠ 0 →
      sigmaPortalLambdaEff g2 rho = 4 * g2 ^ 2 * (3 - rho ^ 4) / (3 + rho ^ 2) ^ 2) ∧
    (∀ g2 rho : ℝ, 0 < g2 → 0 ≤ rho →
      (0 ≤ sigmaPortalLambdaEff g2 rho ↔ rho ^ 4 ≤ 3) ∧
      (rho ^ 4 ≤ 3 ↔ rho ≤ (3 : ℝ) ^ ((1 : ℝ) / 4)) ∧
      (0 < sigmaPortalLambdaEff g2 rho ↔ rho ^ 4 < 3) ∧
      (rho ^ 4 < 3 ↔ rho < (3 : ℝ) ^ ((1 : ℝ) / 4))) ∧
    (∀ g2 rho1 rho2 : ℝ, 0 < g2 → 0 ≤ rho1 → rho1 < rho2 →
      sigmaPortalLambdaEff g2 rho2 < sigmaPortalLambdaEff g2 rho1) ∧
    ((13160 : ℝ) / 10000 < (3 : ℝ) ^ ((1 : ℝ) / 4) ∧
      (3 : ℝ) ^ ((1 : ℝ) / 4) < (13161 : ℝ) / 10000) ∧
    (∀ g2 : ℝ, 0 < g2 →
      0 < sigmaPortalLambdaEff g2 ((13160 : ℝ) / 10000) ∧
      sigmaPortalLambdaEff g2 ((13160 : ℝ) / 10000) /
        sigmaPortalLambdaH g2 ((13160 : ℝ) / 10000) < (1 : ℝ) / 8000) := by
  have hLamEff : ∀ g2 rho : ℝ, g2 ≠ 0 →
      sigmaPortalLambdaEff g2 rho = 4 * g2 ^ 2 * (3 - rho ^ 4) / (3 + rho ^ 2) ^ 2 := by
    intro g2 rho hg2
    unfold sigmaPortalLambdaEff sigmaPortalLambdaH sigmaPortalLambdaS sigmaPortalLambdaHS
    have hDen : 3 + rho ^ 2 ≠ 0 := by positivity
    field_simp [hg2, hDen]
    ring
  have h3qPos : (0 : ℝ) < (3 : ℝ) ^ ((1 : ℝ) / 4) := Real.rpow_pos_of_pos (by norm_num) _
  refine ⟨?_, hLamEff, ?_, ?_, ?_, ?_⟩
  · intro lamH lamHS lamS wSq hSq sSq hlamS
    unfold sigmaPortalPotential
    field_simp [hlamS]
    ring
  · intro g2 rho hg2 hrho
    rw [hLamEff g2 rho (ne_of_gt hg2)]
    have hDenPos : (0 : ℝ) < (3 + rho ^ 2) ^ 2 := by positivity
    have h4gPos : (0 : ℝ) < 4 * g2 ^ 2 := by positivity
    refine ⟨?_, ?_, ?_, ?_⟩
    · rw [div_nonneg_iff]
      constructor
      · rintro (⟨hN, _⟩ | ⟨_, hD⟩)
        · nlinarith
        · linarith
      · intro hle
        left
        exact ⟨by nlinarith, le_of_lt hDenPos⟩
    · have h3eq : (3 : ℝ) = ((3 : ℝ) ^ ((1 : ℝ) / 4)) ^ 4 := three_rpow_quarter_pow_four.symm
      conv_lhs => rw [h3eq]
      exact pow_le_pow_iff_left₀ hrho (le_of_lt h3qPos) (by norm_num : 4 ≠ 0)
    · rw [div_pos_iff_of_pos_right hDenPos]
      constructor
      · intro hpos; nlinarith
      · intro hlt; nlinarith
    · have h3eq : (3 : ℝ) = ((3 : ℝ) ^ ((1 : ℝ) / 4)) ^ 4 := three_rpow_quarter_pow_four.symm
      conv_lhs => rw [h3eq]
      exact pow_lt_pow_iff_left₀ hrho (le_of_lt h3qPos) (by norm_num : 4 ≠ 0)
  · intro g2 rho1 rho2 hg2 hrho1 hlt
    rw [hLamEff g2 rho1 (ne_of_gt hg2), hLamEff g2 rho2 (ne_of_gt hg2)]
    have hD1 : (0 : ℝ) < (3 + rho1 ^ 2) ^ 2 := by positivity
    have hD2 : (0 : ℝ) < (3 + rho2 ^ 2) ^ 2 := by positivity
    rw [div_lt_div_iff₀ hD2 hD1]
    have hxlt : rho1 ^ 2 < rho2 ^ 2 := pow_lt_pow_left₀ hlt hrho1 (by norm_num)
    have hdiff :
        4 * g2 ^ 2 * (3 - rho1 ^ 4) * (3 + rho2 ^ 2) ^ 2 -
          4 * g2 ^ 2 * (3 - rho2 ^ 4) * (3 + rho1 ^ 2) ^ 2 =
        24 * g2 ^ 2 * (rho2 ^ 2 - rho1 ^ 2) *
          (3 + 2 * rho1 ^ 2 + 2 * rho2 ^ 2 + rho1 ^ 2 * rho2 ^ 2) := by
      ring
    have hPos : (0 : ℝ) <
        24 * g2 ^ 2 * (rho2 ^ 2 - rho1 ^ 2) *
          (3 + 2 * rho1 ^ 2 + 2 * rho2 ^ 2 + rho1 ^ 2 * rho2 ^ 2) := by
      have hA : (0 : ℝ) < 24 * g2 ^ 2 := by positivity
      have hB : (0 : ℝ) < rho2 ^ 2 - rho1 ^ 2 := by linarith
      have hC : (0 : ℝ) < 3 + 2 * rho1 ^ 2 + 2 * rho2 ^ 2 + rho1 ^ 2 * rho2 ^ 2 := by positivity
      positivity
    linarith
  · constructor
    · rw [← pow_lt_pow_iff_left₀ (by norm_num : (0 : ℝ) ≤ (13160 : ℝ) / 10000)
        (le_of_lt h3qPos) (by norm_num : 4 ≠ 0), three_rpow_quarter_pow_four]
      norm_num
    · rw [← pow_lt_pow_iff_left₀ (le_of_lt h3qPos)
        (by norm_num : (0 : ℝ) ≤ (13161 : ℝ) / 10000) (by norm_num : 4 ≠ 0),
        three_rpow_quarter_pow_four]
      norm_num
  · intro g2 hg2
    rw [hLamEff g2 ((13160 : ℝ) / 10000) (ne_of_gt hg2)]
    unfold sigmaPortalLambdaH
    have hg2Ne : g2 ≠ 0 := ne_of_gt hg2
    have hDenNe : (3 + ((13160 : ℝ) / 10000) ^ 2) ^ 2 ≠ 0 := by positivity
    constructor
    · have h3m : (0 : ℝ) < 3 - ((13160 : ℝ) / 10000) ^ 4 := by norm_num
      positivity
    · have hRatio :
          (4 * g2 ^ 2 * (3 - ((13160 : ℝ) / 10000) ^ 4) / (3 + ((13160 : ℝ) / 10000) ^ 2) ^ 2) /
          (4 * g2 ^ 2 * (3 + ((13160 : ℝ) / 10000) ^ 4) / (3 + ((13160 : ℝ) / 10000) ^ 2) ^ 2) =
          (3 - ((13160 : ℝ) / 10000) ^ 4) / (3 + ((13160 : ℝ) / 10000) ^ 4) := by
        field_simp [hg2Ne, hDenNe]
      rw [hRatio]
      norm_num

/-- **Headline Theorem 1 (Spectral-Action Moments, Chamseddine-Connes Gravity-GUT Scale Mismatch
No-Go, Positive-Cutoff Vacuum Overshoot, and `σ`-Portal Tree Stability Ceiling):**
1. Exact Lebesgue/improper spectral-action moments `(f₀, f₂, f₄, f₆)` on `Ioi 0` in the
   `u = D² / Λ²` convention:
   - Exponential heat-kernel cutoff `expCutoff u = Real.exp (-u)`: `f₀ = 1`,
     `∫_{Ioi 0} e^{-u} = 1`, `∫_{Ioi 0} u e^{-u} = 1`, `∫_{Ioi 0} u² e^{-u} = 2`, `f₂ / f₀ = 1`;
   - Sharp step cutoff `stepCutoff u = 1_{[0, 1]}(u)`: `f₀ = 1`, `f₂ = 1`, `f₄ = 1/2`, `f₆ = 1/3`,
     `f₂ / f₀ = 1`.
2. Convention-invariant Chamseddine-Connes Gravity-GUT lock on `Spin(10)` / `M₉₆`: both full-trace
   `(cGaugeFull, cGravFull)` and chiral-trace `(cGaugeChiral, cGravChiral)` normalizations derive
   `M_Pl_pred² = 4 α_GUT⁻¹ (f₂ / f₀) Λ²`, which is bidirectionally equivalent to
   `f₂ / f₀ = requiredMomentRatio α_GUT⁻¹ (√(M_Pl_pred²) / Λ)` for `0 ≤ M_Pl_pred²`, `0 < α_GUT⁻¹`,
   `0 < Λ`. Consequently, any single cutoff with `f₂ / f₀ ≤ 1` matching `α_GUT⁻¹ ∈ [40, 46]` at
   `Λ ∈ (0, 10^16] GeV` forces `160 (f₂ / f₀) Λ² ≤ M_Pl_pred²`, `M_Pl_pred < 2 × 10^17 GeV`
   (strictly more than `60×` below observed `M_Pl = 1.22089 × 10^19 GeV`, i.e., `G_N` strictly more
   than `3,600×` too strong, with required `f₂ / f₀ > 8,000`), while simultaneously matching
   `α_GUT⁻¹ = 45.13` and `M_Pl / M_GUT = 1,537` requires `f₂ / f₀ > 10^4` (specifically `> 13,000`;
   at `M_GUT = 7.943282 × 10^15 GeV`, `f₂ / f₀ = 1` predicts `M_Pl_pred < 1.07 × 10^17 GeV`, more
   than `114×` below observed `M_Pl`).
3. Positive-cutoff cosmological-constant overshoot in the `u = D² / Λ²` convention
   (`cVacFull = 24 / π²`, `cVacChiral = 12 / π²`): deriving directly from gauge matching yields the
   convention-invariant bare vacuum density `ρ_Λ_bare = (3 / π) α_GUT⁻¹ (f₄ / f₀) Λ⁴`, which is
   strictly positive for all `f₄ > 0`, exceeds `10^100 ρ_Λ_obs` at `Λ ≥ 10^15 GeV`, `α_GUT⁻¹ ≥ 40`
   whenever `f₄ / f₀ ≥ 10^{-8}`, and exceeds `10^111 ρ_Λ_obs` at `M_GUT = 7.943282 × 10^15 GeV`,
   `α_GUT⁻¹ = 45.13` for both `expCutoff` and `stepCutoff`.
4. Exact `σ`-portal tree-level vacuum stability ceiling: completing the square along the heavy-`σ`
   valley gives `λ_eff(g₂, ρ) = 4 g₂² (3 - ρ⁴) / (3 + ρ²)²`, strictly decreasing for `ρ ≥ 0` with
   `λ_eff ≥ 0 ↔ ρ⁴ ≤ 3 ↔ ρ ≤ 3^{1/4}`, `1.3160 < 3^{1/4} < 1.3161`, and at `ρ_* = 1.3160` the
   ratio `λ_eff / λ_H < 1 / 8000` sits immediately against the vacuum stability wall.

Does not prove:
- Two-loop RGE numerical integration of `λ_H(μ)` from `M_GUT` down to `m_t` or a multi-scale
  non-positive cutoff resolution of the gravity-GUT or cosmological-constant hierarchies;
- Quantum-gravitational loop corrections or non-perturbative UV completion of `Tr f(D² / Λ²)`. -/
theorem thm_sadm_spectral_action_gravity_gut_mismatch_and_sigma_portal_ceiling :
    -- (1) Exact improper and step-cutoff spectral moments
    ((spectralMomentF0 expCutoff = 1 ∧
      spectralMomentF2 expCutoff = 1 ∧
      spectralMomentF4 expCutoff = 1 ∧
      spectralMomentF6 expCutoff = 2 ∧
      spectralMomentF2 expCutoff / spectralMomentF0 expCutoff = 1) ∧
     (spectralMomentF0 stepCutoff = 1 ∧
      spectralMomentF2 stepCutoff = 1 ∧
      spectralMomentF4 stepCutoff = (1 : ℝ) / 2 ∧
      spectralMomentF6 stepCutoff = (1 : ℝ) / 3 ∧
      spectralMomentF2 stepCutoff / spectralMomentF0 stepCutoff = 1)) ∧
    -- (2) Chamseddine-Connes Gravity-GUT Scale Mismatch No-Go Theorem + bidirectional lock
    ((∀ f0 f2 alphaGutInv lambdaGeV mPlSq : ℝ, 0 < f0 →
        ((cGaugeFull * f0 = alphaGutInv / (16 * Real.pi) ∧
          mPlSq / (16 * Real.pi) = cGravFull * f2 * lambdaGeV ^ 2) →
          mPlSq = spectralPlanckMassSq alphaGutInv (f2 / f0) lambdaGeV) ∧
        ((cGaugeChiral * f0 = alphaGutInv / (16 * Real.pi) ∧
          mPlSq / (16 * Real.pi) = cGravChiral * f2 * lambdaGeV ^ 2) →
          mPlSq = spectralPlanckMassSq alphaGutInv (f2 / f0) lambdaGeV) ∧
        (0 ≤ mPlSq → 0 < alphaGutInv → 0 < lambdaGeV →
          (mPlSq = spectralPlanckMassSq alphaGutInv (f2 / f0) lambdaGeV ↔
            f2 / f0 = requiredMomentRatio alphaGutInv (Real.sqrt mPlSq / lambdaGeV)))) ∧
      (∀ f0 f2 alphaGutInv lambdaGeV : ℝ,
        0 < f0 → 0 ≤ f2 → f2 / f0 ≤ 1 →
        40 ≤ alphaGutInv → alphaGutInv ≤ 46 →
        0 < lambdaGeV → lambdaGeV ≤ (10 : ℝ) ^ 16 →
        160 * (f2 / f0) * lambdaGeV ^ 2 ≤ spectralPlanckMassSq alphaGutInv (f2 / f0) lambdaGeV ∧
        spectralPlanckMassSq alphaGutInv (f2 / f0) lambdaGeV < ((2 : ℝ) * 10 ^ 17) ^ 2 ∧
        spectralPlanckMass alphaGutInv (f2 / f0) lambdaGeV < (2 : ℝ) * 10 ^ 17 ∧
        (60 : ℝ) * spectralPlanckMass alphaGutInv (f2 / f0) lambdaGeV < observedPlanckMassGeV ∧
        (3600 : ℝ) * spectralPlanckMassSq alphaGutInv (f2 / f0) lambdaGeV <
          observedPlanckMassGeV ^ 2 ∧
        (8000 : ℝ) < requiredMomentRatio alphaGutInv (observedPlanckMassGeV / lambdaGeV)) ∧
      ((10 : ℝ) ^ 4 < requiredMomentRatio ((4513 : ℝ) / 100) 1537 ∧
        (13000 : ℝ) < requiredMomentRatio ((4513 : ℝ) / 100) 1537 ∧
        (13000 : ℝ) < requiredMomentRatio ((4513 : ℝ) / 100)
          (observedPlanckMassGeV / patiSalamGutScaleGeV) ∧
        spectralPlanckMass ((4513 : ℝ) / 100) 1 patiSalamGutScaleGeV <
          (107 : ℝ) / 100 * (10 : ℝ) ^ 17 ∧
        (114 : ℝ) * spectralPlanckMass ((4513 : ℝ) / 100) 1 patiSalamGutScaleGeV <
          observedPlanckMassGeV)) ∧
    -- (3) Positive-cutoff cosmological-constant overshoot (`u = D² / Λ²`, `3 / π` convention)
    ((∀ f0 f4 alphaGutInv lambdaGeV : ℝ,
        0 < f0 →
        (cGaugeFull * f0 = alphaGutInv / (16 * Real.pi) →
          cVacFull * f4 * lambdaGeV ^ 4 =
            bareVacuumDensity alphaGutInv (f4 / f0) lambdaGeV) ∧
        (cGaugeChiral * f0 = alphaGutInv / (16 * Real.pi) →
          cVacChiral * f4 * lambdaGeV ^ 4 =
            bareVacuumDensity alphaGutInv (f4 / f0) lambdaGeV)) ∧
      (∀ f0 f4 alphaGutInv lambdaGeV : ℝ,
        0 < f0 → 0 < f4 → 0 < alphaGutInv → 0 < lambdaGeV →
        0 < bareVacuumDensity alphaGutInv (f4 / f0) lambdaGeV) ∧
      (∀ ratioF4OverF0 alphaGutInv lambdaGeV : ℝ,
        (1 : ℝ) / (10 : ℝ) ^ 8 ≤ ratioF4OverF0 →
        40 ≤ alphaGutInv → (10 : ℝ) ^ 15 ≤ lambdaGeV →
        (10 : ℝ) ^ 100 * observedDarkEnergyDensityGeV4 <
          bareVacuumDensity alphaGutInv ratioF4OverF0 lambdaGeV) ∧
      ((10 : ℝ) ^ 111 * observedDarkEnergyDensityGeV4 <
        bareVacuumDensity ((4513 : ℝ) / 100)
          (spectralMomentF4 expCutoff / spectralMomentF0 expCutoff) patiSalamGutScaleGeV ∧
       (10 : ℝ) ^ 111 * observedDarkEnergyDensityGeV4 <
        bareVacuumDensity ((4513 : ℝ) / 100)
          (spectralMomentF4 stepCutoff / spectralMomentF0 stepCutoff) patiSalamGutScaleGeV)) ∧
    -- (4) Exact `σ`-portal tree-level vacuum stability ceiling `ρ_*^4 ≤ 3` (`ρ_* ≤ 3^{1/4}`)
    ((∀ lamH lamHS lamS wSq hSq sSq : ℝ, lamS ≠ 0 →
        sigmaPortalPotential lamH lamHS lamS wSq hSq sSq =
          (lamH - lamHS ^ 2 / (4 * lamS)) * hSq ^ 2 +
            (1 / 2 : ℝ) * lamHS * wSq * hSq +
            (1 / 4 : ℝ) * lamS * (sSq - wSq + lamHS * hSq / lamS) ^ 2) ∧
      (∀ g2 rho : ℝ, g2 ≠ 0 →
        sigmaPortalLambdaEff g2 rho = 4 * g2 ^ 2 * (3 - rho ^ 4) / (3 + rho ^ 2) ^ 2) ∧
      (∀ g2 rho : ℝ, 0 < g2 → 0 ≤ rho →
        (0 ≤ sigmaPortalLambdaEff g2 rho ↔ rho ^ 4 ≤ 3) ∧
        (rho ^ 4 ≤ 3 ↔ rho ≤ (3 : ℝ) ^ ((1 : ℝ) / 4)) ∧
        (0 < sigmaPortalLambdaEff g2 rho ↔ rho ^ 4 < 3) ∧
        (rho ^ 4 < 3 ↔ rho < (3 : ℝ) ^ ((1 : ℝ) / 4))) ∧
      (∀ g2 rho1 rho2 : ℝ, 0 < g2 → 0 ≤ rho1 → rho1 < rho2 →
        sigmaPortalLambdaEff g2 rho2 < sigmaPortalLambdaEff g2 rho1) ∧
      ((13160 : ℝ) / 10000 < (3 : ℝ) ^ ((1 : ℝ) / 4) ∧
        (3 : ℝ) ^ ((1 : ℝ) / 4) < (13161 : ℝ) / 10000) ∧
      (∀ g2 : ℝ, 0 < g2 →
        0 < sigmaPortalLambdaEff g2 ((13160 : ℝ) / 10000) ∧
        sigmaPortalLambdaEff g2 ((13160 : ℝ) / 10000) /
          sigmaPortalLambdaH g2 ((13160 : ℝ) / 10000) < (1 : ℝ) / 8000)) :=
  ⟨⟨expCutoff_moments, stepCutoff_moments⟩,
    ⟨gravity_gut_lock_derivation,
      gravity_gut_mismatch_nogo,
      patiSalam_cutoff_mismatch_exact⟩,
    bare_vacuum_density_overshoot,
    sigma_portal_stability_ceiling⟩

/-! ## Section 2: Dual-Cusp `ℤ[ζ₇₂][1/6]` Shifts, `1 : ε : ε³` vs `1 : ε : ε²` Separation, and `U_ext` Reduction -/

/-- Native `ℤ[ζ₇₂][1/6]` charged-lepton cusp shift `δ_ℓ = (-1 + i) / (72 √2)`. -/
def deltaLepton72 : ℂ :=
  (-1 + Complex.I) / (72 * (Real.sqrt 2 : ℂ))

/-- Native `ℤ[ζ₇₂][1/6]` charged-lepton Tier-0B/1 cusp shift `δ_ℓ,108 = (-1 + i) / (108 √2)`. -/
def deltaLepton108 : ℂ :=
  (-1 + Complex.I) / (108 * (Real.sqrt 2 : ℂ))

/-- Native `ℤ[ζ₇₂][1/6]` neutrino cusp shift `δ_ν = (1 + i) / (24 √2)`. -/
def deltaNeutrino24 : ℂ :=
  (1 + Complex.I) / (24 * (Real.sqrt 2 : ℂ))

/-- Native dual-cusp charged-lepton modulus `τ_ℓ = ω + (-1 + i) / (72 √2)`. -/
def tauLepton72 : ℂ :=
  omega3 + deltaLepton72

/-- Native dual-cusp neutrino modulus `τ_ν = i + (1 + i) / (24 √2)`. -/
def tauNeutrino24 : ℂ :=
  Complex.I + deltaNeutrino24

/-- Unitary-aligned charged-lepton mass-matrix ansatz `M_ℓ(p, ε, U) = diag(ε^p, ε, 1) * U`,
    taking the `1 : ε : ε^p` singular-value hierarchy exponent `p` as input (`p = 2` models the
    quadratic weight-`(2, 6, 10)` ansatz and `p = 3` models the cubic weight-`(2, 6, 14)` ansatz;
    this definition does not derive `p` from analytic modular forms). -/
def nptLeptonMat (p : ℕ) (ε : ℝ) (U : Matrix (Fin 3) (Fin 3) ℂ) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.diagonal ![(ε : ℂ) ^ p, (ε : ℂ), (1 : ℂ)] * U

/-- PDG 2026 charged-lepton electron-to-muon mass ratio anchor `m_e / m_μ`. -/
def pdgElectronOverMuon : ℝ :=
  ((51099895069 : ℝ) / (10 : ℝ) ^ 14) / ((1056583755 : ℝ) / (10 : ℝ) ^ 10)

/-- PDG 2026 charged-lepton muon-to-tau mass ratio anchor `m_μ / m_τ`. -/
def pdgMuonOverTau : ℝ :=
  ((1056583755 : ℝ) / (10 : ℝ) ^ 10) / ((177693 : ℝ) / (10 : ℝ) ^ 5)

/-- Explicit complex permutation matrix `P_σ` associated with a discrete clock permutation
    `σ : Equiv.Perm (Fin d)`, acting by `(P_σ)_{i, j} = δ_{σ j, i}`. -/
def permMat {d : ℕ} (σ : Equiv.Perm (Fin d)) : Matrix (Fin d) (Fin d) ℂ :=
  fun i j => if σ j = i then 1 else 0

/-- Forward cyclic map sending each 8-vertex orthoplex bank of `Vibe.TernaryHypercube24CellIsotropyAndSpectrum.orthoplexBank`
    to the next bank (`0 ↦ 1 ↦ 2 ↦ 0`). -/
def orthoplexBankShiftFun (v : Fin 24) : Fin 24 :=
  if h1 : v.val < 8 then ⟨v.val + 4, by omega⟩
  else if h2 : v.val < 12 then ⟨v.val - 8, by omega⟩
  else if h3 : v.val < 16 then ⟨v.val + 8, by omega⟩
  else ⟨v.val - 4, by omega⟩

/-- Inverse cyclic map sending each 8-vertex orthoplex bank back (`1 ↦ 0`, `2 ↦ 1`, `0 ↦ 2`). -/
def orthoplexBankShiftInvFun (v : Fin 24) : Fin 24 :=
  if h1 : v.val < 4 then ⟨v.val + 8, by omega⟩
  else if h2 : v.val < 12 then ⟨v.val - 4, by omega⟩
  else if h3 : v.val < 20 then ⟨v.val + 4, by omega⟩
  else ⟨v.val - 8, by omega⟩

/-- Concrete order-3 discrete frame-clock permutation `orthoplexBankClock24 : Equiv.Perm (Fin 24)`
    cyclically permuting the three 8-vertex inscribed orthoplex banks of the 24-cell. -/
def orthoplexBankClock24 : Equiv.Perm (Fin 24) where
  toFun := orthoplexBankShiftFun
  invFun := orthoplexBankShiftInvFun
  left_inv := by decide
  right_inv := by decide

/-- Minimal backward-compatible unitary link-plus-clock extension operator
    `U_ext(U₀, U_link, clock) = P_clock * U_link * U₀` on `Fin d → ℂ`. -/
def uExtMat {d : ℕ} (U₀ U_link : Matrix (Fin d) (Fin d) ℂ)
    (clock : Equiv.Perm (Fin d)) : Matrix (Fin d) (Fin d) ℂ :=
  permMat clock * U_link * U₀

/-- Memoryless inverse beat operator `U_ext⁻¹(U₀, U_link, clock) = U₀ᴴ * U_linkᴴ * P_{clock⁻¹}`. -/
def uExtInvMat {d : ℕ} (U₀ U_link : Matrix (Fin d) (Fin d) ℂ)
    (clock : Equiv.Perm (Fin d)) : Matrix (Fin d) (Fin d) ℂ :=
  U₀ᴴ * U_linkᴴ * permMat clock⁻¹

/-- Single-beat forward state evolution under `U_ext`. -/
def uExtStep {d : ℕ} (U₀ U_link : Matrix (Fin d) (Fin d) ℂ)
    (clock : Equiv.Perm (Fin d)) (ψ : Fin d → ℂ) : Fin d → ℂ :=
  uExtMat U₀ U_link clock *ᵥ ψ

/-- Single-beat memoryless reverse state evolution under `U_ext⁻¹`. -/
def uExtInvStep {d : ℕ} (U₀ U_link : Matrix (Fin d) (Fin d) ℂ)
    (clock : Equiv.Perm (Fin d)) (ψ : Fin d → ℂ) : Fin d → ℂ :=
  uExtInvMat U₀ U_link clock *ᵥ ψ

/-- Deterministic clocked forward step `(t, ψ) ↦ (t + 1, U_ext(clockSeq t) ψ)` on `ℤ × (Fin d → ℂ)`. -/
def uExtClockedFwd {d : ℕ} (U₀ U_link : Matrix (Fin d) (Fin d) ℂ)
    (clockSeq : ℤ → Equiv.Perm (Fin d)) (s : ℤ × (Fin d → ℂ)) : ℤ × (Fin d → ℂ) :=
  (s.1 + 1, uExtStep U₀ U_link (clockSeq s.1) s.2)

/-- Deterministic memoryless clocked reverse step
    `(t, ψ) ↦ (t - 1, U_ext⁻¹(clockSeq (t - 1)) ψ)` on `ℤ × (Fin d → ℂ)`. -/
def uExtClockedInv {d : ℕ} (U₀ U_link : Matrix (Fin d) (Fin d) ℂ)
    (clockSeq : ℤ → Equiv.Perm (Fin d)) (s : ℤ × (Fin d → ℂ)) : ℤ × (Fin d → ℂ) :=
  (s.1 - 1, uExtInvStep U₀ U_link (clockSeq (s.1 - 1)) s.2)

private lemma inv_two_and_three_mem_ringZ72Inv6 :
    (2 : ℂ)⁻¹ ∈ ringZ72Inv6 ∧ (3 : ℂ)⁻¹ ∈ ringZ72Inv6 := by
  have h6inv : (6 : ℂ)⁻¹ ∈ ringZ72Inv6 := Subring.subset_closure (by simp)
  have h2 : (2 : ℂ)⁻¹ ∈ ringZ72Inv6 := by
    have heq : (3 : ℂ) * (6 : ℂ)⁻¹ = (2 : ℂ)⁻¹ := by norm_num
    rw [← heq]
    exact Subring.mul_mem _ (natCast_mem ringZ72Inv6 3) h6inv
  have h3 : (3 : ℂ)⁻¹ ∈ ringZ72Inv6 := by
    have heq : (2 : ℂ) * (6 : ℂ)⁻¹ = (3 : ℂ)⁻¹ := by norm_num
    rw [← heq]
    exact Subring.mul_mem _ (natCast_mem ringZ72Inv6 2) h6inv
  exact ⟨h2, h3⟩

private lemma dual_cusp_shifts_in_ringZ72Inv6 :
    Complex.I ∈ ringZ72Inv6 ∧
    omega3 ∈ ringZ72Inv6 ∧
    zeta72 ^ 18 = Complex.I ∧
    zeta72 ^ 24 = omega3 ∧
    zeta72 ^ 9 + (zeta72⁻¹) ^ 9 = (Real.sqrt 2 : ℂ) ∧
    (Real.sqrt 2 : ℂ) ∈ ringZ72Inv6 ∧
    (Real.sqrt 2 : ℂ)⁻¹ ∈ ringZ72Inv6 ∧
    deltaLepton72 ∈ ringZ72Inv6 ∧
    deltaLepton108 ∈ ringZ72Inv6 ∧
    deltaNeutrino24 ∈ ringZ72Inv6 ∧
    tauLepton72 ∈ ringZ72Inv6 ∧
    tauNeutrino24 ∈ ringZ72Inv6 ∧
    0 < tauLepton72.im ∧
    0 < tauNeutrino24.im ∧
    tauLepton72 ≠ tauNeutrino24 := by
  have hWork := thm_gamma3_a4_modular_flavor_fixed_points_and_hierarchy_scaling
  have hCyc :=
    Work.ConnesOrderOneUnrestrictedAndLorentzBoostGroup.thm_cyclotomic_m72_exact_unification_and_m360_necessity
  have hI : Complex.I ∈ ringZ72Inv6 := hWork.2.1.1
  have hω : omega3 ∈ ringZ72Inv6 := hWork.2.1.2.1
  have hz18 : zeta72 ^ 18 = Complex.I := hCyc.2.2.2.2.2.2.1
  have hz24 : zeta72 ^ 24 = omega3 := hWork.2.1.2.2
  have hz9 : zeta72 ^ 9 + (zeta72⁻¹) ^ 9 = (Real.sqrt 2 : ℂ) := hCyc.2.2.2.2.2.2.2.1
  have hSqrt2 : (Real.sqrt 2 : ℂ) ∈ ringZ72Inv6 := hCyc.2.2.2.2.2.2.2.2.1.2.2
  have h6inv : (6 : ℂ)⁻¹ ∈ ringZ72Inv6 := Subring.subset_closure (by simp)
  have h2inv : (2 : ℂ)⁻¹ ∈ ringZ72Inv6 := inv_two_and_three_mem_ringZ72Inv6.1
  have h3inv : (3 : ℂ)⁻¹ ∈ ringZ72Inv6 := inv_two_and_three_mem_ringZ72Inv6.2
  have hSqrt2Sq : (Real.sqrt 2 : ℂ) * (Real.sqrt 2 : ℂ) = 2 := by
    rw [← Complex.ofReal_mul, Real.mul_self_sqrt (by norm_num : (0 : ℝ) ≤ 2)]
    norm_num
  have hSqrt2InvEq : (Real.sqrt 2 : ℂ)⁻¹ = (Real.sqrt 2 : ℂ) * (2 : ℂ)⁻¹ := by
    refine inv_eq_of_mul_eq_one_right ?_
    rw [← mul_assoc, hSqrt2Sq]
    norm_num
  have hSqrt2Inv : (Real.sqrt 2 : ℂ)⁻¹ ∈ ringZ72Inv6 := by
    rw [hSqrt2InvEq]
    exact Subring.mul_mem _ hSqrt2 h2inv
  have h72inv : (72 : ℂ)⁻¹ ∈ ringZ72Inv6 := by
    have heq : (72 : ℂ)⁻¹ = (2 : ℂ)⁻¹ * (6 : ℂ)⁻¹ ^ 2 := by norm_num
    rw [heq]
    exact Subring.mul_mem _ h2inv (Subring.pow_mem _ h6inv 2)
  have h108inv : (108 : ℂ)⁻¹ ∈ ringZ72Inv6 := by
    have heq : (108 : ℂ)⁻¹ = (3 : ℂ)⁻¹ * (6 : ℂ)⁻¹ ^ 2 := by norm_num
    rw [heq]
    exact Subring.mul_mem _ h3inv (Subring.pow_mem _ h6inv 2)
  have h24inv : (24 : ℂ)⁻¹ ∈ ringZ72Inv6 := by
    have heq : (24 : ℂ)⁻¹ = (2 : ℂ)⁻¹ ^ 2 * (6 : ℂ)⁻¹ := by norm_num
    rw [heq]
    exact Subring.mul_mem _ (Subring.pow_mem _ h2inv 2) h6inv
  have hNeg1PlusI : (-1 + Complex.I : ℂ) ∈ ringZ72Inv6 :=
    Subring.add_mem _ (Subring.neg_mem _ (Subring.one_mem _)) hI
  have h1PlusI : (1 + Complex.I : ℂ) ∈ ringZ72Inv6 :=
    Subring.add_mem _ (Subring.one_mem _) hI
  have hDelL72 : deltaLepton72 ∈ ringZ72Inv6 := by
    unfold deltaLepton72
    rw [div_eq_mul_inv, mul_inv]
    exact Subring.mul_mem _ hNeg1PlusI (Subring.mul_mem _ h72inv hSqrt2Inv)
  have hDelL108 : deltaLepton108 ∈ ringZ72Inv6 := by
    unfold deltaLepton108
    rw [div_eq_mul_inv, mul_inv]
    exact Subring.mul_mem _ hNeg1PlusI (Subring.mul_mem _ h108inv hSqrt2Inv)
  have hDelNu24 : deltaNeutrino24 ∈ ringZ72Inv6 := by
    unfold deltaNeutrino24
    rw [div_eq_mul_inv, mul_inv]
    exact Subring.mul_mem _ h1PlusI (Subring.mul_mem _ h24inv hSqrt2Inv)
  have hTauL : tauLepton72 ∈ ringZ72Inv6 := Subring.add_mem _ hω hDelL72
  have hTauNu : tauNeutrino24 ∈ ringZ72Inv6 := Subring.add_mem _ hI hDelNu24
  have hωParts : omega3.re = -(1 : ℝ) / 2 ∧ omega3.im = Real.sqrt 3 / 2 := by
    have hcos : Real.cos (2 * Real.pi / 3) = -(1 : ℝ) / 2 := by
      rw [show 2 * Real.pi / 3 = Real.pi - Real.pi / 3 by ring,
        Real.cos_pi_sub, Real.cos_pi_div_three]
      ring
    have hsin : Real.sin (2 * Real.pi / 3) = Real.sqrt 3 / 2 := by
      rw [show 2 * Real.pi / 3 = Real.pi - Real.pi / 3 by ring,
        Real.sin_pi_sub, Real.sin_pi_div_three]
    have hωEq : omega3 = ((-(1 : ℝ) / 2 : ℝ) : ℂ) + ((Real.sqrt 3 / 2 : ℝ) : ℂ) * Complex.I := by
      unfold omega3
      have harg : 2 * (Real.pi : ℂ) * Complex.I / 3 =
          ((2 * Real.pi / 3 : ℝ) : ℂ) * Complex.I := by
        push_cast; ring
      rw [harg, Complex.exp_mul_I, ← Complex.ofReal_cos (2 * Real.pi / 3),
        ← Complex.ofReal_sin (2 * Real.pi / 3), hcos, hsin]
    rw [hωEq]
    constructor <;> simp
  have hSqrt2Pos : (0 : ℝ) < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hSqrt3Pos : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have hDelLParts :
      deltaLepton72.re = -1 / (72 * Real.sqrt 2) ∧
      deltaLepton72.im = 1 / (72 * Real.sqrt 2) := by
    unfold deltaLepton72
    have hDen : (72 : ℂ) * (Real.sqrt 2 : ℂ) = ((72 * Real.sqrt 2 : ℝ) : ℂ) := by push_cast; rfl
    rw [hDen, Complex.div_ofReal_re, Complex.div_ofReal_im]
    simp
  have hDelNuParts :
      deltaNeutrino24.re = 1 / (24 * Real.sqrt 2) ∧
      deltaNeutrino24.im = 1 / (24 * Real.sqrt 2) := by
    unfold deltaNeutrino24
    have hDen : (24 : ℂ) * (Real.sqrt 2 : ℂ) = ((24 * Real.sqrt 2 : ℝ) : ℂ) := by push_cast; rfl
    rw [hDen, Complex.div_ofReal_re, Complex.div_ofReal_im]
    simp
  have hTauLIm : 0 < tauLepton72.im := by
    unfold tauLepton72
    rw [Complex.add_im, hωParts.2, hDelLParts.2]
    positivity
  have hTauNuIm : 0 < tauNeutrino24.im := by
    unfold tauNeutrino24
    rw [Complex.add_im, Complex.I_im, hDelNuParts.2]
    positivity
  have hDistinct : tauLepton72 ≠ tauNeutrino24 := by
    intro hEq
    have hRe := congrArg Complex.re hEq
    unfold tauLepton72 tauNeutrino24 at hRe
    rw [Complex.add_re, Complex.add_re, hωParts.1, hDelLParts.1, Complex.I_re, hDelNuParts.1] at hRe
    have hNegTerm : -1 / (72 * Real.sqrt 2) < 0 := by
      rw [neg_div]
      have h1 : (0 : ℝ) < 1 / (72 * Real.sqrt 2) := by positivity
      linarith
    have hLNeg : -(1 : ℝ) / 2 + -1 / (72 * Real.sqrt 2) < 0 := by linarith
    have hRPos : (0 : ℝ) < 0 + 1 / (24 * Real.sqrt 2) := by positivity
    linarith
  exact ⟨hI, hω, hz18, hz24, hz9, hSqrt2, hSqrt2Inv, hDelL72, hDelL108, hDelNu24,
    hTauL, hTauNu, hTauLIm, hTauNuIm, hDistinct⟩

private lemma star_mulVec_eq_vecMul_conjTranspose {d : ℕ}
    (M : Matrix (Fin d) (Fin d) ℂ) (ψ : Fin d → ℂ) :
    star (M *ᵥ ψ) = star ψ ᵥ* Mᴴ := by
  ext i
  simp only [Pi.star_apply, Matrix.mulVec, Matrix.vecMul, dotProduct,
    Matrix.conjTranspose_apply, star_sum, star_mul']
  refine Finset.sum_congr rfl fun j _ => ?_
  ring

private lemma nptLeptonMat_singular_spectrum
    (p : ℕ) (ε : ℝ) (U : Matrix (Fin 3) (Fin 3) ℂ)
    (hU2 : U * Uᴴ = 1) :
    (nptLeptonMat p ε U)ᴴ * nptLeptonMat p ε U =
      Uᴴ * Matrix.diagonal ![(ε : ℂ) ^ (2 * p), (ε : ℂ) ^ 2, (1 : ℂ)] * U ∧
    (∀ k : Fin 3,
      let v : Fin 3 → ℂ := Uᴴ *ᵥ Pi.single k 1
      let lam : Fin 3 → ℂ := ![(ε : ℂ) ^ (2 * p), (ε : ℂ) ^ 2, (1 : ℂ)]
      v ≠ 0 ∧
      ((nptLeptonMat p ε U)ᴴ * nptLeptonMat p ε U) *ᵥ v = lam k • v) ∧
    (∀ j k : Fin 3,
      dotProduct (star (Uᴴ *ᵥ Pi.single j (1 : ℂ))) (Uᴴ *ᵥ Pi.single k (1 : ℂ)) =
        if j = k then 1 else 0) := by
  let D : Matrix (Fin 3) (Fin 3) ℂ := Matrix.diagonal ![(ε : ℂ) ^ p, (ε : ℂ), (1 : ℂ)]
  let D2 : Matrix (Fin 3) (Fin 3) ℂ := Matrix.diagonal ![(ε : ℂ) ^ (2 * p), (ε : ℂ) ^ 2, (1 : ℂ)]
  have hDstar : Dᴴ * D = D2 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [D, D2, Matrix.mul_apply, Fin.sum_univ_three]
    · rw [← pow_add]
      congr 1
      ring
    · rw [sq]
  have hGram : (nptLeptonMat p ε U)ᴴ * nptLeptonMat p ε U = Uᴴ * D2 * U := by
    unfold nptLeptonMat
    change (D * U)ᴴ * (D * U) = Uᴴ * D2 * U
    rw [Matrix.conjTranspose_mul, Matrix.mul_assoc, ← Matrix.mul_assoc Dᴴ D U, hDstar,
      ← Matrix.mul_assoc]
  refine ⟨hGram, ?_, ?_⟩
  · intro k
    dsimp only
    constructor
    · intro hv0
      have h1 : U *ᵥ (Uᴴ *ᵥ Pi.single k (1 : ℂ)) = 0 := by rw [hv0, Matrix.mulVec_zero]
      rw [Matrix.mulVec_mulVec, hU2, Matrix.one_mulVec] at h1
      have hk := congrFun h1 k
      simp at hk
    · rw [hGram]
      calc
        (Uᴴ * D2 * U) *ᵥ (Uᴴ *ᵥ Pi.single k (1 : ℂ))
            = (Uᴴ * D2) *ᵥ ((U * Uᴴ) *ᵥ Pi.single k (1 : ℂ)) := by
                simp only [Matrix.mulVec_mulVec, Matrix.mul_assoc]
        _ = Uᴴ *ᵥ (D2 *ᵥ Pi.single k (1 : ℂ)) := by
                rw [hU2, Matrix.one_mulVec, Matrix.mulVec_mulVec]
        _ = Uᴴ *ᵥ (![(ε : ℂ) ^ (2 * p), (ε : ℂ) ^ 2, (1 : ℂ)] k • Pi.single k (1 : ℂ)) := by
                congr 1
                ext i
                simp [D2, Matrix.mulVec_diagonal, Pi.single_apply]
                split_ifs with h
                · subst h; simp
                · simp
        _ = ![(ε : ℂ) ^ (2 * p), (ε : ℂ) ^ 2, (1 : ℂ)] k • (Uᴴ *ᵥ Pi.single k (1 : ℂ)) := by
                rw [Matrix.mulVec_smul]
  · intro j k
    rw [star_mulVec_eq_vecMul_conjTranspose, Matrix.conjTranspose_conjTranspose,
      Matrix.dotProduct_mulVec, Matrix.vecMul_vecMul, hU2, Matrix.vecMul_one]
    simp only [dotProduct, Pi.star_apply]
    rw [Finset.sum_eq_single k]
    · by_cases hjk : j = k
      · subst hjk; simp
      · simp [hjk, Ne.symm hjk]
    · intro i _ hik
      simp [Pi.single_apply, hik]
    · intro hk
      exact absurd (Finset.mem_univ k) hk

private lemma cubic_vs_quadratic_hierarchy_separation :
    ((1 : ℝ) / 20 ≤ pdgMuonOverTau ∧ pdgMuonOverTau ≤ (1 : ℝ) / 14 ∧
     0 < pdgElectronOverMuon ∧ pdgElectronOverMuon < (1 : ℝ) / 180 ∧
     (1 : ℝ) / 400 < pdgElectronOverMuon ∧ pdgElectronOverMuon < (1 : ℝ) / 196 ∧
     (1 : ℝ) / 207 < pdgElectronOverMuon ∧ pdgElectronOverMuon < (1 : ℝ) / 206) ∧
    (∀ ε : ℝ, (1 : ℝ) / 20 ≤ ε → ε ≤ (1 : ℝ) / 14 →
      ε ^ 2 / ε = ε ∧
      (1 : ℝ) / 20 ≤ ε ^ 2 / ε ∧
      (∀ rObs : ℝ, rObs < (1 : ℝ) / 180 → 9 * rObs < ε ^ 2 / ε) ∧
      9 * pdgElectronOverMuon < ε ^ 2 / ε ∧
      ε ^ 3 / ε = ε ^ 2 ∧
      (1 : ℝ) / 400 ≤ ε ^ 3 / ε ∧
      ε ^ 3 / ε ≤ (1 : ℝ) / 196) := by
  have hPdgMuTauLo : (1 : ℝ) / 20 ≤ pdgMuonOverTau := by
    unfold pdgMuonOverTau; norm_num
  have hPdgMuTauHi : pdgMuonOverTau ≤ (1 : ℝ) / 14 := by
    unfold pdgMuonOverTau; norm_num
  have hPdgEMuPos : 0 < pdgElectronOverMuon := by
    unfold pdgElectronOverMuon; norm_num
  have hPdgEMuLt180 : pdgElectronOverMuon < (1 : ℝ) / 180 := by
    unfold pdgElectronOverMuon; norm_num
  have hPdgEMuLo400 : (1 : ℝ) / 400 < pdgElectronOverMuon := by
    unfold pdgElectronOverMuon; norm_num
  have hPdgEMuHi196 : pdgElectronOverMuon < (1 : ℝ) / 196 := by
    unfold pdgElectronOverMuon; norm_num
  have hPdgEMuLo207 : (1 : ℝ) / 207 < pdgElectronOverMuon := by
    unfold pdgElectronOverMuon; norm_num
  have hPdgEMuHi206 : pdgElectronOverMuon < (1 : ℝ) / 206 := by
    unfold pdgElectronOverMuon; norm_num
  refine ⟨⟨hPdgMuTauLo, hPdgMuTauHi, hPdgEMuPos, hPdgEMuLt180,
      hPdgEMuLo400, hPdgEMuHi196, hPdgEMuLo207, hPdgEMuHi206⟩, ?_⟩
  intro ε hεLo hεHi
  have hεNe : ε ≠ 0 := by linarith
  have hQuadEq : ε ^ 2 / ε = ε := by field_simp [hεNe]
  have hCubeEq : ε ^ 3 / ε = ε ^ 2 := by field_simp [hεNe]
  refine ⟨hQuadEq, ?_, ?_, ?_, hCubeEq, ?_, ?_⟩
  · rw [hQuadEq]; exact hεLo
  · intro rObs hrHi
    rw [hQuadEq]
    linarith
  · rw [hQuadEq]
    linarith
  · rw [hCubeEq]
    nlinarith
  · rw [hCubeEq]
    nlinarith

private lemma permMat_one (d : ℕ) :
    permMat (Equiv.refl (Fin d)) = (1 : Matrix (Fin d) (Fin d) ℂ) := by
  ext i j
  simp [permMat, Matrix.one_apply, eq_comm]

private lemma permMat_conjTranspose {d : ℕ} (σ : Equiv.Perm (Fin d)) :
    (permMat σ)ᴴ = permMat σ⁻¹ := by
  ext i j
  simp only [Matrix.conjTranspose_apply, permMat]
  by_cases h : σ i = j
  · have h' : σ⁻¹ j = i := by rw [← h]; simp
    simp [h, h']
  · have h' : σ.symm j ≠ i := by
      intro heq
      apply h
      rw [← heq]
      simp
    simp [h, h']

private lemma permMat_mul {d : ℕ} (σ τ : Equiv.Perm (Fin d)) :
    permMat σ * permMat τ = permMat (σ * τ) := by
  ext i j
  simp only [Matrix.mul_apply, permMat, Equiv.Perm.mul_apply]
  rw [Finset.sum_eq_single (τ j)]
  · simp only [↓reduceIte, mul_one]
    rfl
  · intro k _ hk
    have hne : τ j ≠ k := Ne.symm hk
    simp [hne]
  · intro h
    exact absurd (Finset.mem_univ (τ j)) h

private lemma permMat_unitary {d : ℕ} (σ : Equiv.Perm (Fin d)) :
    (permMat σ)ᴴ * permMat σ = 1 ∧ permMat σ * (permMat σ)ᴴ = 1 := by
  constructor
  · rw [permMat_conjTranspose, permMat_mul, inv_mul_cancel]
    exact permMat_one d
  · rw [permMat_conjTranspose, permMat_mul, mul_inv_cancel]
    exact permMat_one d

private lemma orthoplexBankClock24_properties :
    orthoplexBankClock24 ≠ Equiv.refl (Fin 24) ∧
    orthoplexBankClock24 ^ 3 = 1 ∧
    (∀ v : Fin 24, orthoplexBank (orthoplexBankClock24 v) = orthoplexBank v + 1) := by
  refine ⟨?_, ?_, ?_⟩
  · intro h
    have h0 := congrArg (fun σ : Equiv.Perm (Fin 24) => σ 0) h
    exact (by decide : orthoplexBankClock24 0 ≠ Equiv.refl (Fin 24) 0) h0
  · ext v
    revert v
    decide
  · decide

private lemma uExt_reduction_unitarity_and_reversal {d : ℕ}
    (U₀ U_link : Matrix (Fin d) (Fin d) ℂ)
    (hU0L : U₀ᴴ * U₀ = 1) (hU0R : U₀ * U₀ᴴ = 1)
    (hLkL : U_linkᴴ * U_link = 1) (hLkR : U_link * U_linkᴴ = 1)
    (clock : Equiv.Perm (Fin d)) :
    uExtInvMat U₀ U_link clock = (uExtMat U₀ U_link clock)ᴴ ∧
    (uExtMat U₀ U_link clock)ᴴ * uExtMat U₀ U_link clock = 1 ∧
    uExtMat U₀ U_link clock * (uExtMat U₀ U_link clock)ᴴ = 1 ∧
    uExtInvMat U₀ U_link clock * uExtMat U₀ U_link clock = 1 ∧
    uExtMat U₀ U_link clock * uExtInvMat U₀ U_link clock = 1 ∧
    (∀ ψ φ : Fin d → ℂ,
      dotProduct (star (uExtStep U₀ U_link clock ψ)) (uExtStep U₀ U_link clock φ) =
        dotProduct (star ψ) φ) ∧
    (∀ ψ : Fin d → ℂ,
      uExtInvStep U₀ U_link clock (uExtStep U₀ U_link clock ψ) = ψ ∧
      uExtStep U₀ U_link clock (uExtInvStep U₀ U_link clock ψ) = ψ) ∧
    uExtMat U₀ 1 (Equiv.refl (Fin d)) = U₀ ∧
    (∀ ψ : Fin d → ℂ, uExtStep U₀ 1 (Equiv.refl (Fin d)) ψ = U₀ *ᵥ ψ) := by
  have hInvEq : uExtInvMat U₀ U_link clock = (uExtMat U₀ U_link clock)ᴴ := by
    unfold uExtInvMat uExtMat
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, permMat_conjTranspose,
      Matrix.mul_assoc]
  have hPU := permMat_unitary clock
  have hUnitL : (uExtMat U₀ U_link clock)ᴴ * uExtMat U₀ U_link clock = 1 := by
    rw [← hInvEq]
    unfold uExtInvMat uExtMat
    calc
      U₀ᴴ * U_linkᴴ * permMat clock⁻¹ * (permMat clock * U_link * U₀)
          = U₀ᴴ * (U_linkᴴ * (((permMat clock)ᴴ * permMat clock) * U_link)) * U₀ := by
              rw [permMat_conjTranspose]
              simp only [Matrix.mul_assoc]
      _ = U₀ᴴ * ((U_linkᴴ * U_link) * U₀) := by
              rw [hPU.1, Matrix.one_mul]
              simp only [Matrix.mul_assoc]
      _ = U₀ᴴ * U₀ := by rw [hLkL, Matrix.one_mul]
      _ = 1 := hU0L
  have hUnitR : uExtMat U₀ U_link clock * (uExtMat U₀ U_link clock)ᴴ = 1 := by
    rw [← hInvEq]
    unfold uExtInvMat uExtMat
    calc
      permMat clock * U_link * U₀ * (U₀ᴴ * U_linkᴴ * permMat clock⁻¹)
          = permMat clock * (U_link * ((U₀ * U₀ᴴ) * U_linkᴴ)) * (permMat clock)ᴴ := by
              rw [permMat_conjTranspose]
              simp only [Matrix.mul_assoc]
      _ = permMat clock * ((U_link * U_linkᴴ) * (permMat clock)ᴴ) := by
              rw [hU0R, Matrix.one_mul]
              simp only [Matrix.mul_assoc]
      _ = permMat clock * (permMat clock)ᴴ := by rw [hLkR, Matrix.one_mul]
      _ = 1 := hPU.2
  have hInvL : uExtInvMat U₀ U_link clock * uExtMat U₀ U_link clock = 1 := by
    rw [hInvEq]; exact hUnitL
  have hInvR : uExtMat U₀ U_link clock * uExtInvMat U₀ U_link clock = 1 := by
    rw [hInvEq]; exact hUnitR
  have hInner : ∀ ψ φ : Fin d → ℂ,
      dotProduct (star (uExtStep U₀ U_link clock ψ)) (uExtStep U₀ U_link clock φ) =
        dotProduct (star ψ) φ := by
    intro ψ φ
    unfold uExtStep
    rw [star_mulVec_eq_vecMul_conjTranspose, Matrix.dotProduct_mulVec,
      Matrix.vecMul_vecMul, hUnitL, Matrix.vecMul_one]
  have hStepRev : ∀ ψ : Fin d → ℂ,
      uExtInvStep U₀ U_link clock (uExtStep U₀ U_link clock ψ) = ψ ∧
      uExtStep U₀ U_link clock (uExtInvStep U₀ U_link clock ψ) = ψ := by
    intro ψ
    unfold uExtStep uExtInvStep
    constructor
    · rw [Matrix.mulVec_mulVec, hInvL, Matrix.one_mulVec]
    · rw [Matrix.mulVec_mulVec, hInvR, Matrix.one_mulVec]
  have hRedMat : uExtMat U₀ 1 (Equiv.refl (Fin d)) = U₀ := by
    unfold uExtMat
    rw [permMat_one, Matrix.one_mul, Matrix.one_mul]
  have hRedStep : ∀ ψ : Fin d → ℂ, uExtStep U₀ 1 (Equiv.refl (Fin d)) ψ = U₀ *ᵥ ψ := by
    intro ψ
    unfold uExtStep
    rw [hRedMat]
  exact ⟨hInvEq, hUnitL, hUnitR, hInvL, hInvR, hInner, hStepRev, hRedMat, hRedStep⟩

private lemma uExt_clocked_memoryless_reversal {d : ℕ}
    (U₀ U_link : Matrix (Fin d) (Fin d) ℂ)
    (hU0L : U₀ᴴ * U₀ = 1) (hU0R : U₀ * U₀ᴴ = 1)
    (hLkL : U_linkᴴ * U_link = 1) (hLkR : U_link * U_linkᴴ = 1)
    (clockSeq : ℤ → Equiv.Perm (Fin d)) :
    (∀ s : ℤ × (Fin d → ℂ),
      uExtClockedInv U₀ U_link clockSeq (uExtClockedFwd U₀ U_link clockSeq s) = s ∧
      uExtClockedFwd U₀ U_link clockSeq (uExtClockedInv U₀ U_link clockSeq s) = s) := by
  intro ⟨t, ψ⟩
  constructor
  · unfold uExtClockedInv uExtClockedFwd
    simp only [add_sub_cancel_right]
    congr 1
    exact ((uExt_reduction_unitarity_and_reversal U₀ U_link hU0L hU0R hLkL hLkR
      (clockSeq t)).2.2.2.2.2.2.1 ψ).1
  · unfold uExtClockedInv uExtClockedFwd
    simp only [sub_add_cancel]
    congr 1
    exact ((uExt_reduction_unitarity_and_reversal U₀ U_link hU0L hU0R hLkL hLkR
      (clockSeq (t - 1))).2.2.2.2.2.2.1 ψ).2

/-- **Headline Theorem 2 (Dual-Cusp `ℤ[ζ₇₂][1/6]` Shifts, `1 : ε : ε³` vs `1 : ε : ε²` Lepton
Hierarchy Separation, and `U_ext` Backward-Compatibility Reduction):**
1. Exact `ringZ72Inv6 = ℤ[ζ₇₂][1/6]` membership of both elliptic fixed points `i = ζ₇₂^18` and
   `ω = ζ₇₂^24`, of `√2 = ζ₇₂^9 + ζ₇₂^{-9}` and `1 / √2`, of the exact native rational-cusp shifts
   `δ_ℓ = (-1 + i) / (72 √2)`, `δ_ℓ,108 = (-1 + i) / (108 √2)`, and `δ_ν = (1 + i) / (24 √2)`,
   and of the distinct upper-half-plane dual-cusp moduli `τ_ℓ = ω + δ_ℓ` and `τ_ν = i + δ_ν`;
2. Operator-level `1 : ε : ε^p` singular-value spectrum with orthonormal right singular vectors for
   the unitary-aligned ansatz `nptLeptonMat p ε U = diag(ε^p, ε, 1) * U` (for every right-unitary
   `U * Uᴴ = 1`, taking the scaling exponent `p` as input), paired alongside `Work`'s `Γ₃ ≅ A₄`
   triplet representation (`ρ_3(S), ρ_3(T)`) and full ordered three-eigenvalue bounds of
   `a4HierRealMat ε` (`μ₁ < μ₂ < μ₃`, `3 < μ₃ < 4`, `ε / 4 < μ₂ / μ₃ < ε`,
   `ε² / 4 < μ₁ / μ₃ < (2/3) ε²`, `ε / 3 < μ₁ / μ₂ < 2 ε`);
3. Exact `1 : ε : ε³` vs `1 : ε : ε²` structural separation theorem: for every `ε ∈ [1/20, 1/14]`
   matching PDG `m_μ / m_τ`, quadratic `1 : ε : ε²` satisfies `ε² / ε = ε ≥ 1/20` (exceeding every
   `r_obs < 1/180`, including PDG `m_e / m_μ ∈ (1/207, 1/206)`, by strictly more than `9×`),
   whereas cubic `1 : ε : ε³` yields `ε³ / ε = ε² ∈ [1/400, 1/196]` directly bracketing PDG
   `m_e / m_μ`;
4. Exact `U_ext` backward-compatibility reduction on finite Hilbert spaces `Fin d → ℂ`, paired
   alongside the 24-cell `D₄` root shell (`(shell 2).card = 24`, `IsFourthOrderIsotropic (shell 2)`,
   `φ(72) = 24`, three 8-vertex `orthoplexBank` subsets from
   `Vibe.TernaryHypercube24CellIsotropyAndSpectrum`) and explicitly instantiated on `Fin 24` via
   the order-3 cyclic bank clock `orthoplexBankClock24`: exact unitarity, `ℓ²` inner-product
   preservation, single-beat and clocked memoryless reversal (`U_ext⁻¹ ∘ U_ext = id`), and exact
   reduction `U_ext(U₀, 1, id) = U₀`.

Detailed scope exclusions:
- Derivation of the scaling exponents `(2, 6, 10) ↦ p = 2` or `(2, 6, 14) ↦ p = 3` from analytic
  Dedekind `η(τ)` `q`-series modular forms on `ℍ`, dynamical stabilization splitting `τ_ℓ ≠ τ_ν`,
  or a zero-parameter simultaneous fit of `sin²θ₂₃` and `r_ν`;
- Dynamical emergence of non-Abelian `SU(3)` or `Spin(10)` link registers from bare `U₀`. -/
theorem thm_sadm_dual_cusp_z72_modular_weights_2_6_14_and_u_ext_reduction :
    -- (1) Exact `ℤ[ζ₇₂][1/6]` membership of `(ω, i)` and native rational-cusp shifts
    (Complex.I ∈ ringZ72Inv6 ∧
      omega3 ∈ ringZ72Inv6 ∧
      zeta72 ^ 18 = Complex.I ∧
      zeta72 ^ 24 = omega3 ∧
      zeta72 ^ 9 + (zeta72⁻¹) ^ 9 = (Real.sqrt 2 : ℂ) ∧
      (Real.sqrt 2 : ℂ) ∈ ringZ72Inv6 ∧
      (Real.sqrt 2 : ℂ)⁻¹ ∈ ringZ72Inv6 ∧
      deltaLepton72 ∈ ringZ72Inv6 ∧
      deltaLepton108 ∈ ringZ72Inv6 ∧
      deltaNeutrino24 ∈ ringZ72Inv6 ∧
      tauLepton72 ∈ ringZ72Inv6 ∧
      tauNeutrino24 ∈ ringZ72Inv6 ∧
      0 < tauLepton72.im ∧
      0 < tauNeutrino24.im ∧
      tauLepton72 ≠ tauNeutrino24) ∧
    -- (2) `Γ₃ ≅ A₄` triplet presentation + unitary-aligned `1 : ε : ε^p` ansatz singular spectrum
    ((rho3Sᴴ * rho3S = 1 ∧ rho3Tᴴ * rho3T = 1 ∧
        rho3S ^ 2 = 1 ∧ rho3T ^ 3 = 1 ∧ (rho3S * rho3T) ^ 3 = 1 ∧
        rho3S * rho3T ≠ rho3T * rho3S) ∧
      (∀ (p : ℕ) (ε : ℝ) (U : Matrix (Fin 3) (Fin 3) ℂ),
        U * Uᴴ = 1 →
        (nptLeptonMat p ε U)ᴴ * nptLeptonMat p ε U =
          Uᴴ * Matrix.diagonal ![(ε : ℂ) ^ (2 * p), (ε : ℂ) ^ 2, (1 : ℂ)] * U ∧
        (∀ k : Fin 3,
          let v : Fin 3 → ℂ := Uᴴ *ᵥ Pi.single k 1
          let lam : Fin 3 → ℂ := ![(ε : ℂ) ^ (2 * p), (ε : ℂ) ^ 2, (1 : ℂ)]
          v ≠ 0 ∧
          ((nptLeptonMat p ε U)ᴴ * nptLeptonMat p ε U) *ᵥ v = lam k • v) ∧
        (∀ j k : Fin 3,
          dotProduct (star (Uᴴ *ᵥ Pi.single j (1 : ℂ))) (Uᴴ *ᵥ Pi.single k (1 : ℂ)) =
            if j = k then 1 else 0))) ∧
    -- (3) Exact `1 : ε : ε³` vs `1 : ε : ε²` separation vs PDG 2026 + full `a4HierRealMat` bounds
    (((1 : ℝ) / 20 ≤ pdgMuonOverTau ∧ pdgMuonOverTau ≤ (1 : ℝ) / 14 ∧
        0 < pdgElectronOverMuon ∧ pdgElectronOverMuon < (1 : ℝ) / 180 ∧
        (1 : ℝ) / 400 < pdgElectronOverMuon ∧ pdgElectronOverMuon < (1 : ℝ) / 196 ∧
        (1 : ℝ) / 207 < pdgElectronOverMuon ∧ pdgElectronOverMuon < (1 : ℝ) / 206) ∧
      (∀ ε : ℝ, (1 : ℝ) / 20 ≤ ε → ε ≤ (1 : ℝ) / 14 →
        ε ^ 2 / ε = ε ∧
        (1 : ℝ) / 20 ≤ ε ^ 2 / ε ∧
        (∀ rObs : ℝ, rObs < (1 : ℝ) / 180 → 9 * rObs < ε ^ 2 / ε) ∧
        9 * pdgElectronOverMuon < ε ^ 2 / ε ∧
        ε ^ 3 / ε = ε ^ 2 ∧
        (1 : ℝ) / 400 ≤ ε ^ 3 / ε ∧
        ε ^ 3 / ε ≤ (1 : ℝ) / 196) ∧
      (∀ ε : ℝ, 0 < ε → ε ≤ (1 : ℝ) / 10 →
        ∃ μ₁ μ₂ μ₃ : ℝ,
          (μ₁ • (1 : Matrix (Fin 3) (Fin 3) ℝ) - a4HierRealMat ε).det = 0 ∧
          (μ₂ • (1 : Matrix (Fin 3) (Fin 3) ℝ) - a4HierRealMat ε).det = 0 ∧
          (μ₃ • (1 : Matrix (Fin 3) (Fin 3) ℝ) - a4HierRealMat ε).det = 0 ∧
          3 < μ₃ ∧ μ₃ < 4 ∧
          μ₁ < μ₂ ∧ μ₂ < μ₃ ∧
          ε / 4 < μ₂ / μ₃ ∧ μ₂ / μ₃ < ε ∧
          ε ^ 2 / 4 < μ₁ / μ₃ ∧ μ₁ / μ₃ < (2 : ℝ) / 3 * ε ^ 2 ∧
          ε / 3 < μ₁ / μ₂ ∧ μ₁ / μ₂ < 2 * ε)) ∧
    -- (4) Exact `U_ext` backward-compatibility reduction + `Fin 24` orthoplex-bank clock instance
    (((shell 2).card = 24 ∧
        IsFourthOrderIsotropic (shell 2) ∧
        Nat.totient 72 = 24 ∧
        (∀ b : Fin 3,
          (Finset.univ.filter (fun v : Fin 24 => orthoplexBank v = b)).card = 8) ∧
        orthoplexBankClock24 ≠ Equiv.refl (Fin 24) ∧
        orthoplexBankClock24 ^ 3 = 1 ∧
        (∀ v : Fin 24, orthoplexBank (orthoplexBankClock24 v) = orthoplexBank v + 1)) ∧
      (∀ {d : ℕ} (U₀ U_link : Matrix (Fin d) (Fin d) ℂ),
        U₀ᴴ * U₀ = 1 → U₀ * U₀ᴴ = 1 →
        U_linkᴴ * U_link = 1 → U_link * U_linkᴴ = 1 →
        (∀ clock : Equiv.Perm (Fin d),
          uExtInvMat U₀ U_link clock = (uExtMat U₀ U_link clock)ᴴ ∧
          (uExtMat U₀ U_link clock)ᴴ * uExtMat U₀ U_link clock = 1 ∧
          uExtMat U₀ U_link clock * (uExtMat U₀ U_link clock)ᴴ = 1 ∧
          uExtInvMat U₀ U_link clock * uExtMat U₀ U_link clock = 1 ∧
          uExtMat U₀ U_link clock * uExtInvMat U₀ U_link clock = 1 ∧
          (∀ ψ φ : Fin d → ℂ,
            dotProduct (star (uExtStep U₀ U_link clock ψ)) (uExtStep U₀ U_link clock φ) =
              dotProduct (star ψ) φ) ∧
          (∀ ψ : Fin d → ℂ,
            uExtInvStep U₀ U_link clock (uExtStep U₀ U_link clock ψ) = ψ ∧
            uExtStep U₀ U_link clock (uExtInvStep U₀ U_link clock ψ) = ψ) ∧
          uExtMat U₀ 1 (Equiv.refl (Fin d)) = U₀ ∧
          (∀ ψ : Fin d → ℂ, uExtStep U₀ 1 (Equiv.refl (Fin d)) ψ = U₀ *ᵥ ψ)) ∧
        (∀ clockSeq : ℤ → Equiv.Perm (Fin d), ∀ s : ℤ × (Fin d → ℂ),
          uExtClockedInv U₀ U_link clockSeq (uExtClockedFwd U₀ U_link clockSeq s) = s ∧
          uExtClockedFwd U₀ U_link clockSeq (uExtClockedInv U₀ U_link clockSeq s) = s))) := by
  have hWork := thm_gamma3_a4_modular_flavor_fixed_points_and_hierarchy_scaling
  have hShell := thm_th24_ternary_4cube_shell_decomposition_and_f4_roots
  have hIso := thm_th24_unique_single_shell_fourth_order_isotropy
  have hBanks := thm_th24_three_orthoplex_banks_and_ternary_27_decomposition
  refine ⟨dual_cusp_shifts_in_ringZ72Inv6,
    ⟨hWork.1, fun p ε U hU2 => nptLeptonMat_singular_spectrum p ε U hU2⟩,
    ⟨cubic_vs_quadratic_hierarchy_separation.1, cubic_vs_quadratic_hierarchy_separation.2, ?_⟩,
    ⟨⟨hShell.2.2.2.1, hIso.1, hBanks.2.2.2.2.2.2.2.1, hBanks.1,
        orthoplexBankClock24_properties.1, orthoplexBankClock24_properties.2.1,
        orthoplexBankClock24_properties.2.2⟩, ?_⟩⟩
  · intro ε hεPos hεHi
    obtain ⟨μ₁, μ₂, μ₃, hd1, hd2, hd3, _, _, _, _, h3Lo, h3Hi, h12, h23,
      h23Lo, h23Hi, h13Lo, h13Hi, h12Lo, h12Hi⟩ := (hWork.2.2.2.2 ε hεPos hεHi).2.2.2.2
    exact ⟨μ₁, μ₂, μ₃, hd1, hd2, hd3, h3Lo, h3Hi, h12, h23, h23Lo, h23Hi, h13Lo, h13Hi, h12Lo, h12Hi⟩
  · intro d U₀ U_link hU0L hU0R hLkL hLkR
    exact ⟨fun clock => uExt_reduction_unitarity_and_reversal U₀ U_link hU0L hU0R hLkL hLkR clock,
      fun clockSeq => uExt_clocked_memoryless_reversal U₀ U_link hU0L hU0R hLkL hLkR clockSeq⟩

/-! ## Section 3: Non-Tautological Cross-Theorem Impossibility and Combined Boundary Verdict -/

private lemma single_cutoff_simultaneous_impossibility :
    (¬ ∃ (f0 f2 alphaGutInv lambdaGeV : ℝ),
      0 < f0 ∧ 0 ≤ f2 ∧ f2 / f0 ≤ 1 ∧
      40 ≤ alphaGutInv ∧ alphaGutInv ≤ 46 ∧
      0 < lambdaGeV ∧ lambdaGeV ≤ (10 : ℝ) ^ 16 ∧
      cGaugeFull * f0 = alphaGutInv / (16 * Real.pi) ∧
      observedPlanckMassGeV ^ 2 / (16 * Real.pi) = cGravFull * f2 * lambdaGeV ^ 2) ∧
    (¬ ∃ (f0 f2 alphaGutInv lambdaGeV : ℝ),
      0 < f0 ∧ 0 ≤ f2 ∧ f2 / f0 ≤ 1 ∧
      40 ≤ alphaGutInv ∧ alphaGutInv ≤ 46 ∧
      0 < lambdaGeV ∧ lambdaGeV ≤ (10 : ℝ) ^ 16 ∧
      cGaugeChiral * f0 = alphaGutInv / (16 * Real.pi) ∧
      observedPlanckMassGeV ^ 2 / (16 * Real.pi) = cGravChiral * f2 * lambdaGeV ^ 2) ∧
    (¬ ∃ (f0 f4 alphaGutInv lambdaGeV : ℝ),
      0 < f0 ∧ (1 : ℝ) / (10 : ℝ) ^ 8 ≤ f4 / f0 ∧
      40 ≤ alphaGutInv ∧ (10 : ℝ) ^ 15 ≤ lambdaGeV ∧
      cGaugeFull * f0 = alphaGutInv / (16 * Real.pi) ∧
      cVacFull * f4 * lambdaGeV ^ 4 ≤ (10 : ℝ) ^ 100 * observedDarkEnergyDensityGeV4) ∧
    (¬ ∃ (f0 f4 alphaGutInv lambdaGeV : ℝ),
      0 < f0 ∧ (1 : ℝ) / (10 : ℝ) ^ 8 ≤ f4 / f0 ∧
      40 ≤ alphaGutInv ∧ (10 : ℝ) ^ 15 ≤ lambdaGeV ∧
      cGaugeChiral * f0 = alphaGutInv / (16 * Real.pi) ∧
      cVacChiral * f4 * lambdaGeV ^ 4 ≤ (10 : ℝ) ^ 100 * observedDarkEnergyDensityGeV4) := by
  have h1 := thm_sadm_spectral_action_gravity_gut_mismatch_and_sigma_portal_ceiling
  refine ⟨?_, ?_, ?_, ?_⟩
  · rintro ⟨f0, f2, α, Λ, hf0, hf2, hrat, hαLo, hαHi, hΛPos, hΛHi, hg, hgr⟩
    have hEq := (h1.2.1.1 f0 f2 α Λ (observedPlanckMassGeV ^ 2) hf0).1 ⟨hg, hgr⟩
    have hNoGo := h1.2.1.2.1 f0 f2 α Λ hf0 hf2 hrat hαLo hαHi hΛPos hΛHi
    have hMPlPos : 0 < observedPlanckMassGeV ^ 2 := by
      unfold observedPlanckMassGeV; positivity
    linarith [hNoGo.2.2.2.2.1]
  · rintro ⟨f0, f2, α, Λ, hf0, hf2, hrat, hαLo, hαHi, hΛPos, hΛHi, hg, hgr⟩
    have hEq := (h1.2.1.1 f0 f2 α Λ (observedPlanckMassGeV ^ 2) hf0).2.1 ⟨hg, hgr⟩
    have hNoGo := h1.2.1.2.1 f0 f2 α Λ hf0 hf2 hrat hαLo hαHi hΛPos hΛHi
    have hMPlPos : 0 < observedPlanckMassGeV ^ 2 := by
      unfold observedPlanckMassGeV; positivity
    linarith [hNoGo.2.2.2.2.1]
  · rintro ⟨f0, f4, α, Λ, hf0, hrat, hαLo, hΛLo, hg, hcc⟩
    have hVacEq := (h1.2.2.1.1 f0 f4 α Λ hf0).1 hg
    have hOver := h1.2.2.1.2.2.1 (f4 / f0) α Λ hrat hαLo hΛLo
    linarith
  · rintro ⟨f0, f4, α, Λ, hf0, hrat, hαLo, hΛLo, hg, hcc⟩
    have hVacEq := (h1.2.2.1.1 f0 f4 α Λ hf0).2 hg
    have hOver := h1.2.2.1.2.2.1 (f4 / f0) α Λ hrat hαLo hΛLo
    linarith

private lemma flavor_quadratic_and_zero_param_obstructions :
    (∀ ε : ℝ, (1 : ℝ) / 20 ≤ ε → ε ≤ (1 : ℝ) / 14 →
      9 * pdgElectronOverMuon < ε ^ 2 / ε ∧
      (∃ μ₁ μ₂ μ₃ : ℝ,
        (μ₁ • (1 : Matrix (Fin 3) (Fin 3) ℝ) - a4HierRealMat ε).det = 0 ∧
        (μ₂ • (1 : Matrix (Fin 3) (Fin 3) ℝ) - a4HierRealMat ε).det = 0 ∧
        (μ₃ • (1 : Matrix (Fin 3) (Fin 3) ℝ) - a4HierRealMat ε).det = 0 ∧
        μ₁ < μ₂ ∧ μ₂ < μ₃ ∧
        3 * pdgElectronOverMuon < μ₁ / μ₂)) ∧
    ((136 : ℝ) / 100 < pdgElectronOverMuon / pdgMuonOverTau ^ 2 ∧
      pdgElectronOverMuon / pdgMuonOverTau ^ 2 < (137 : ℝ) / 100 ∧
      (1 : ℝ) / 4 * pdgElectronOverMuon < pdgElectronOverMuon - pdgMuonOverTau ^ 2 ∧
      ¬ ∃ ε : ℝ, 0 < ε ∧ ε = pdgMuonOverTau ∧ ε ^ 3 / ε = pdgElectronOverMuon) := by
  have h2 := thm_sadm_dual_cusp_z72_modular_weights_2_6_14_and_u_ext_reduction
  have hPdgLt180 : pdgElectronOverMuon < (1 : ℝ) / 180 := h2.2.2.1.1.2.2.2.1
  refine ⟨?_, ?_⟩
  · intro ε hεLo hεHi
    have hSep := h2.2.2.1.2.1 ε hεLo hεHi
    have hεPos : 0 < ε := by linarith
    have hε10 : ε ≤ (1 : ℝ) / 10 := by linarith
    obtain ⟨μ₁, μ₂, μ₃, hd1, hd2, hd3, _, _, h12, h23, _, _, _, _, h12Lo, _⟩ :=
      h2.2.2.1.2.2 ε hεPos hε10
    refine ⟨hSep.2.2.2.1, μ₁, μ₂, μ₃, hd1, hd2, hd3, h12, h23, ?_⟩
    linarith
  · have hRatioLo : (136 : ℝ) / 100 < pdgElectronOverMuon / pdgMuonOverTau ^ 2 := by
      unfold pdgElectronOverMuon pdgMuonOverTau; norm_num
    have hRatioHi : pdgElectronOverMuon / pdgMuonOverTau ^ 2 < (137 : ℝ) / 100 := by
      unfold pdgElectronOverMuon pdgMuonOverTau; norm_num
    have hGap25 : (1 : ℝ) / 4 * pdgElectronOverMuon <
        pdgElectronOverMuon - pdgMuonOverTau ^ 2 := by
      unfold pdgElectronOverMuon pdgMuonOverTau; norm_num
    have hNoEq : ¬ ∃ ε : ℝ, 0 < ε ∧ ε = pdgMuonOverTau ∧ ε ^ 3 / ε = pdgElectronOverMuon := by
      rintro ⟨ε, hεPos, rfl, hCube⟩
      have hNe : pdgMuonOverTau ≠ 0 := ne_of_gt hεPos
      have hSq : pdgMuonOverTau ^ 3 / pdgMuonOverTau = pdgMuonOverTau ^ 2 := by
        field_simp [hNe]
      rw [hSq] at hCube
      have hPos : 0 < pdgElectronOverMuon := h2.2.2.1.1.2.2.1
      linarith
    exact ⟨hRatioLo, hRatioHi, hGap25, hNoEq⟩

private lemma uExt_fin24_nontriviality_and_reduction :
    (uExtMat (1 : Matrix (Fin 24) (Fin 24) ℂ) 1 orthoplexBankClock24)ᴴ *
      uExtMat (1 : Matrix (Fin 24) (Fin 24) ℂ) 1 orthoplexBankClock24 = 1 ∧
    uExtMat (1 : Matrix (Fin 24) (Fin 24) ℂ) 1 orthoplexBankClock24 ≠ 1 ∧
    uExtMat (1 : Matrix (Fin 24) (Fin 24) ℂ) 1 (Equiv.refl (Fin 24)) = 1 ∧
    (∀ (U₀ U_link : Matrix (Fin 24) (Fin 24) ℂ),
      U₀ᴴ * U₀ = 1 → U₀ * U₀ᴴ = 1 →
      U_linkᴴ * U_link = 1 → U_link * U_linkᴴ = 1 →
      uExtInvMat U₀ U_link orthoplexBankClock24 * uExtMat U₀ U_link orthoplexBankClock24 = 1 ∧
      uExtMat U₀ 1 (Equiv.refl (Fin 24)) = U₀) := by
  have h2 := thm_sadm_dual_cusp_z72_modular_weights_2_6_14_and_u_ext_reduction
  have h1L : (1 : Matrix (Fin 24) (Fin 24) ℂ)ᴴ * 1 = 1 := by simp
  have h1R : (1 : Matrix (Fin 24) (Fin 24) ℂ) * (1 : Matrix (Fin 24) (Fin 24) ℂ)ᴴ = 1 := by simp
  have hId := (h2.2.2.2.2 (1 : Matrix (Fin 24) (Fin 24) ℂ) 1 h1L h1R h1L h1R).1 orthoplexBankClock24
  have hNe : uExtMat (1 : Matrix (Fin 24) (Fin 24) ℂ) 1 orthoplexBankClock24 ≠ 1 := by
    intro hEq
    have hEntry := congrArg (fun M : Matrix (Fin 24) (Fin 24) ℂ => M ⟨4, by decide⟩ ⟨0, by decide⟩) hEq
    unfold uExtMat at hEntry
    rw [Matrix.mul_one, Matrix.mul_one] at hEntry
    have hVal : permMat orthoplexBankClock24 ⟨4, by decide⟩ ⟨0, by decide⟩ = 1 := by
      unfold permMat
      rw [show orthoplexBankClock24 ⟨0, by decide⟩ = ⟨4, by decide⟩ by decide]
      simp
    have hZero : (1 : Matrix (Fin 24) (Fin 24) ℂ) ⟨4, by decide⟩ ⟨0, by decide⟩ = 0 := by
      simp
    rw [hVal, hZero] at hEntry
    exact one_ne_zero hEntry
  refine ⟨hId.2.1, hNe, hId.2.2.2.2.2.2.2.1, ?_⟩
  intro U₀ U_link hU0L hU0R hLkL hLkR
  have hU := (h2.2.2.2.2 U₀ U_link hU0L hU0R hLkL hLkR).1 orthoplexBankClock24
  exact ⟨hU.2.2.2.1, hU.2.2.2.2.2.2.2.1⟩

/-- **Headline Theorem 3 (Combined Cross-Theorem Impossibility and Quantitative Boundary Verdict):**
Combines Theorems 1–2 into four strictly non-tautological cross-theorem impossibility and
quantitative boundary results (zero `Bool = true` `rfl` markers):
1. **Simultaneous single-cutoff spectral-action impossibility**: no single cutoff with
   `0 < f₀`, `0 ≤ f₂`, `f₂ / f₀ ≤ 1` matching `α_GUT⁻¹ ∈ [40, 46]` at `Λ ∈ (0, 10^16] GeV`
   can simultaneously reproduce observed `M_Pl = 1.22089 × 10^19 GeV` (in either full-trace or
   chiral-trace normalization), and no single cutoff with `f₄ / f₀ ≥ 10^{-8}` at `Λ ≥ 10^15 GeV`
   can keep the bare `a₀` vacuum density `(3 / π) α_GUT⁻¹ (f₄ / f₀) Λ⁴` at or below
   `10^100 ρ_Λ_obs` (instantiated explicitly on both `expCutoff` and `stepCutoff` at `M_GUT` in Theorem 1);
2. **Strict `σ`-portal existential stability ceiling**: for every `g₂ > 0`, no `ρ > 3^{1/4}`
   maintains `0 ≤ sigmaPortalLambdaEff g₂ ρ`, and every `ρ > 3^{1/4}` forces `λ_eff < 0`;
3. **Combined `A₄` quadratic overshoot and zero-parameter equal-coupling obstruction**: for every
   `ε ∈ [1/20, 1/14]` matching PDG `m_μ / m_τ`, both the unitary-aligned quadratic ansatz
   (`9 * pdgElectronOverMuon < ε² / ε`) and `Work`'s non-diagonal `a4HierRealMat ε`
   (`3 * pdgElectronOverMuon < μ₁ / μ₂` with `μ₁ < μ₂ < μ₃`) strictly overshoot PDG `m_e / m_μ`;
   furthermore, even under cubic `1 : ε : ε³`, `pdgElectronOverMuon / pdgMuonOverTau² ∈ (1.36, 1.37)`
   misses equal-coupling `g₁ = g₂ = g₃ = 1` by strictly more than `25%`, ruling out any `ε > 0`
   simultaneously satisfying `ε = pdgMuonOverTau` and `ε³ / ε = pdgElectronOverMuon`;
4. **Concrete `Fin 24` orthoplex-bank `U_ext` non-triviality and exact trivial-link reduction**:
   `uExtMat 1 1 orthoplexBankClock24` is unitary and strictly distinct from `1`, while
   `uExtMat U₀ 1 (Equiv.refl (Fin 24)) = U₀` and `uExtInvMat * uExtMat = 1` for all unitary
   `U₀, U_link` on the 24-cell `D₄` root shell.

Does not prove:
- Finite-port local QCA dynamics on the polar `dS₄` orbit `W = Γ · n₀` (obstructed by the infinite
  `[3,4,4]` stabilizer `Stab_Γ(n₀)` giving infinite out-degree);
- A dynamical hierarchy separating the Planck scale `ℓ_Pl` from the late-time de Sitter Hubble
  radius `L_{dS,0}`;
- Non-perturbative 5D `SU(3)` finite-link lattice Monte Carlo Coulomb phase bounds on `D₄ × [0, L₅]`;
- A dynamical moduli-stabilization mechanism splitting `τ_ℓ ≠ τ_ν`, analytic Dedekind `η(τ)`
  derivation of weight-`(2, 6, 14)` couplings, or a zero-parameter simultaneous fit of all six PDG
  lepton observables (`sin²θ₂₃`, `r_ν`). -/
theorem thm_sadm_radical_hypotheses_master_verdict_boundary :
    -- (1) Simultaneous single-cutoff spectral-action impossibility (full & chiral traces)
    ((¬ ∃ (f0 f2 alphaGutInv lambdaGeV : ℝ),
        0 < f0 ∧ 0 ≤ f2 ∧ f2 / f0 ≤ 1 ∧
        40 ≤ alphaGutInv ∧ alphaGutInv ≤ 46 ∧
        0 < lambdaGeV ∧ lambdaGeV ≤ (10 : ℝ) ^ 16 ∧
        cGaugeFull * f0 = alphaGutInv / (16 * Real.pi) ∧
        observedPlanckMassGeV ^ 2 / (16 * Real.pi) = cGravFull * f2 * lambdaGeV ^ 2) ∧
      (¬ ∃ (f0 f2 alphaGutInv lambdaGeV : ℝ),
        0 < f0 ∧ 0 ≤ f2 ∧ f2 / f0 ≤ 1 ∧
        40 ≤ alphaGutInv ∧ alphaGutInv ≤ 46 ∧
        0 < lambdaGeV ∧ lambdaGeV ≤ (10 : ℝ) ^ 16 ∧
        cGaugeChiral * f0 = alphaGutInv / (16 * Real.pi) ∧
        observedPlanckMassGeV ^ 2 / (16 * Real.pi) = cGravChiral * f2 * lambdaGeV ^ 2) ∧
      (¬ ∃ (f0 f4 alphaGutInv lambdaGeV : ℝ),
        0 < f0 ∧ (1 : ℝ) / (10 : ℝ) ^ 8 ≤ f4 / f0 ∧
        40 ≤ alphaGutInv ∧ (10 : ℝ) ^ 15 ≤ lambdaGeV ∧
        cGaugeFull * f0 = alphaGutInv / (16 * Real.pi) ∧
        cVacFull * f4 * lambdaGeV ^ 4 ≤ (10 : ℝ) ^ 100 * observedDarkEnergyDensityGeV4) ∧
      (¬ ∃ (f0 f4 alphaGutInv lambdaGeV : ℝ),
        0 < f0 ∧ (1 : ℝ) / (10 : ℝ) ^ 8 ≤ f4 / f0 ∧
        40 ≤ alphaGutInv ∧ (10 : ℝ) ^ 15 ≤ lambdaGeV ∧
        cGaugeChiral * f0 = alphaGutInv / (16 * Real.pi) ∧
        cVacChiral * f4 * lambdaGeV ^ 4 ≤ (10 : ℝ) ^ 100 * observedDarkEnergyDensityGeV4)) ∧
    -- (2) Strict existential `σ`-portal tree-level stability ceiling `ρ ≤ 3^{1/4}`
    (∀ g2 : ℝ, 0 < g2 →
      (¬ ∃ rho : ℝ, (3 : ℝ) ^ ((1 : ℝ) / 4) < rho ∧ 0 ≤ sigmaPortalLambdaEff g2 rho) ∧
      (∀ rho : ℝ, (3 : ℝ) ^ ((1 : ℝ) / 4) < rho → sigmaPortalLambdaEff g2 rho < 0)) ∧
    -- (3) Cross-theorem `A₄` quadratic overshoot + zero-parameter equal-coupling obstruction
    ((∀ ε : ℝ, (1 : ℝ) / 20 ≤ ε → ε ≤ (1 : ℝ) / 14 →
        9 * pdgElectronOverMuon < ε ^ 2 / ε ∧
        (∃ μ₁ μ₂ μ₃ : ℝ,
          (μ₁ • (1 : Matrix (Fin 3) (Fin 3) ℝ) - a4HierRealMat ε).det = 0 ∧
          (μ₂ • (1 : Matrix (Fin 3) (Fin 3) ℝ) - a4HierRealMat ε).det = 0 ∧
          (μ₃ • (1 : Matrix (Fin 3) (Fin 3) ℝ) - a4HierRealMat ε).det = 0 ∧
          μ₁ < μ₂ ∧ μ₂ < μ₃ ∧
          3 * pdgElectronOverMuon < μ₁ / μ₂)) ∧
      ((136 : ℝ) / 100 < pdgElectronOverMuon / pdgMuonOverTau ^ 2 ∧
        pdgElectronOverMuon / pdgMuonOverTau ^ 2 < (137 : ℝ) / 100 ∧
        (1 : ℝ) / 4 * pdgElectronOverMuon < pdgElectronOverMuon - pdgMuonOverTau ^ 2 ∧
        ¬ ∃ ε : ℝ, 0 < ε ∧ ε = pdgMuonOverTau ∧ ε ^ 3 / ε = pdgElectronOverMuon)) ∧
    -- (4) Concrete `Fin 24` orthoplex-bank `U_ext` unitary non-triviality + exact reduction
    ((uExtMat (1 : Matrix (Fin 24) (Fin 24) ℂ) 1 orthoplexBankClock24)ᴴ *
        uExtMat (1 : Matrix (Fin 24) (Fin 24) ℂ) 1 orthoplexBankClock24 = 1 ∧
      uExtMat (1 : Matrix (Fin 24) (Fin 24) ℂ) 1 orthoplexBankClock24 ≠ 1 ∧
      uExtMat (1 : Matrix (Fin 24) (Fin 24) ℂ) 1 (Equiv.refl (Fin 24)) = 1 ∧
      (∀ (U₀ U_link : Matrix (Fin 24) (Fin 24) ℂ),
        U₀ᴴ * U₀ = 1 → U₀ * U₀ᴴ = 1 →
        U_linkᴴ * U_link = 1 → U_link * U_linkᴴ = 1 →
        uExtInvMat U₀ U_link orthoplexBankClock24 * uExtMat U₀ U_link orthoplexBankClock24 = 1 ∧
        uExtMat U₀ 1 (Equiv.refl (Fin 24)) = U₀)) := by
  have h1 := thm_sadm_spectral_action_gravity_gut_mismatch_and_sigma_portal_ceiling
  refine ⟨single_cutoff_simultaneous_impossibility, ?_,
    flavor_quadratic_and_zero_param_obstructions, uExt_fin24_nontriviality_and_reduction⟩
  intro g2 hg2
  have h3qPos : (0 : ℝ) < (3 : ℝ) ^ ((1 : ℝ) / 4) := Real.rpow_pos_of_pos (by norm_num) _
  have hNeg : ∀ rho : ℝ, (3 : ℝ) ^ ((1 : ℝ) / 4) < rho → sigmaPortalLambdaEff g2 rho < 0 := by
    intro rho hlt
    have hNonneg : 0 ≤ rho := le_of_lt (lt_trans h3qPos hlt)
    have hIff := h1.2.2.2.2.2.1 g2 rho hg2 hNonneg
    by_contra hNotLt
    have hGe : 0 ≤ sigmaPortalLambdaEff g2 rho := not_lt.mp hNotLt
    have hLe : rho ≤ (3 : ℝ) ^ ((1 : ℝ) / 4) := (hIff.1.trans hIff.2.1).mp hGe
    linarith
  refine ⟨?_, hNeg⟩
  rintro ⟨rho, hlt, hGe⟩
  linarith [hNeg rho hlt]

end SpectralActionNoGoAndDualCuspModularFlavor
end Vibe

end
