module

public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.SpectralActionNoGoAndDualCuspModularFlavor
public import Vibe.WarpedSpectralActionBipartitePolarAndSeesawFlavor
public import Work.ConnesOrderOneUnrestrictedAndLorentzBoostGroup
public import Work.ModularFlavorGamma3Spin10TwoLoopCouplingsAndSelfDualD4

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Bounds
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Double-Cover `2T = SL(2, 3)` Quark CP Wall, Goldberger-Wise `{3,4,3,4}` Cusp Stabilization, `M₉₆` BPST Instanton Depth, and `SL(2, ℤ)` Modular Potential / Georgi-Jarlskog Boundaries

Scope: Three constructive, custom-axiom-free Lean 4.35.0 public headline theorems formalizing the
exact algebraic, differential, and arithmetic cores of double-cover `2T = SL(2, 3)` quark flavor
structure, Goldberger-Wise warped cusp stabilization versus pure 5D Casimir runaway, the `M₉₆`
Pati-Salam BPST instanton depth match and exponential sensitivity, `SL(2, ℤ)` modular potential
symmetries, and the `Spin(10)` Georgi-Jarlskog Clebsch-Gordan boundary.

Does not prove: Analytic `q`-series modular transformation laws or numerical 2D SUGRA minimization,
numerical quark/joint SVD fits or 2-loop RGE integration, resolution of the strict `[0.25, 4.0]`
`O(1)` quark coupling wall or `L ~ 3` vs `Q ~ 2 ⊕ 1` `Spin(10)` split, a 5D `AdS₅` bulk lift of 4D
`ℍ⁴` scaling, UV/EW/QCD vacuum energy cancellation, or selection of `D_Λ ∈ {97, 98}`.

Headline theorems:
1. `Vibe.QuarkDoubleCover2TModuliStabilizationAndGoldbergerWiseCusp.thm_qmgw_double_cover_2t_sl23_and_boundary_cp_vanishing_wall`:
   - Exact `2 × 2` unitary spinorial doublet representations `rho2S` and `rho2T r` (`r ∈ {0, 1, 2}`
     corresponding to `2, 2', 2''`) of the double cover `2T = SL(2, 3)` over `ℂ` in the `T`-diagonal
     basis: proves `rho2S ^ 2 = -1`, `rho2S ^ 4 = 1`, `rho2S ^ 2 ≠ 1` (genuine central element
     `-I₂` of `2T → A₄`), `rho2Sᴴ * rho2S = 1`, `rho2S * rho2Sᴴ = 1`, `det rho2S = 1`, and for every
     `r : Fin 3`, `(rho2T r) ^ 3 = 1`, `(rho2S * rho2T r) ^ 3 = -1`, `(rho2T r)ᴴ * rho2T r = 1`,
     `rho2T r * (rho2T r)ᴴ = 1`, with exact determinants `det (rho2T 0) = ω`,
     `det (rho2T 1) = 1` (exact unimodular `SU(2) ⊂ SL(2, ℂ)` representation `2'`), and
     `det (rho2T 2) = ω²`;
   - Universal generalized-CP Jarlskog vanishing no-go theorem for ANY finite dimension `n` and ANY
     Hermitian matrices `H_u, H_d : Matrix n n ℂ`: whenever ANY unitary `U` satisfies
     `U * H_u.map star * Uᴴ = H_u` and `U * H_d.map star * Uᴴ = H_d`, the commutator
     `C = H_u * H_d - H_d * H_u` is skew-Hermitian (`star (Tr(C³)) = -Tr(C³)`) while `U`-conjugation
     forces `star (Tr(C³)) = Tr(C³)`, forcing `jarlskogRawTrace H_u H_d = 0` identically; explicitly
     instantiated on `Fin 3` with `U = rho3TInv = diag(1, ω², ω)` for the `Re(τ) = -1/2` boundary
     (`CP' = T⁻¹ ∘ CP`, covering `τ_ℓ = ω + i / 108`) and with `U = 1` for the `Re(τ) = 0` axis;
   - Exact `ℤ[ζ₃₆] ⊂ ℤ[ζ₇₂][1/6]` cyclotomic membership of the `130°` ray unit
     `e^{i 13π/18} = ζ₇₂^{26}` and interior modulus `τ_{130°} = ω_+ + e^{i 13π/18} / 96` (proved
     strictly in the open fundamental-domain CP-violating interior: `Im > 0`, `0 < Re < 1/2`,
     `|τ|² > 1`), together with two matrix-level `2T` structural obstructions:
     (a) Spinorial `S²` parity selection rule: `((-1 : ℂ) ^ k_QD) • (rho2S ^ 2) = 1 ↔ Odd k_QD`
     and `(-1 : ℂ) ^ k_Q3 = 1 ↔ Even k_Q3`, forcing `Odd (k_QD - k_Q3)` on `Q_D ~ 2 ⊕ Q_3 ~ 1`
     (instantiated at `k_QD = -1, k_Q3 = 0`);
     (b) Split-modulus `S`-phase non-cancellation: for `diagAutomorphy3 (-1) 0 u = diag(u⁻¹, u⁻¹, 1)`
     and any unit-norm `u₁ ≠ u₂`, `(diagAutomorphy3 (-1) 0 u₁)ᴴ * diagAutomorphy3 (-1) 0 u₂` is
     not a scalar multiple of `1`, and the unitary block generator `block3S = rho2S ⊕ 1` satisfies
     `block3S ^ 2 = diag(-1, -1, 1)` and is not a scalar multiple of `1`, obstructing left-handed
     `S` cancellation in `V_CKM = U_{u,L}† U_{d,L}`.

2. `Vibe.QuarkDoubleCover2TModuliStabilizationAndGoldbergerWiseCusp.thm_qmgw_goldberger_wise_cusp_stabilization_and_bpst_instanton_depth`:
   - Exact Goldberger-Wise stabilization stationary point, strict global minimum, and strictly
     positive curvature for both the unwarped leading quadratic toy potential
     `gwEffectivePotential eps vUV vIR x = eps * (vIR - vUV * exp(-eps * x)) ^ 2` and the warped
     single-field potential `gwWarpedPotential eps vUV vIR x = exp(-4 * x) * (vIR - vUV * exp(-eps * x)) ^ 2`
     at `x_* = (1 / eps) * log (vUV / vIR)`, plus exact analytical elimination of `χ` and exact
     warped quadratic stationary root `r_*(eps, γ) > 1` (`deriv = 0`, `deriv² > 0`) for the
     finite-`γ_IR` two-field Goldberger-Wise warped potential `gwTwoFieldWarpedPotential`;
   - Exact natural `O(1)` integer cusp-depth bracketing:
     - In the exact finite-`γ_IR` (`γ_IR = 4`) two-field warped GW model matching the laboratory:
       `4.5 < gwTwoFieldCuspDepth (3/4) 3 4 < 5.5` and `4.5 < gwTwoFieldCuspDepth (5/7) 3 4 < 5.5`
       (GUT brane `ΔD = 5`), and `15.5 < gwTwoFieldCuspDepth (1/5) (5/2) 4 < 16.5` (Pati-Salam IR
       brane `ΔD = 16`), with IR brane scale `(M_{Pl,full} / √(4 α_GUT⁻¹)) / 18^{16/3} ∈ (10¹¹, 3 × 10¹¹) GeV`
       using the full Planck mass `M_{Pl,full} = G_N^{-1/2} = 1.22089 × 10¹⁹ GeV`;
     - In the leading GW formula `gwCuspDepth mSqLSq vRatio = (3 / log 18) * (log vRatio / eps)`:
       strict positivity for all `mSqLSq > 0`, `vRatio > 1`, with `4.5 < gwCuspDepth 1 3 < 5.5`,
       `4.5 < gwCuspDepth (3/4) (5/2) < 5.5`, and `15.5 < gwCuspDepth (6/25) (5/2) < 16.5`;
   - Exact pure 5D Casimir runaway no-go theorem for ANY nonzero Casimir coefficient `c4 ≠ 0` on
     both `casimirWarpPotential c0 c4 k y = c0 - c4 exp(-4 k y)` (`y : ℝ`) and
     `casimirFullPotential c4 k y = -c4 exp(-4 k y) / (1 - exp(-k y))⁴` (`y > 0`): `c4 > 0` gives
     strict monotonicity (attractive collapse), `c4 < 0` gives strict antitonicity (repulsive
     decompactification), and zero interior extrema exist in either sign;
   - Exact `M₉₆` Pati-Salam BPST instanton horizon-depth bracket relative to the **full** Planck
     mass `observedPlanckMassGeV = M_{Pl,full} = G_N^{-1/2}` (`98 < D_inst(45.13) < 98.2`,
     `18⁹⁸ < exp(2π · 45.13) < 18⁹⁹`, `(ρ_Λ / M_{Pl,full}⁴) / exp(-2π · 45.13) ∈ (1/2, 2)`),
     explicit reduced-Planck-mass shift `M_{Pl,red} = M_{Pl,full} / √(8π)` multiplying the ratio by
     `(8π)² ∈ (600, 640)` (`≈ 632×`, pushing `(ρ_Λ / M_{Pl,red}⁴) / exp(-2π · 45.13) > 900`),
     contrast against SUSY `SU(5)` (`α_GUT⁻¹ = 24.3`, `52 < D_inst < 53.5`, overshooting
     `ρ_Λ / M_{Pl,full}⁴` by `> 10⁵⁵`), and exact exponential sensitivity identity
     `exp(-S(α - 1)) / exp(-S(α)) = exp(2π) ∈ (500, 540)` per unit shift in `α_GUT⁻¹`.

3. `Vibe.QuarkDoubleCover2TModuliStabilizationAndGoldbergerWiseCusp.thm_qmgw_sl2z_modular_potential_invariance_and_georgi_jarlskog_boundary`:
   - Exact `SL(2, ℤ)` Möbius actions `mobiusAction a b c d z = (a z + b) / (c z + d)`,
     `mobiusS τ = -1 / τ`, `mobiusT τ = τ + 1`, CP reflections `cpReflect0 τ = -star τ`,
     `cpReflectHalf τ = 1 - star τ`, `cpReflectNegHalf τ = -1 - star τ`, and open fundamental domain
     `InOpenFundDom z`: proves classical open-fundamental-domain injectivity
     (`InOpenFundDom z₁ → InOpenFundDom z₂ → a d - b c = 1 → mobiusAction a b c d z₁ = z₂ → z₁ = z₂`),
     exact elliptic fixed points (`mobiusS I = I`, `mobiusS (mobiusT ω) = ω`,
     `mobiusT (mobiusS ω_+) = ω_+`), exact boundary fixed-locus characterizations, exact `S`-, `T`-,
     and `CP`-invariance of any algebraic modular potential
     `F(Im(τ)|η(τ)|⁴, Re(j(τ)), |j(τ)|², I_nh(τ))` (including an optional `SL(2, ℤ)`- and
     `CP`-invariant non-holomorphic `Ê₂`/Kähler-derivative slot `I_nh`), and for every CP-violating
     open-fundamental-domain interior point `InOpenFundDom τ ∧ τ.re ≠ 0` (instantiated on `τ_{130°}`),
     proves that `cpReflect0 τ` lies in `InOpenFundDom`, has identical potential value, and BOTH
     `cpReflect0 τ` and `cpReflectHalf τ` lie in strictly distinct `SL(2, ℤ)` orbits from `τ`;
   - Exact Georgi-Jarlskog Clebsch-Gordan determinant obstruction (`det Y_e / det Y_d = 1` identically
     on minimal GJ textures and `|(-3) · (1/3) · 1| = 1`, missing pure-SM `M_GUT` `2.87 > 5/2` by
     more than `2.5×`) versus full `Spin(10)` `10_H ⊕ 126_H` linear span (`det !![1, 1; 1, -3] = -4 ≠ 0`,
     exact inverse and unique solution `(c_10, c_126)` for arbitrary `(y_d, y_e)`);
   - Non-tautological cross-module boundary certificate synthesizing the proved walls and contrasts
     across Theorems 1–3.

Detailed scope exclusions:
- Analytic transformation laws of Dedekind `η(τ)`, Klein `j(τ)`, and non-holomorphic `Ê₂(τ, τ̄)`
  from their `q`-series definitions, formal `q^{1/3}`-series modular forms of weights `1..11`, or
  numerical 2D minimization / nilpotent Goldstino uplift of the supergravity scalar potential
  `V_eff(τ)` (`τ_dS(2, 0)`, `τ_dS(3, 0)`, `τ_arc(1, 24)`);
- Numerical 8-observable quark and 14-observable joint SVD fits (`2.20%` / `2.52%` RMS, `χ²/DoF`),
  or `3 × 3` Yukawa RGE integration from `M_Z` to `M_GUT`;
- Resolution of the strict `[0.25, 4.0]` `O(1)` quark coupling spread wall (`16.5×–52×` induced by
  `|Y^{(4)}_{1'} / Y^{(4)}_1| = 28.44×`) or unification of the `L ~ 3` (`A₄`) and `Q ~ 2 ⊕ 1` (`2T`)
  representation split inside a single `Spin(10)` `16_L` multiplet;
- Intermediate Pati-Salam RGE running between `M_PS` and `M_GUT`: `smMgutDetRatioAnchor = 2.87` is
  a pure-SM RGE anchor neglecting intermediate Pati-Salam threshold and running corrections;
- Derivation of the 5D `AdS₅` bulk lift of 4D `ℍ⁴` horosphere scaling `18^{D/3}` (taken as an input
  ansatz), or full coupled two-field `(D, χ)` Goldberger-Wise + Casimir numerical solution with
  finite `e^{-2νx}` and 2-loop RGE Higgs vacuum stability integration at `ΔD = 16`
  (`m_rad = 1.11 × 10¹⁰ GeV`, `λ_eff = +0.0140`, `m_H = 125.20 GeV`);
- Choice of UV prefactor or instanton determinant for the BPST dark-energy comparison: the
  `(1/2, 2)` match uses the full Planck mass `M_{Pl,full} = G_N^{-1/2}` (`2.51 × 10⁻⁴⁷ GeV⁴`,
  differing by `~2%` from `2.56 × 10⁻⁴⁷ GeV⁴` in the companion TS lab; both keep the full-`M_Pl`
  ratio inside `(1/2, 2)`), whereas reduced `M_{Pl,red} = M_{Pl,full} / √(8π)` shifts the ratio by
  `(8π)² ≈ 632×`, replacing `M_{Pl,full}⁴` by `Λ_UV⁴` suppresses by `(4 α_GUT⁻¹)² ≈ 3.3 × 10⁴×`
  (and `M_GUT⁴` by `~10¹³×`), and neither the 1-loop instanton fluctuation determinant / zero-mode
  prefactor nor gaugino-condensate `e^{-2 S / b₀}` scaling versus `e^{-S}` is derived here;
- Any dynamical mechanism cancelling perturbative UV, electroweak, and QCD vacuum energy contributions
  prior to an instanton scale `e^{-2π α_GUT⁻¹} M_{Pl,full}⁴`, or unique selection of `D_Λ ∈ {97, 98}`
  from the `M₆₄₀` Bousso-Polchinski flux landscape.
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace QuarkDoubleCover2TModuliStabilizationAndGoldbergerWiseCusp

open scoped BigOperators Matrix ComplexConjugate
open Vibe.SpectralActionNoGoAndDualCuspModularFlavor
  (observedPlanckMassGeV observedDarkEnergyDensityGeV4)
open Vibe.WarpedSpectralActionBipartitePolarAndSeesawFlavor
  (tauLeptonWin)
open Work.ConnesOrderOneUnrestrictedAndLorentzBoostGroup
  (zeta72 ringZ72Inv6)
open Work.ModularFlavorGamma3Spin10TwoLoopCouplingsAndSelfDualD4
  (omega3 rho3T)

/-! ## Section 1: Exact `2T = SL(2, 3)` Doublets, Universal Generalized-CP Jarlskog Wall, and `ℤ[ζ₃₆]` `130°` Ray -/

/-- Exact `2 × 2` unitary `S`-generator `ρ₂(S) = (i / √3) !![1, √2; √2, -1]` of the double cover
    `2T = SL(2, 3)` in the `T`-diagonal basis. -/
def rho2S : Matrix (Fin 2) (Fin 2) ℂ :=
  (Complex.I / (Real.sqrt 3 : ℂ)) •
    !![(1 : ℂ), (Real.sqrt 2 : ℂ);
       (Real.sqrt 2 : ℂ), -(1 : ℂ)]

/-- Exact `2 × 2` unitary `T`-generators `ρ₂(T)` for the three spinorial doublet representations
    `2` (`rep = 0`), `2'` (`rep = 1`, exact unimodular `SU(2)` doublet), and `2''` (`rep = 2`)
    of `2T = SL(2, 3)` in the `T`-diagonal basis. -/
def rho2T (rep : Fin 3) : Matrix (Fin 2) (Fin 2) ℂ :=
  match rep with
  | 0 => !![omega3, 0; 0, 1]
  | 1 => !![omega3 ^ 2, 0; 0, omega3]
  | 2 => !![1, 0; 0, omega3 ^ 2]

/-- Exact inverse `T`-generator `ρ₃(T)⁻¹ = ρ₃(T)ᴴ = diag(1, ω², ω)` for the `A₄` triplet
    generalized-CP symmetry `CP' = T⁻¹ ∘ CP` along the `Re(τ) = -1/2` boundary. -/
def rho3TInv : Matrix (Fin 3) (Fin 3) ℂ :=
  rho3Tᴴ

/-- Raw Jarlskog commutator cubic trace `Tr([H_u, H_d]³)` whose imaginary part governs Jarlskog
    rephasing-invariant CP violation `J_CP` for Hermitian mass-squared matrices `H_u, H_d`. -/
def jarlskogRawTrace {n : Type*} [Fintype n] [DecidableEq n]
    (Hu Hd : Matrix n n ℂ) : ℂ :=
  ((Hu * Hd - Hd * Hu) ^ 3).trace

/-- Primitive `36`-th root of unity `ζ₃₆ = ζ₇₂² = e^{2πi / 36}` generating the subring `ℤ[ζ₃₆]`. -/
def zeta36 : ℂ :=
  zeta72 ^ 2

/-- Subring `ℤ[ζ₃₆] ⊂ ℂ` generated by `ζ₃₆ = ζ₇₂²`. -/
def ringZ36 : Subring ℂ :=
  Subring.closure ({zeta36} : Set ℂ)

/-- Right-half fundamental-domain elliptic cusp `ω_+ = ω + 1 = 1/2 + i √3 / 2 = ζ₇₂¹²`. -/
def omegaPlus : ℂ :=
  ((1 : ℝ) / 2 : ℂ) + ((Real.sqrt 3 / 2 : ℝ) : ℂ) * Complex.I

/-- Unit complex direction `e^{i 13π / 18} = ζ₇₂^{26} = ζ₃₆^{13}` of the native `130°` ray. -/
def ray130Unit : ℂ :=
  Complex.exp (13 * (Real.pi : ℂ) * Complex.I / 18)

/-- Native `ℤ[ζ₃₆] ⊂ ℤ[ζ₇₂][1/6]` CP-violating interior modulus `ω_+ + e^{i 13π / 18} / 96`. -/
def tauZ36Ray130 : ℂ :=
  omegaPlus + ray130Unit / 96

/-- Left-handed `3 × 3` diagonal automorphy phase matrix `diag(u^{k_QD}, u^{k_QD}, u^{k_Q3})`
    for the `2T` quark assignment `Q_D ~ 2 ⊕ Q_3 ~ 1` under a modular weight factor `u ∈ ℂ`. -/
def diagAutomorphy3 (kQD kQ3 : ℤ) (u : ℂ) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.diagonal ![u ^ kQD, u ^ kQD, u ^ kQ3]

/-- Left-handed `3 × 3` unitary block `S`-generator `rho2S ⊕ 1` acting on `Q_D ~ 2 ⊕ Q_3 ~ 1`. -/
def block3S : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun i j =>
    match i, j with
    | 0, 0 => rho2S 0 0
    | 0, 1 => rho2S 0 1
    | 1, 0 => rho2S 1 0
    | 1, 1 => rho2S 1 1
    | 2, 2 => 1
    | _, _ => 0

private lemma sqrt2_C_sq : (Real.sqrt 2 : ℂ) ^ 2 = 2 := by
  rw [sq, ← Complex.ofReal_mul, Real.mul_self_sqrt (by norm_num : (0 : ℝ) ≤ 2)]
  norm_num

private lemma sqrt3_C_sq : (Real.sqrt 3 : ℂ) ^ 2 = 3 := by
  rw [sq, ← Complex.ofReal_mul, Real.mul_self_sqrt (by norm_num : (0 : ℝ) ≤ 3)]
  norm_num

private lemma sqrt3_C_ne_zero : (Real.sqrt 3 : ℂ) ≠ 0 := by
  exact Complex.ofReal_ne_zero.mpr (ne_of_gt (Real.sqrt_pos.mpr (by norm_num)))

private lemma omega3_algebraic_props :
    omega3 = ((-(1 : ℝ) / 2 : ℝ) : ℂ) + ((Real.sqrt 3 / 2 : ℝ) : ℂ) * Complex.I ∧
    omega3.re = -(1 : ℝ) / 2 ∧
    omega3.im = Real.sqrt 3 / 2 ∧
    omega3 ^ 3 = 1 ∧
    omega3 ^ 2 + omega3 + 1 = 0 ∧
    star omega3 = omega3 ^ 2 ∧
    star (omega3 ^ 2) = omega3 ∧
    omega3 ^ 2 = ((-(1 : ℝ) / 2 : ℝ) : ℂ) - ((Real.sqrt 3 / 2 : ℝ) : ℂ) * Complex.I := by
  have hcos : Real.cos (2 * Real.pi / 3) = -(1 : ℝ) / 2 := by
    rw [show 2 * Real.pi / 3 = Real.pi - Real.pi / 3 by ring,
      Real.cos_pi_sub, Real.cos_pi_div_three]
    ring
  have hsin : Real.sin (2 * Real.pi / 3) = Real.sqrt 3 / 2 := by
    rw [show 2 * Real.pi / 3 = Real.pi - Real.pi / 3 by ring,
      Real.sin_pi_sub, Real.sin_pi_div_three]
  have hEq : omega3 = ((-(1 : ℝ) / 2 : ℝ) : ℂ) + ((Real.sqrt 3 / 2 : ℝ) : ℂ) * Complex.I := by
    unfold omega3
    have harg : 2 * (Real.pi : ℂ) * Complex.I / 3 =
        ((2 * Real.pi / 3 : ℝ) : ℂ) * Complex.I := by push_cast; ring
    rw [harg, Complex.exp_mul_I, ← Complex.ofReal_cos (2 * Real.pi / 3),
      ← Complex.ofReal_sin (2 * Real.pi / 3), hcos, hsin]
  have hRe : omega3.re = -(1 : ℝ) / 2 := by rw [hEq]; simp
  have hIm : omega3.im = Real.sqrt 3 / 2 := by rw [hEq]; simp
  have hSqEq : omega3 ^ 2 = ((-(1 : ℝ) / 2 : ℝ) : ℂ) - ((Real.sqrt 3 / 2 : ℝ) : ℂ) * Complex.I := by
    rw [hEq]
    have hs3 : (Real.sqrt 3 : ℂ) ^ 2 = 3 := sqrt3_C_sq
    have hI2 : Complex.I ^ 2 = -1 := Complex.I_sq
    push_cast
    linear_combination (1 / 4 : ℂ) * (Real.sqrt 3 : ℂ) ^ 2 * hI2 - (1 / 4 : ℂ) * hs3
  have hCube : omega3 ^ 3 = 1 := by
    unfold omega3
    rw [← Complex.exp_nat_mul]
    have harg : ((3 : ℕ) : ℂ) * (2 * Real.pi * Complex.I / 3) = 2 * Real.pi * Complex.I := by
      push_cast; ring
    rw [harg, Complex.exp_two_pi_mul_I]
  have hSum : omega3 ^ 2 + omega3 + 1 = 0 := by
    rw [hSqEq, hEq]
    push_cast
    ring
  have hStar : star omega3 = omega3 ^ 2 := by
    rw [hSqEq, hEq]
    simp only [star_add, star_mul', Complex.star_def, Complex.conj_ofReal, Complex.conj_I]
    ring
  have hStarSq : star (omega3 ^ 2) = omega3 := by
    rw [← hStar, star_star]
  exact ⟨hEq, hRe, hIm, hCube, hSum, hStar, hStarSq, hSqEq⟩

private theorem double_cover_2t_representation_proof :
    rho2S ^ 2 = -1 ∧
    rho2S ^ 4 = 1 ∧
    rho2S ^ 2 ≠ 1 ∧
    rho2Sᴴ * rho2S = 1 ∧
    rho2S * rho2Sᴴ = 1 ∧
    rho2S.det = 1 ∧
    (∀ r : Fin 3,
      (rho2T r) ^ 3 = 1 ∧
      (rho2S * rho2T r) ^ 3 = -1 ∧
      (rho2T r)ᴴ * rho2T r = 1 ∧
      rho2T r * (rho2T r)ᴴ = 1 ∧
      rho2S ^ 2 * rho2T r = rho2T r * rho2S ^ 2) ∧
    (rho2T 0).det = omega3 ∧
    (rho2T 1).det = 1 ∧
    (rho2T 2).det = omega3 ^ 2 := by
  have hω := omega3_algebraic_props
  have hs2 : (Real.sqrt 2 : ℂ) ^ 2 = 2 := sqrt2_C_sq
  have hs3 : (Real.sqrt 3 : ℂ) ^ 2 = 3 := sqrt3_C_sq
  have hs3Ne : (Real.sqrt 3 : ℂ) ≠ 0 := sqrt3_C_ne_zero
  have hI2 : Complex.I ^ 2 = -1 := Complex.I_sq
  have hcSq : (Complex.I / (Real.sqrt 3 : ℂ)) ^ 2 = -(1 : ℂ) / 3 := by
    rw [div_pow, hI2, hs3]
  have hS2 : rho2S ^ 2 = -1 := by
    rw [sq]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [rho2S, Matrix.mul_apply, Fin.sum_univ_two]
    · have h1 : (Complex.I / (Real.sqrt 3 : ℂ)) * (Complex.I / (Real.sqrt 3 : ℂ)) +
          (Complex.I / (Real.sqrt 3 : ℂ)) * (Real.sqrt 2 : ℂ) *
            ((Complex.I / (Real.sqrt 3 : ℂ)) * (Real.sqrt 2 : ℂ)) =
          (Complex.I / (Real.sqrt 3 : ℂ)) ^ 2 * (1 + (Real.sqrt 2 : ℂ) ^ 2) := by ring
      rw [h1, hcSq, hs2]
      norm_num
    · ring
    · ring
    · have h1 : (Complex.I / (Real.sqrt 3 : ℂ)) * (Real.sqrt 2 : ℂ) *
            ((Complex.I / (Real.sqrt 3 : ℂ)) * (Real.sqrt 2 : ℂ)) +
          (Complex.I / (Real.sqrt 3 : ℂ)) * (Complex.I / (Real.sqrt 3 : ℂ)) =
          (Complex.I / (Real.sqrt 3 : ℂ)) ^ 2 * ((Real.sqrt 2 : ℂ) ^ 2 + 1) := by ring
      rw [h1, hcSq, hs2]
      norm_num
  have hS4 : rho2S ^ 4 = 1 := by
    calc
      rho2S ^ 4 = (rho2S ^ 2) ^ 2 := by rw [← pow_mul]
      _ = (-1 : Matrix (Fin 2) (Fin 2) ℂ) ^ 2 := by rw [hS2]
      _ = 1 := by simp
  have hS2Ne1 : rho2S ^ 2 ≠ 1 := by
    rw [hS2]
    intro hEq
    have h00 := congrArg (fun M : Matrix (Fin 2) (Fin 2) ℂ => M 0 0) hEq
    norm_num at h00
  have hSdag : rho2Sᴴ = -rho2S := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [rho2S, Matrix.conjTranspose_apply] <;> ring
  have hSUl : rho2Sᴴ * rho2S = 1 := by
    rw [hSdag, Matrix.neg_mul, ← sq, hS2, neg_neg]
  have hSUr : rho2S * rho2Sᴴ = 1 := by
    rw [hSdag, Matrix.mul_neg, ← sq, hS2, neg_neg]
  have hSdet : rho2S.det = 1 := by
    rw [Matrix.det_fin_two]
    simp [rho2S]
    have h1 : -((Complex.I / (Real.sqrt 3 : ℂ)) * (Complex.I / (Real.sqrt 3 : ℂ))) -
        (Complex.I / (Real.sqrt 3 : ℂ)) * (Real.sqrt 2 : ℂ) *
          ((Complex.I / (Real.sqrt 3 : ℂ)) * (Real.sqrt 2 : ℂ)) =
        -((Complex.I / (Real.sqrt 3 : ℂ)) ^ 2) * (1 + (Real.sqrt 2 : ℂ) ^ 2) := by ring
    rw [h1, hcSq, hs2]
    norm_num
  have hT0Cube : (rho2T 0) ^ 3 = 1 := by
    rw [pow_succ, sq]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [rho2T, Matrix.mul_apply, Fin.sum_univ_two]
    linear_combination hω.2.2.2.1
  have hConjω : (starRingEnd ℂ) omega3 = omega3 ^ 2 := by
    simpa [Complex.star_def] using hω.2.2.2.2.2.1
  have hT0Unit : (rho2T 0)ᴴ * rho2T 0 = 1 ∧ rho2T 0 * (rho2T 0)ᴴ = 1 := by
    constructor <;>
    · ext i j
      fin_cases i <;> fin_cases j <;>
        simp [rho2T, Matrix.mul_apply, Fin.sum_univ_two, hConjω]
      linear_combination hω.2.2.2.1
  -- Cayley-Hamilton quadratic identity for M₀ = rho2S * rho2T 0:
  -- Tr(M₀) = (i/√3)(ω - 1) = ω², det(M₀) = ω, hence M₀² = ω² M₀ - ω I and M₀³ = -I.
  have hTraceM0 : (Complex.I / (Real.sqrt 3 : ℂ)) * (omega3 - 1) = omega3 ^ 2 := by
    rw [hω.2.2.2.2.2.2.2, hω.1]
    field_simp [hs3Ne]
    push_cast
    linear_combination (1 / 2 : ℂ) * Complex.I * hs3 + (1 / 2 : ℂ) * (Real.sqrt 3 : ℂ) * hI2
  have hM0Sq : (rho2S * rho2T 0) ^ 2 =
      (omega3 ^ 2) • (rho2S * rho2T 0) - omega3 • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
    rw [sq]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [rho2S, rho2T, Matrix.mul_apply, Fin.sum_univ_two]
    · have hL :
          (Complex.I / (Real.sqrt 3 : ℂ)) * omega3 * ((Complex.I / (Real.sqrt 3 : ℂ)) * omega3) +
          (Complex.I / (Real.sqrt 3 : ℂ)) * (Real.sqrt 2 : ℂ) *
            ((Complex.I / (Real.sqrt 3 : ℂ)) * (Real.sqrt 2 : ℂ) * omega3) =
          (Complex.I / (Real.sqrt 3 : ℂ)) ^ 2 * (omega3 ^ 2 + (Real.sqrt 2 : ℂ) ^ 2 * omega3) := by
        ring
      rw [hL, hcSq, hs2]
      have hR : omega3 ^ 2 * ((Complex.I / (Real.sqrt 3 : ℂ)) * omega3) - omega3 =
          ((Complex.I / (Real.sqrt 3 : ℂ)) * (omega3 - 1)) *
            ((Complex.I / (Real.sqrt 3 : ℂ)) * omega3) - omega3 := by
        rw [hTraceM0]
      rw [hR]
      have hR2 : ((Complex.I / (Real.sqrt 3 : ℂ)) * (omega3 - 1)) *
            ((Complex.I / (Real.sqrt 3 : ℂ)) * omega3) - omega3 =
          (Complex.I / (Real.sqrt 3 : ℂ)) ^ 2 * (omega3 ^ 2 - omega3) - omega3 := by ring
      rw [hR2, hcSq]
      ring
    · linear_combination ((Complex.I / (Real.sqrt 3 : ℂ)) * (Real.sqrt 2 : ℂ)) * hTraceM0
    · linear_combination ((Complex.I / (Real.sqrt 3 : ℂ)) * (Real.sqrt 2 : ℂ) * omega3) * hTraceM0
    · have hL :
          (Complex.I / (Real.sqrt 3 : ℂ)) * (Real.sqrt 2 : ℂ) * omega3 *
            ((Complex.I / (Real.sqrt 3 : ℂ)) * (Real.sqrt 2 : ℂ)) +
          (Complex.I / (Real.sqrt 3 : ℂ)) * (Complex.I / (Real.sqrt 3 : ℂ)) =
          (Complex.I / (Real.sqrt 3 : ℂ)) ^ 2 * ((Real.sqrt 2 : ℂ) ^ 2 * omega3 + 1) := by ring
      rw [hL, hcSq, hs2]
      have hR : -(omega3 ^ 2 * (Complex.I / (Real.sqrt 3 : ℂ))) - omega3 =
          -(((Complex.I / (Real.sqrt 3 : ℂ)) * (omega3 - 1)) * (Complex.I / (Real.sqrt 3 : ℂ))) - omega3 := by
        rw [hTraceM0]
      rw [hR]
      have hR2 : -(((Complex.I / (Real.sqrt 3 : ℂ)) * (omega3 - 1)) * (Complex.I / (Real.sqrt 3 : ℂ))) - omega3 =
          -((Complex.I / (Real.sqrt 3 : ℂ)) ^ 2) * (omega3 - 1) - omega3 := by ring
      rw [hR2, hcSq]
      ring
  have hM0Cube : (rho2S * rho2T 0) ^ 3 = -1 := by
    set M := rho2S * rho2T 0
    have h4 : omega3 ^ 4 - omega3 = 0 := by
      linear_combination omega3 * hω.2.2.2.1
    calc
      M ^ 3 = M * M ^ 2 := by rw [pow_succ']
      _ = M * ((omega3 ^ 2) • M - omega3 • (1 : Matrix (Fin 2) (Fin 2) ℂ)) := by rw [hM0Sq]
      _ = (omega3 ^ 2) • M ^ 2 - omega3 • M := by
            rw [Matrix.mul_sub, Matrix.mul_smul, Matrix.mul_smul, Matrix.mul_one, ← sq]
      _ = (omega3 ^ 2) • ((omega3 ^ 2) • M - omega3 • (1 : Matrix (Fin 2) (Fin 2) ℂ)) - omega3 • M := by
            rw [hM0Sq]
      _ = (omega3 ^ 4 - omega3) • M - (omega3 ^ 3) • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
            rw [smul_sub, smul_smul, smul_smul, sub_smul]
            have hpow4 : omega3 ^ 2 * omega3 ^ 2 = omega3 ^ 4 := by ring
            have hpow3 : omega3 ^ 2 * omega3 = omega3 ^ 3 := by ring
            rw [hpow4, hpow3]
            abel
      _ = -1 := by
            rw [h4, hω.2.2.2.1, zero_smul, one_smul, zero_sub]
  have hT1Scale : rho2T 1 = omega3 • rho2T 0 := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [rho2T, sq]
  have hT2Scale : rho2T 2 = (omega3 ^ 2) • rho2T 0 := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [rho2T]
    linear_combination -hω.2.2.2.1
  have hAllR : ∀ r : Fin 3,
      (rho2T r) ^ 3 = 1 ∧
      (rho2S * rho2T r) ^ 3 = -1 ∧
      (rho2T r)ᴴ * rho2T r = 1 ∧
      rho2T r * (rho2T r)ᴴ = 1 ∧
      rho2S ^ 2 * rho2T r = rho2T r * rho2S ^ 2 := by
    intro r
    have hComm : rho2S ^ 2 * rho2T r = rho2T r * rho2S ^ 2 := by
      rw [hS2, Matrix.neg_mul, Matrix.mul_neg, Matrix.one_mul, Matrix.mul_one]
    match r with
    | 0 => exact ⟨hT0Cube, hM0Cube, hT0Unit.1, hT0Unit.2, hComm⟩
    | 1 =>
      refine ⟨?_, ?_, ?_, ?_, hComm⟩
      · rw [hT1Scale, smul_pow, hω.2.2.2.1, one_smul, hT0Cube]
      · rw [hT1Scale, Matrix.mul_smul, smul_pow, hω.2.2.2.1, one_smul, hM0Cube]
      · rw [hT1Scale, Matrix.conjTranspose_smul, Matrix.smul_mul, Matrix.mul_smul,
          smul_smul, hω.2.2.2.2.2.1, show omega3 ^ 2 * omega3 = omega3 ^ 3 by ring,
          hω.2.2.2.1, one_smul, hT0Unit.1]
      · rw [hT1Scale, Matrix.conjTranspose_smul, Matrix.smul_mul, Matrix.mul_smul,
          smul_smul, hω.2.2.2.2.2.1, show omega3 * omega3 ^ 2 = omega3 ^ 3 by ring,
          hω.2.2.2.1, one_smul, hT0Unit.2]
    | 2 =>
      refine ⟨?_, ?_, ?_, ?_, hComm⟩
      · rw [hT2Scale, smul_pow, show (omega3 ^ 2) ^ 3 = (omega3 ^ 3) ^ 2 by ring,
          hω.2.2.2.1, one_pow, one_smul, hT0Cube]
      · rw [hT2Scale, Matrix.mul_smul, smul_pow,
          show (omega3 ^ 2) ^ 3 = (omega3 ^ 3) ^ 2 by ring,
          hω.2.2.2.1, one_pow, one_smul, hM0Cube]
      · rw [hT2Scale, Matrix.conjTranspose_smul, Matrix.smul_mul, Matrix.mul_smul,
          smul_smul, hω.2.2.2.2.2.2.1, show omega3 * omega3 ^ 2 = omega3 ^ 3 by ring,
          hω.2.2.2.1, one_smul, hT0Unit.1]
      · rw [hT2Scale, Matrix.conjTranspose_smul, Matrix.smul_mul, Matrix.mul_smul,
          smul_smul, hω.2.2.2.2.2.2.1, show omega3 ^ 2 * omega3 = omega3 ^ 3 by ring,
          hω.2.2.2.1, one_smul, hT0Unit.2]
  have hDet0 : (rho2T 0).det = omega3 := by
    rw [Matrix.det_fin_two]; simp [rho2T]
  have hDet1 : (rho2T 1).det = 1 := by
    rw [Matrix.det_fin_two]; simp [rho2T]; linear_combination hω.2.2.2.1
  have hDet2 : (rho2T 2).det = omega3 ^ 2 := by
    rw [Matrix.det_fin_two]; simp [rho2T]
  exact ⟨hS2, hS4, hS2Ne1, hSUl, hSUr, hSdet, hAllR, hDet0, hDet1, hDet2⟩

private lemma matMapStar_sub {n : Type*} (A B : Matrix n n ℂ) :
    (A - B).map star = A.map star - B.map star := by
  ext i j
  simp [Matrix.map_apply]

private lemma matMapStar_mul {n : Type*} [Fintype n] (A B : Matrix n n ℂ) :
    (A * B).map star = A.map star * B.map star := by
  ext i j
  simp only [Matrix.map_apply, Matrix.mul_apply, star_sum, star_mul']

private lemma trace_conjTranspose_eq_star {n : Type*} [Fintype n] (M : Matrix n n ℂ) :
    Mᴴ.trace = star M.trace := by
  simp [Matrix.trace, Matrix.diag, Matrix.conjTranspose_apply, star_sum]

private lemma trace_mapStar_eq_star {n : Type*} [Fintype n] (M : Matrix n n ℂ) :
    (M.map star).trace = star M.trace := by
  simp [Matrix.trace, Matrix.diag, Matrix.map_apply, star_sum]

private theorem universal_generalized_cp_jarlskog_vanishing
    {n : Type*} [Fintype n] [DecidableEq n]
    (Hu Hd U : Matrix n n ℂ)
    (hHu : Huᴴ = Hu) (hHd : Hdᴴ = Hd)
    (hUL : Uᴴ * U = 1) (_hUR : U * Uᴴ = 1)
    (hCPu : U * Hu.map star * Uᴴ = Hu)
    (hCPd : U * Hd.map star * Uᴴ = Hd) :
    let C := Hu * Hd - Hd * Hu
    Cᴴ = -C ∧
    (C ^ 3)ᴴ = -(C ^ 3) ∧
    star (jarlskogRawTrace Hu Hd) = -jarlskogRawTrace Hu Hd ∧
    U * (C ^ 3).map star * Uᴴ = C ^ 3 ∧
    star (jarlskogRawTrace Hu Hd) = jarlskogRawTrace Hu Hd ∧
    jarlskogRawTrace Hu Hd = 0 ∧
    (jarlskogRawTrace Hu Hd).im = 0 := by
  set C : Matrix n n ℂ := Hu * Hd - Hd * Hu
  have hCH : Cᴴ = -C := by
    dsimp only [C]
    rw [Matrix.conjTranspose_sub, Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, hHu, hHd]
    abel
  have hC3H : (C ^ 3)ᴴ = -(C ^ 3) := by
    have hpow : C ^ 3 = C * (C * C) := by rw [pow_succ', sq]
    rw [hpow, Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, hCH]
    simp only [Matrix.neg_mul, Matrix.mul_neg, neg_neg, Matrix.mul_assoc]
  have hStarNeg : star (jarlskogRawTrace Hu Hd) = -jarlskogRawTrace Hu Hd := by
    unfold jarlskogRawTrace
    rw [← trace_conjTranspose_eq_star, hC3H, Matrix.trace_neg]
  have hConjMul : ∀ A B : Matrix n n ℂ,
      U * A.map star * Uᴴ = A → U * B.map star * Uᴴ = B →
      U * (A * B).map star * Uᴴ = A * B := by
    intro A B hA hB
    rw [matMapStar_mul]
    calc
      U * (A.map star * B.map star) * Uᴴ
          = (U * A.map star * 1) * (B.map star * Uᴴ) := by
              simp only [Matrix.mul_one, Matrix.mul_assoc]
      _ = (U * A.map star * (Uᴴ * U)) * (B.map star * Uᴴ) := by rw [hUL]
      _ = (U * A.map star * Uᴴ) * (U * B.map star * Uᴴ) := by simp only [Matrix.mul_assoc]
      _ = A * B := by rw [hA, hB]
  have hCPc : U * C.map star * Uᴴ = C := by
    dsimp only [C]
    rw [matMapStar_sub, Matrix.mul_sub, Matrix.sub_mul,
      hConjMul Hu Hd hCPu hCPd, hConjMul Hd Hu hCPd hCPu]
  have hCPc3 : U * (C ^ 3).map star * Uᴴ = C ^ 3 := by
    have hpow : C ^ 3 = C * (C * C) := by rw [pow_succ', sq]
    rw [hpow]
    exact hConjMul C (C * C) hCPc (hConjMul C C hCPc hCPc)
  have hStarPos : star (jarlskogRawTrace Hu Hd) = jarlskogRawTrace Hu Hd := by
    unfold jarlskogRawTrace
    calc
      star ((C ^ 3).trace) = ((C ^ 3).map star).trace := (trace_mapStar_eq_star (C ^ 3)).symm
      _ = ((C ^ 3).map star * 1).trace := by rw [Matrix.mul_one]
      _ = ((C ^ 3).map star * (Uᴴ * U)).trace := by rw [hUL]
      _ = (((C ^ 3).map star * Uᴴ) * U).trace := by rw [Matrix.mul_assoc]
      _ = (U * ((C ^ 3).map star * Uᴴ)).trace := Matrix.trace_mul_comm _ _
      _ = (U * (C ^ 3).map star * Uᴴ).trace := by rw [Matrix.mul_assoc]
      _ = (C ^ 3).trace := by rw [hCPc3]
  have hZero : jarlskogRawTrace Hu Hd = 0 := by
    have hEq : -jarlskogRawTrace Hu Hd = jarlskogRawTrace Hu Hd := by
      rw [← hStarNeg, hStarPos]
    have h2 : (2 : ℂ) * jarlskogRawTrace Hu Hd = 0 := by
      linear_combination -hEq
    exact (mul_eq_zero.mp h2).resolve_left (by norm_num)
  have hImZero : (jarlskogRawTrace Hu Hd).im = 0 := by rw [hZero]; simp
  exact ⟨hCH, hC3H, hStarNeg, hCPc3, hStarPos, hZero, hImZero⟩

private theorem rho3TInv_unitary_and_boundary_instantiations :
    rho3TInv = !![1, 0, 0; 0, omega3 ^ 2, 0; 0, 0, omega3] ∧
    rho3TInv * rho3T = 1 ∧
    rho3T * rho3TInv = 1 ∧
    rho3TInvᴴ * rho3TInv = 1 ∧
    rho3TInv * rho3TInvᴴ = 1 ∧
    tauLeptonWin.re = -(1 : ℝ) / 2 ∧
    (∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
      Huᴴ = Hu → Hdᴴ = Hd →
      rho3TInv * Hu.map star * rho3TInvᴴ = Hu →
      rho3TInv * Hd.map star * rho3TInvᴴ = Hd →
      jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0) ∧
    (∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
      Huᴴ = Hu → Hdᴴ = Hd →
      Hu.map star = Hu → Hd.map star = Hd →
      jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0) := by
  have hω := omega3_algebraic_props
  have hMat : rho3TInv = !![1, 0, 0; 0, omega3 ^ 2, 0; 0, 0, omega3] := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [rho3TInv, rho3T, Matrix.conjTranspose_apply, hω.2.2.2.2.2.1, hω.2.2.2.2.2.2.1]
  have hLR : rho3TInv * rho3T = 1 := by
    rw [hMat]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [rho3T, Matrix.mul_apply, Fin.sum_univ_three]
    · linear_combination hω.2.2.2.1
    · linear_combination hω.2.2.2.1
  have hRL : rho3T * rho3TInv = 1 := by
    rw [hMat]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [rho3T, Matrix.mul_apply, Fin.sum_univ_three]
    · linear_combination hω.2.2.2.1
    · linear_combination hω.2.2.2.1
  have hDag : rho3TInvᴴ = rho3T := by
    unfold rho3TInv
    rw [Matrix.conjTranspose_conjTranspose]
  have hUL : rho3TInvᴴ * rho3TInv = 1 := by rw [hDag]; exact hRL
  have hUR : rho3TInv * rho3TInvᴴ = 1 := by rw [hDag]; exact hLR
  have hTauRe : tauLeptonWin.re = -(1 : ℝ) / 2 := by
    unfold tauLeptonWin
    have h108 : (108 : ℂ) = ((108 : ℝ) : ℂ) := by norm_num
    rw [Complex.add_re, hω.2.1, h108, Complex.div_ofReal_re]
    simp
  refine ⟨hMat, hLR, hRL, hUL, hUR, hTauRe, ?_, ?_⟩
  · intro Hu Hd hHu hHd hCPu hCPd
    have hRes := universal_generalized_cp_jarlskog_vanishing Hu Hd rho3TInv hHu hHd hUL hUR hCPu hCPd
    exact ⟨hRes.2.2.2.2.2.1, hRes.2.2.2.2.2.2⟩
  · intro Hu Hd hHu hHd hRu hRd
    have h1L : (1 : Matrix (Fin 3) (Fin 3) ℂ)ᴴ * 1 = 1 := by simp
    have h1R : (1 : Matrix (Fin 3) (Fin 3) ℂ) * 1ᴴ = 1 := by simp
    have hCPu : (1 : Matrix (Fin 3) (Fin 3) ℂ) * Hu.map star * 1ᴴ = Hu := by simpa using hRu
    have hCPd : (1 : Matrix (Fin 3) (Fin 3) ℂ) * Hd.map star * 1ᴴ = Hd := by simpa using hRd
    have hRes := universal_generalized_cp_jarlskog_vanishing Hu Hd 1 hHu hHd h1L h1R hCPu hCPd
    exact ⟨hRes.2.2.2.2.2.1, hRes.2.2.2.2.2.2⟩

private theorem ray130_cyclotomic_interior_and_parity_obstruction :
    zeta72 ^ 12 = omegaPlus ∧
    omegaPlus = omega3 + 1 ∧
    zeta72 ^ 26 = ray130Unit ∧
    zeta36 ^ 13 = ray130Unit ∧
    zeta36 ^ 36 = 1 ∧
    ray130Unit ∈ ringZ36 ∧
    omegaPlus ∈ ringZ72Inv6 ∧
    ray130Unit ∈ ringZ72Inv6 ∧
    tauZ36Ray130 ∈ ringZ72Inv6 ∧
    0 < tauZ36Ray130.im ∧
    0 < tauZ36Ray130.re ∧
    tauZ36Ray130.re < (1 : ℝ) / 2 ∧
    tauZ36Ray130.re ≠ -(1 : ℝ) / 2 ∧
    tauZ36Ray130.re ≠ 0 ∧
    2 * tauZ36Ray130.re ≠ 1 ∧
    1 < Complex.normSq tauZ36Ray130 ∧
    Complex.normSq tauZ36Ray130 ≠ 1 ∧
    -- Matrix-level 2T S^2 spinorial parity selection rule
    ((∀ kQD : ℤ, ((-1 : ℂ) ^ kQD) • (rho2S ^ 2) = 1 ↔ Odd kQD) ∧
     (∀ kQ3 : ℤ, (-1 : ℂ) ^ kQ3 = 1 ↔ Even kQ3) ∧
     (∀ kQD kQ3 : ℤ,
       ((-1 : ℂ) ^ kQD) • (rho2S ^ 2) = 1 → (-1 : ℂ) ^ kQ3 = 1 → Odd (kQD - kQ3)) ∧
     (((-1 : ℂ) ^ (-1 : ℤ)) • (rho2S ^ 2) = 1 ∧ (-1 : ℂ) ^ (0 : ℤ) = 1 ∧ Odd ((-1 : ℤ) - 0))) ∧
    -- Matrix-level split-modulus S-phase non-cancellation in V_CKM = U_{u,L}^† U_{d,L}
    ((∀ kQD kQ3 : ℤ, ∀ u : ℂ, Complex.normSq u = 1 →
       (diagAutomorphy3 kQD kQ3 u)ᴴ * diagAutomorphy3 kQD kQ3 u = 1 ∧
       diagAutomorphy3 kQD kQ3 u * (diagAutomorphy3 kQD kQ3 u)ᴴ = 1) ∧
     (∀ u₁ u₂ : ℂ, Complex.normSq u₁ = 1 → Complex.normSq u₂ = 1 → u₁ ≠ u₂ →
       ¬ ∃ c : ℂ, (diagAutomorphy3 (-1) 0 u₁)ᴴ * diagAutomorphy3 (-1) 0 u₂ = c • 1) ∧
     (block3Sᴴ * block3S = 1 ∧
      block3S * block3Sᴴ = 1 ∧
      block3S ^ 2 = Matrix.diagonal ![-1, -1, 1] ∧
      ¬ ∃ c : ℂ, block3S = c • 1)) := by
  have hω := omega3_algebraic_props
  have hz12 : zeta72 ^ 12 = omegaPlus := by
    unfold zeta72 omegaPlus
    rw [← Complex.exp_nat_mul]
    have harg : ((12 : ℕ) : ℂ) * (2 * Real.pi * Complex.I / 72) =
        ((Real.pi / 3 : ℝ) : ℂ) * Complex.I := by push_cast; ring
    rw [harg, Complex.exp_mul_I, ← Complex.ofReal_cos (Real.pi / 3),
      ← Complex.ofReal_sin (Real.pi / 3), Real.cos_pi_div_three, Real.sin_pi_div_three]
    push_cast
    rfl
  have hOmPlusEq : omegaPlus = omega3 + 1 := by
    unfold omegaPlus
    rw [hω.1]
    push_cast
    ring
  have hz26 : zeta72 ^ 26 = ray130Unit := by
    unfold zeta72 ray130Unit
    rw [← Complex.exp_nat_mul]
    congr 1
    push_cast
    ring
  have hz36_13 : zeta36 ^ 13 = ray130Unit := by
    unfold zeta36
    rw [← pow_mul]
    exact hz26
  have hz36_36 : zeta36 ^ 36 = 1 := by
    unfold zeta36 zeta72
    rw [← pow_mul, ← Complex.exp_nat_mul]
    have harg : ((2 * 36 : ℕ) : ℂ) * (2 * Real.pi * Complex.I / 72) = 2 * Real.pi * Complex.I := by
      push_cast; ring
    rw [harg, Complex.exp_two_pi_mul_I]
  have hz72Mem : zeta72 ∈ ringZ72Inv6 := Subring.subset_closure (by simp)
  have h6invMem : (6 : ℂ)⁻¹ ∈ ringZ72Inv6 := Subring.subset_closure (by simp)
  have h2invMem : (2 : ℂ)⁻¹ ∈ ringZ72Inv6 := by
    have heq : (3 : ℂ) * (6 : ℂ)⁻¹ = (2 : ℂ)⁻¹ := by norm_num
    rw [← heq]
    exact Subring.mul_mem _ (natCast_mem ringZ72Inv6 3) h6invMem
  have h96invMem : (96 : ℂ)⁻¹ ∈ ringZ72Inv6 := by
    have heq : (96 : ℂ)⁻¹ = (2 : ℂ)⁻¹ ^ 4 * (6 : ℂ)⁻¹ := by norm_num
    rw [heq]
    exact Subring.mul_mem _ (Subring.pow_mem _ h2invMem 4) h6invMem
  have hRayZ36 : ray130Unit ∈ ringZ36 := by
    rw [← hz36_13]
    exact Subring.pow_mem _ (Subring.subset_closure (by simp)) 13
  have hOmPlusMem : omegaPlus ∈ ringZ72Inv6 := by
    rw [← hz12]
    exact Subring.pow_mem _ hz72Mem 12
  have hRayMem : ray130Unit ∈ ringZ72Inv6 := by
    rw [← hz26]
    exact Subring.pow_mem _ hz72Mem 26
  have hTauMem : tauZ36Ray130 ∈ ringZ72Inv6 := by
    unfold tauZ36Ray130
    rw [div_eq_mul_inv]
    exact Subring.add_mem _ hOmPlusMem (Subring.mul_mem _ hRayMem h96invMem)
  -- Real and imaginary parts of ray130Unit = cos(13π/18) + i sin(13π/18)
  have hRayTrig : ray130Unit =
      (Real.cos (13 * Real.pi / 18) : ℂ) + (Real.sin (13 * Real.pi / 18) : ℂ) * Complex.I := by
    unfold ray130Unit
    have harg : 13 * (Real.pi : ℂ) * Complex.I / 18 =
        ((13 * Real.pi / 18 : ℝ) : ℂ) * Complex.I := by push_cast; ring
    rw [harg, Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin]
  have hTauParts :
      tauZ36Ray130.re = (1 : ℝ) / 2 + Real.cos (13 * Real.pi / 18) / 96 ∧
      tauZ36Ray130.im = Real.sqrt 3 / 2 + Real.sin (13 * Real.pi / 18) / 96 := by
    unfold tauZ36Ray130 omegaPlus
    rw [hRayTrig]
    have hHalf : ((1 : ℝ) / 2 : ℂ) = (((1 : ℝ) / 2 : ℝ) : ℂ) := by push_cast; rfl
    have h96 : (96 : ℂ) = ((96 : ℝ) : ℂ) := by norm_num
    rw [hHalf, h96]
    simp only [Complex.add_re, Complex.add_im, Complex.mul_re, Complex.mul_im,
      Complex.div_ofReal_re, Complex.div_ofReal_im, Complex.ofReal_re, Complex.ofReal_im,
      Complex.I_re, Complex.I_im]
    constructor <;> ring
  have hpiPos : 0 < Real.pi := Real.pi_pos
  have hCosBounds : -(Real.sqrt 3 / 2) < Real.cos (13 * Real.pi / 18) ∧
      Real.cos (13 * Real.pi / 18) < -(1 : ℝ) / 2 := by
    have h56 : Real.cos (5 * Real.pi / 6) = -(Real.sqrt 3 / 2) := by
      rw [show 5 * Real.pi / 6 = Real.pi - Real.pi / 6 by ring,
        Real.cos_pi_sub, Real.cos_pi_div_six]
    have h23 : Real.cos (2 * Real.pi / 3) = -(1 : ℝ) / 2 := by
      rw [show 2 * Real.pi / 3 = Real.pi - Real.pi / 3 by ring,
        Real.cos_pi_sub, Real.cos_pi_div_three]
      ring
    have hLo : Real.cos (5 * Real.pi / 6) < Real.cos (13 * Real.pi / 18) :=
      Real.strictAntiOn_cos ⟨by linarith, by linarith⟩ ⟨by linarith, by linarith⟩ (by linarith)
    have hHi : Real.cos (13 * Real.pi / 18) < Real.cos (2 * Real.pi / 3) :=
      Real.strictAntiOn_cos ⟨by linarith, by linarith⟩ ⟨by linarith, by linarith⟩ (by linarith)
    rw [h56] at hLo
    rw [h23] at hHi
    exact ⟨hLo, hHi⟩
  have hSinBounds : (1 : ℝ) / 2 < Real.sin (13 * Real.pi / 18) ∧
      Real.sin (13 * Real.pi / 18) < Real.sqrt 3 / 2 := by
    have hEq : Real.sin (13 * Real.pi / 18) = Real.sin (5 * Real.pi / 18) := by
      rw [show 13 * Real.pi / 18 = Real.pi - 5 * Real.pi / 18 by ring, Real.sin_pi_sub]
    rw [hEq]
    have hLo : Real.sin (Real.pi / 6) < Real.sin (5 * Real.pi / 18) :=
      Real.strictMonoOn_sin ⟨by linarith, by linarith⟩ ⟨by linarith, by linarith⟩ (by linarith)
    have hHi : Real.sin (5 * Real.pi / 18) < Real.sin (Real.pi / 3) :=
      Real.strictMonoOn_sin ⟨by linarith, by linarith⟩ ⟨by linarith, by linarith⟩ (by linarith)
    rw [Real.sin_pi_div_six] at hLo
    rw [Real.sin_pi_div_three] at hHi
    exact ⟨hLo, hHi⟩
  have hSqrt3Pos : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have hSqrt3Lt2 : Real.sqrt 3 < 2 := by
    rw [Real.sqrt_lt' (by norm_num)]; norm_num
  have hImPos : 0 < tauZ36Ray130.im := by
    rw [hTauParts.2]; linarith
  have hRePos : 0 < tauZ36Ray130.re := by
    rw [hTauParts.1]; linarith
  have hReLtHalf : tauZ36Ray130.re < (1 : ℝ) / 2 := by
    rw [hTauParts.1]; linarith
  have hNormGt1 : 1 < Complex.normSq tauZ36Ray130 := by
    rw [Complex.normSq_apply, hTauParts.1, hTauParts.2]
    have hs3Sq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hDotPos : 0 < (1 : ℝ) / 2 * Real.cos (13 * Real.pi / 18) +
        (Real.sqrt 3 / 2) * Real.sin (13 * Real.pi / 18) := by
      have h1 : (1 : ℝ) / 2 * (-(Real.sqrt 3 / 2)) < (1 : ℝ) / 2 * Real.cos (13 * Real.pi / 18) := by
        linarith
      have h2 : (Real.sqrt 3 / 2) * ((1 : ℝ) / 2) < (Real.sqrt 3 / 2) * Real.sin (13 * Real.pi / 18) := by
        nlinarith
      linarith
    have hCS : Real.cos (13 * Real.pi / 18) ^ 2 + Real.sin (13 * Real.pi / 18) ^ 2 = 1 :=
      Real.cos_sq_add_sin_sq _
    have hExpand :
        ((1 : ℝ) / 2 + Real.cos (13 * Real.pi / 18) / 96) *
          ((1 : ℝ) / 2 + Real.cos (13 * Real.pi / 18) / 96) +
        (Real.sqrt 3 / 2 + Real.sin (13 * Real.pi / 18) / 96) *
          (Real.sqrt 3 / 2 + Real.sin (13 * Real.pi / 18) / 96) =
        ((1 : ℝ) / 4 + Real.sqrt 3 ^ 2 / 4) +
          (1 : ℝ) / 48 * ((1 : ℝ) / 2 * Real.cos (13 * Real.pi / 18) +
            (Real.sqrt 3 / 2) * Real.sin (13 * Real.pi / 18)) +
          (Real.cos (13 * Real.pi / 18) ^ 2 + Real.sin (13 * Real.pi / 18) ^ 2) / 9216 := by
      ring
    rw [hExpand, hs3Sq, hCS]
    linarith
  -- Matrix-level 2T S^2 spinorial parity selection rule
  have hRep := double_cover_2t_representation_proof
  have hS2 : rho2S ^ 2 = -1 := hRep.1
  have hS2Ne1 : rho2S ^ 2 ≠ 1 := hRep.2.2.1
  have hSUl : rho2Sᴴ * rho2S = 1 := hRep.2.2.2.1
  have hSUr : rho2S * rho2Sᴴ = 1 := hRep.2.2.2.2.1
  have hIntEO : ∀ k : ℤ, Even k ∨ Odd k := by
    intro k
    by_cases h : k % 2 = 0
    · left; exact ⟨k / 2, by omega⟩
    · right; exact ⟨k / 2, by omega⟩
  have hNegOneEven : ∀ k : ℤ, Even k → (-1 : ℂ) ^ k = 1 := by
    rintro k ⟨m, rfl⟩
    rw [show m + m = (2 : ℤ) * m by ring, zpow_mul]
    norm_num
  have hS2Rule : ∀ kQD : ℤ, ((-1 : ℂ) ^ kQD) • (rho2S ^ 2) = 1 ↔ Odd kQD := by
    intro kQD
    constructor
    · intro h
      rcases hIntEO kQD with hEv | hOd
      · rw [hNegOneEven kQD hEv, one_smul] at h
        exact absurd h hS2Ne1
      · exact hOd
    · intro hOd
      rw [hS2, hOd.neg_one_zpow, neg_one_smul, neg_neg]
  have hSingletRule : ∀ kQ3 : ℤ, (-1 : ℂ) ^ kQ3 = 1 ↔ Even kQ3 := by
    intro kQ3
    constructor
    · intro h
      rcases hIntEO kQ3 with hEv | hOd
      · exact hEv
      · rw [hOd.neg_one_zpow] at h
        norm_num at h
    · exact hNegOneEven kQ3
  have hOddDiff : ∀ kQD kQ3 : ℤ,
      ((-1 : ℂ) ^ kQD) • (rho2S ^ 2) = 1 → (-1 : ℂ) ^ kQ3 = 1 → Odd (kQD - kQ3) := by
    intro kQD kQ3 hD hS
    rcases (hS2Rule kQD).mp hD with ⟨a, rfl⟩
    rcases (hSingletRule kQ3).mp hS with ⟨b, rfl⟩
    exact ⟨a - b, by omega⟩
  have hInst : ((-1 : ℂ) ^ (-1 : ℤ)) • (rho2S ^ 2) = 1 ∧
      (-1 : ℂ) ^ (0 : ℤ) = 1 ∧ Odd ((-1 : ℤ) - 0) := by
    have hD : ((-1 : ℂ) ^ (-1 : ℤ)) • (rho2S ^ 2) = 1 :=
      (hS2Rule (-1)).mpr ⟨-1, by omega⟩
    have hS : (-1 : ℂ) ^ (0 : ℤ) = 1 :=
      (hSingletRule 0).mpr ⟨0, by omega⟩
    exact ⟨hD, hS, hOddDiff (-1) 0 hD hS⟩
  -- Matrix-level split-modulus S-phase non-cancellation
  have hUnitNormZpow : ∀ (u : ℂ) (k : ℤ), Complex.normSq u = 1 →
      (starRingEnd ℂ) u ^ k * u ^ k = 1 ∧ u ^ k * (starRingEnd ℂ) u ^ k = 1 := by
    intro u k hu
    have hProd : (starRingEnd ℂ) u * u = 1 := by
      apply Complex.ext
      · simp only [Complex.mul_re, Complex.conj_re, Complex.conj_im, Complex.one_re, neg_mul, sub_neg_eq_add]
        have h1 : Complex.normSq u = u.re * u.re + u.im * u.im := Complex.normSq_apply u
        linarith
      · simp only [Complex.mul_im, Complex.conj_re, Complex.conj_im, Complex.one_im]
        ring
    have hL : (starRingEnd ℂ) u ^ k * u ^ k = 1 := by
      rw [← mul_zpow, hProd, one_zpow]
    exact ⟨hL, by rw [mul_comm, hL]⟩
  have hDiagUnit : ∀ kQD kQ3 : ℤ, ∀ u : ℂ, Complex.normSq u = 1 →
      (diagAutomorphy3 kQD kQ3 u)ᴴ * diagAutomorphy3 kQD kQ3 u = 1 ∧
      diagAutomorphy3 kQD kQ3 u * (diagAutomorphy3 kQD kQ3 u)ᴴ = 1 := by
    intro kQD kQ3 u hu
    have hD := hUnitNormZpow u kQD hu
    have hS := hUnitNormZpow u kQ3 hu
    constructor
    · ext i j
      fin_cases i <;> fin_cases j <;> simp [diagAutomorphy3, Matrix.mul_apply, Fin.sum_univ_three]
      · exact hD.1
      · exact hD.1
      · exact hS.1
    · ext i j
      fin_cases i <;> fin_cases j <;> simp [diagAutomorphy3, Matrix.mul_apply, Fin.sum_univ_three]
      · exact hD.2
      · exact hD.2
      · exact hS.2
  have hSplitNonScalar : ∀ u₁ u₂ : ℂ, Complex.normSq u₁ = 1 → Complex.normSq u₂ = 1 → u₁ ≠ u₂ →
      ¬ ∃ c : ℂ, (diagAutomorphy3 (-1) 0 u₁)ᴴ * diagAutomorphy3 (-1) 0 u₂ = c • 1 := by
    intro u₁ u₂ hu₁ hu₂ hNe
    rintro ⟨c, hc⟩
    have h22 := congrFun (congrFun hc 2) 2
    have h00 := congrFun (congrFun hc 0) 0
    simp [diagAutomorphy3, Matrix.mul_apply, Fin.sum_univ_three] at h22 h00
    have hc1 : c = 1 := h22.symm
    rw [hc1] at h00
    have hu₂Ne : u₂ ≠ 0 := fun h0 => by rw [h0, map_zero] at hu₂; norm_num at hu₂
    have hStarU₁ : (starRingEnd ℂ) u₁ * u₁ = 1 := by
      simpa using (hUnitNormZpow u₁ 1 hu₁).1
    have hStarInv : ((starRingEnd ℂ) u₁)⁻¹ = u₁ :=
      inv_eq_of_mul_eq_one_right hStarU₁
    rw [hStarInv] at h00
    have hEq : u₁ = u₂ := by
      have hMul := congrArg (· * u₂) h00
      simpa [mul_assoc, inv_mul_cancel₀ hu₂Ne] using hMul
    exact hNe hEq
  have hBlock3UnitL : block3Sᴴ * block3S = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;> simp [block3S, Matrix.mul_apply, Fin.sum_univ_three]
    · simpa [Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun hSUl 0) 0
    · simpa [Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun hSUl 0) 1
    · simpa [Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun hSUl 1) 0
    · simpa [Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun hSUl 1) 1
  have hBlock3UnitR : block3S * block3Sᴴ = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;> simp [block3S, Matrix.mul_apply, Fin.sum_univ_three]
    · simpa [Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun hSUr 0) 0
    · simpa [Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun hSUr 0) 1
    · simpa [Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun hSUr 1) 0
    · simpa [Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun hSUr 1) 1
  have hBlock3Sq : block3S ^ 2 = Matrix.diagonal ![-1, -1, 1] := by
    rw [sq]
    ext i j
    fin_cases i <;> fin_cases j <;> simp [block3S, Matrix.mul_apply, Fin.sum_univ_three]
    · simpa [sq, Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun hS2 0) 0
    · simpa [sq, Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun hS2 0) 1
    · simpa [sq, Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun hS2 1) 0
    · simpa [sq, Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun hS2 1) 1
  have hBlock3NonScalar : ¬ ∃ c : ℂ, block3S = c • 1 := by
    rintro ⟨c, hc⟩
    have h01 := congrFun (congrFun hc 0) 1
    simp [block3S, rho2S] at h01
  exact ⟨hz12, hOmPlusEq, hz26, hz36_13, hz36_36, hRayZ36, hOmPlusMem, hRayMem, hTauMem,
    hImPos, hRePos, hReLtHalf, by linarith, by linarith, by linarith, hNormGt1, ne_of_gt hNormGt1,
    ⟨hS2Rule, hSingletRule, hOddDiff, hInst⟩,
    ⟨hDiagUnit, hSplitNonScalar, hBlock3UnitL, hBlock3UnitR, hBlock3Sq, hBlock3NonScalar⟩⟩

/--
Scope: Formalizes the exact `2T = SL(2, 3)` unitary doublet algebra, the universal generalized-CP
Jarlskog vanishing no-go theorem on Hermitian mass-squared matrices, and the exact cyclotomic
`ℤ[ζ₃₆] ⊂ ℤ[ζ₇₂][1/6]` membership and matrix-level `2T` structural obstructions of the `130°` ray:
1. Exact `2 × 2` unitary spinorial doublet representation `(rho2S, rho2T r)` (`r ∈ {0, 1, 2}` for
   `2, 2', 2''`) over `ℂ`: proves `rho2S² = -1`, `rho2S⁴ = 1`, `rho2S² ≠ 1`, unitarity,
   `det rho2S = 1`, `(rho2T r)³ = 1`, `(rho2S * rho2T r)³ = -1`, unitarity of `rho2T r`, centrality
   of `rho2S²`, and exact determinants `det (rho2T 0) = ω`, `det (rho2T 1) = 1` (unimodular `SU(2)`
   doublet `2'`), `det (rho2T 2) = ω²`;
2. Universal generalized-CP Jarlskog vanishing no-go theorem for arbitrary finite dimension `n` and
   Hermitian `H_u, H_d : Matrix n n ℂ`: any unitary `U` satisfying `U H_u* Uᴴ = H_u` and
   `U H_d* Uᴴ = H_d` forces `jarlskogRawTrace H_u H_d = Tr([H_u, H_d]³) = 0` identically;
   explicitly instantiated on `Fin 3` with `U = rho3TInv = diag(1, ω², ω)` for `Re(τ) = -1/2`
   (including `τ_ℓ = ω + i / 108`) and `U = 1` for `Re(τ) = 0`;
3. Exact `ℤ[ζ₃₆] ⊂ ℤ[ζ₇₂][1/6]` membership of `ω_+ = ζ₇₂¹²`, `e^{i 13π/18} = ζ₇₂²⁶ = ζ₃₆¹³`, and
   `τ_{130°} = ω_+ + e^{i 13π/18} / 96` in the strict open-fundamental-domain interior (`Im > 0`,
   `0 < Re < 1/2`, `|τ|² > 1`), together with the matrix-level `2T` spinorial `S²` parity selection
   rule (`((-1)^k_QD) • rho2S² = 1 ↔ Odd k_QD`, `(-1)^k_Q3 = 1 ↔ Even k_Q3`, forcing
   `Odd (k_QD - k_Q3)`) and split-modulus `S`-phase non-cancellation (non-scalarity of
   `(diagAutomorphy3 (-1) 0 u₁)ᴴ * diagAutomorphy3 (-1) 0 u₂` for distinct unit-norm `u₁ ≠ u₂` and
   unitarity plus non-scalarity of `block3S = rho2S ⊕ 1` with `block3S² = diag(-1, -1, 1)`).

Does not prove:
- Numerical `q^{1/3}`-series evaluation of `2T` modular forms of weights `1..11`, numerical SVD
  quark/CKM fits (`2.18%–2.34%` RMS), or resolution of the `|Y^{(4)}_{1'} / Y^{(4)}_1| = 28.44×`
  strict `O(1)` coupling-spread wall and `L ~ 3` vs `Q ~ 2 ⊕ 1` `Spin(10)` representation split.
-/
theorem thm_qmgw_double_cover_2t_sl23_and_boundary_cp_vanishing_wall :
    -- (1) Exact 2T = SL(2, 3) 2x2 unitary spinorial doublet representation over C
    (rho2S ^ 2 = -1 ∧
     rho2S ^ 4 = 1 ∧
     rho2S ^ 2 ≠ 1 ∧
     rho2Sᴴ * rho2S = 1 ∧
     rho2S * rho2Sᴴ = 1 ∧
     rho2S.det = 1 ∧
     (∀ r : Fin 3,
       (rho2T r) ^ 3 = 1 ∧
       (rho2S * rho2T r) ^ 3 = -1 ∧
       (rho2T r)ᴴ * rho2T r = 1 ∧
       rho2T r * (rho2T r)ᴴ = 1 ∧
       rho2S ^ 2 * rho2T r = rho2T r * rho2S ^ 2) ∧
     (rho2T 0).det = omega3 ∧
     (rho2T 1).det = 1 ∧
     (rho2T 2).det = omega3 ^ 2) ∧
    -- (2) Universal generalized-CP Jarlskog vanishing no-go theorem and Fin 3 boundary instantiations
    ((∀ (n : Type) [Fintype n] [DecidableEq n] (Hu Hd U : Matrix n n ℂ),
        Huᴴ = Hu → Hdᴴ = Hd →
        Uᴴ * U = 1 → U * Uᴴ = 1 →
        U * Hu.map star * Uᴴ = Hu →
        U * Hd.map star * Uᴴ = Hd →
        let C := Hu * Hd - Hd * Hu
        Cᴴ = -C ∧
        (C ^ 3)ᴴ = -(C ^ 3) ∧
        star (jarlskogRawTrace Hu Hd) = -jarlskogRawTrace Hu Hd ∧
        U * (C ^ 3).map star * Uᴴ = C ^ 3 ∧
        star (jarlskogRawTrace Hu Hd) = jarlskogRawTrace Hu Hd ∧
        jarlskogRawTrace Hu Hd = 0 ∧
        (jarlskogRawTrace Hu Hd).im = 0) ∧
     (rho3TInv = !![1, 0, 0; 0, omega3 ^ 2, 0; 0, 0, omega3] ∧
      rho3TInv * rho3T = 1 ∧
      rho3T * rho3TInv = 1 ∧
      rho3TInvᴴ * rho3TInv = 1 ∧
      rho3TInv * rho3TInvᴴ = 1 ∧
      tauLeptonWin.re = -(1 : ℝ) / 2 ∧
      (∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
        Huᴴ = Hu → Hdᴴ = Hd →
        rho3TInv * Hu.map star * rho3TInvᴴ = Hu →
        rho3TInv * Hd.map star * rho3TInvᴴ = Hd →
        jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0) ∧
      (∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
        Huᴴ = Hu → Hdᴴ = Hd →
        Hu.map star = Hu → Hd.map star = Hd →
        jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0))) ∧
    -- (3) Exact Z[zeta_36] c Z[zeta_72][1/6] 130-deg ray interior membership and matrix-level 2T obstructions
    (zeta72 ^ 12 = omegaPlus ∧
     omegaPlus = omega3 + 1 ∧
     zeta72 ^ 26 = ray130Unit ∧
     zeta36 ^ 13 = ray130Unit ∧
     zeta36 ^ 36 = 1 ∧
     ray130Unit ∈ ringZ36 ∧
     omegaPlus ∈ ringZ72Inv6 ∧
     ray130Unit ∈ ringZ72Inv6 ∧
     tauZ36Ray130 ∈ ringZ72Inv6 ∧
     0 < tauZ36Ray130.im ∧
     0 < tauZ36Ray130.re ∧
     tauZ36Ray130.re < (1 : ℝ) / 2 ∧
     tauZ36Ray130.re ≠ -(1 : ℝ) / 2 ∧
     tauZ36Ray130.re ≠ 0 ∧
     2 * tauZ36Ray130.re ≠ 1 ∧
     1 < Complex.normSq tauZ36Ray130 ∧
     Complex.normSq tauZ36Ray130 ≠ 1 ∧
     ((∀ kQD : ℤ, ((-1 : ℂ) ^ kQD) • (rho2S ^ 2) = 1 ↔ Odd kQD) ∧
      (∀ kQ3 : ℤ, (-1 : ℂ) ^ kQ3 = 1 ↔ Even kQ3) ∧
      (∀ kQD kQ3 : ℤ,
        ((-1 : ℂ) ^ kQD) • (rho2S ^ 2) = 1 → (-1 : ℂ) ^ kQ3 = 1 → Odd (kQD - kQ3)) ∧
      (((-1 : ℂ) ^ (-1 : ℤ)) • (rho2S ^ 2) = 1 ∧ (-1 : ℂ) ^ (0 : ℤ) = 1 ∧ Odd ((-1 : ℤ) - 0))) ∧
     ((∀ kQD kQ3 : ℤ, ∀ u : ℂ, Complex.normSq u = 1 →
        (diagAutomorphy3 kQD kQ3 u)ᴴ * diagAutomorphy3 kQD kQ3 u = 1 ∧
        diagAutomorphy3 kQD kQ3 u * (diagAutomorphy3 kQD kQ3 u)ᴴ = 1) ∧
      (∀ u₁ u₂ : ℂ, Complex.normSq u₁ = 1 → Complex.normSq u₂ = 1 → u₁ ≠ u₂ →
        ¬ ∃ c : ℂ, (diagAutomorphy3 (-1) 0 u₁)ᴴ * diagAutomorphy3 (-1) 0 u₂ = c • 1) ∧
      (block3Sᴴ * block3S = 1 ∧
       block3S * block3Sᴴ = 1 ∧
       block3S ^ 2 = Matrix.diagonal ![-1, -1, 1] ∧
       ¬ ∃ c : ℂ, block3S = c • 1))) :=
  ⟨double_cover_2t_representation_proof,
    ⟨fun _ _ _ Hu Hd U hHu hHd hUL hUR hCPu hCPd =>
      universal_generalized_cp_jarlskog_vanishing Hu Hd U hHu hHd hUL hUR hCPu hCPd,
     rho3TInv_unitary_and_boundary_instantiations⟩,
    ray130_cyclotomic_interior_and_parity_obstruction⟩

/-! ## Section 2: Goldberger-Wise `{3,4,3,4}` Cusp Stabilization, Pure Casimir Runaway, and `M₉₆` BPST Instanton Depth -/

/-- Unwarped leading Goldberger-Wise quadratic toy potential `ε (v_IR - v_UV e^{-ε x})²` as a
    function of the warp coordinate `x = k y = (D / 3) ln 18` (contrasted with
    `gwTwoFieldWarpedPotential`, which retains the exact `e^{-4 x}` warp factor and finite-`γ_IR`
    bulk/brane coupling). -/
def gwEffectivePotential (eps vUV vIR x : ℝ) : ℝ :=
  eps * (vIR - vUV * Real.exp (-eps * x)) ^ 2

/-- Warped leading Goldberger-Wise radion potential `e^{-4 x} (v_IR - v_UV e^{-ε x})²`. -/
def gwWarpedPotential (eps vUV vIR x : ℝ) : ℝ :=
  Real.exp (-4 * x) * (vIR - vUV * Real.exp (-eps * x)) ^ 2

/-- Goldberger-Wise bulk scalar anomalous dimension `ε(m² L²) = √(4 + m² L²) - 2`. -/
def gwAnomalousDim (mSqLSq : ℝ) : ℝ :=
  Real.sqrt (4 + mSqLSq) - 2

/-- Leading Goldberger-Wise `{3,4,3,4}` horosphere cusp depth
    `D_lead = (3 / ln 18) * (ln(v_UV / v_IR) / ε(m² L²))`. -/
def gwCuspDepth (mSqLSq vRatio : ℝ) : ℝ :=
  (3 / Real.log 18) * (Real.log vRatio / gwAnomalousDim mSqLSq)

/-- Two-field Goldberger-Wise unwarped brane potential
    `u(ε, γ_IR, r, χ) = (1/2) ((4 + 2 ε)(χ - r)² - ε χ² + γ_IR (χ - 1)²)` for `r = v_UV e^{-ε x}`
    in the `e^{-2νx} ≪ 1` regime (`v_IR = 1`). -/
def gwTwoFieldUnwarped (eps gammaIr r chi : ℝ) : ℝ :=
  (1 / 2 : ℝ) * ((4 + 2 * eps) * (chi - r) ^ 2 - eps * chi ^ 2 + gammaIr * (chi - 1) ^ 2)

/-- Exact minimized IR brane field value `χ_*(ε, γ_IR, r) = ((4 + 2 ε) r + γ_IR) / (4 + ε + γ_IR)`. -/
def gwTwoFieldChiMin (eps gammaIr r : ℝ) : ℝ :=
  ((4 + 2 * eps) * r + gammaIr) / (4 + eps + gammaIr)

/-- Exact reduced two-field unwarped potential `U_red(ε, γ_IR, r)` obtained by eliminating `χ = χ_*`. -/
def gwTwoFieldReducedUnwarped (eps gammaIr r : ℝ) : ℝ :=
  ((4 + 2 * eps) * (gammaIr - eps) * r ^ 2 -
    2 * (4 + 2 * eps) * gammaIr * r +
    gammaIr * (4 + eps)) / (2 * (4 + eps + gammaIr))

/-- Exact two-field warped Goldberger-Wise radion potential `V_2F(x) = e^{-4 x} U_red(v₀ e^{-ε x})`. -/
def gwTwoFieldWarpedPotential (eps gammaIr vRatio x : ℝ) : ℝ :=
  Real.exp (-4 * x) * gwTwoFieldReducedUnwarped eps gammaIr (vRatio * Real.exp (-eps * x))

/-- Exact stationary ratio `r_*(ε, γ_IR) > 1` solving `d/dx (e^{-4 x} U_red(v₀ e^{-ε x})) = 0`
    for `0 < ε < γ_IR`: captures the exact `O(ε)` + finite-`γ_IR` shift below the leading formula. -/
def gwTwoFieldStationaryRatio (eps gammaIr : ℝ) : ℝ :=
  ((4 + eps) * gammaIr + Real.sqrt (eps * gammaIr * (4 + eps) * (gammaIr + 4))) /
    (2 * (2 + eps) * (gammaIr - eps))

/-- Exact two-field warped Goldberger-Wise `{3,4,3,4}` cusp depth
    `D_* = (3 / ln 18) * (ln(vRatio / r_*(ε, γ_IR)) / ε)`. -/
def gwTwoFieldCuspDepth (mSqLSq vRatio gammaIr : ℝ) : ℝ :=
  let eps := gwAnomalousDim mSqLSq
  (3 / Real.log 18) * (Real.log (vRatio / gwTwoFieldStationaryRatio eps gammaIr) / eps)

/-- Pure 5D exponential warped Casimir potential `V_Cas(y) = c₀ - c₄ e^{-4 k y}`. -/
def casimirWarpPotential (c0 c4 k y : ℝ) : ℝ :=
  c0 - c4 * Real.exp (-4 * k * y)

/-- Full 5D warped Casimir potential `V_Cas,full(y) = -c₄ e^{-4 k y} / (1 - e^{-k y})⁴` for `y > 0`. -/
def casimirFullPotential (c4 k y : ℝ) : ℝ :=
  -(c4 * Real.exp (-4 * k * y)) / (1 - Real.exp (-k * y)) ^ 4

/-- `SU(2)` / Pati-Salam BPST instanton Euclidean action `S_BPST(α⁻¹) = 2 π α⁻¹`. -/
def bpstInstantonAction (alphaInv : ℝ) : ℝ :=
  2 * Real.pi * alphaInv

/-- `{3,4,3,4}` horosphere horizon depth `D_inst(α⁻¹) = 2 π α⁻¹ / ln 18` of a BPST instanton. -/
def bpstInstantonCuspDepth (alphaInv : ℝ) : ℝ :=
  bpstInstantonAction alphaInv / Real.log 18

/-- Exact warped IR brane scale `(M_{Pl,full} / √(4 α_GUT⁻¹)) / 18^{D / 3}` in GeV for cusp depth `D`,
    using the full Planck mass `observedPlanckMassGeV = M_{Pl,full} = G_N^{-1/2}`. -/
def warpedIrBraneScaleGeV (alphaGutInv depth : ℝ) : ℝ :=
  (observedPlanckMassGeV / Real.sqrt (4 * alphaGutInv)) / (18 : ℝ) ^ (depth / 3)

/-- Reduced Planck mass `M_{Pl,red} = M_{Pl,full} / √(8π) ≈ 2.435 × 10¹⁸ GeV`, contrasted against
    the full Planck mass `observedPlanckMassGeV = M_{Pl,full} = G_N^{-1/2} = 1.22089 × 10¹⁹ GeV`. -/
def reducedPlanckMassGeV : ℝ :=
  observedPlanckMassGeV / Real.sqrt (8 * Real.pi)

private lemma log18_and_log52_bounds :
    Real.log 18 = Real.log 2 + 2 * Real.log 3 ∧
    (28903717 / 10000000 : ℝ) < Real.log 18 ∧
    Real.log 18 < (28903718 / 10000000 : ℝ) ∧
    Real.log ((5 : ℝ) / 2) = Real.log 5 - Real.log 2 ∧
    (9162907 / 10000000 : ℝ) < Real.log ((5 : ℝ) / 2) ∧
    Real.log ((5 : ℝ) / 2) < (9162908 / 10000000 : ℝ) ∧
    (23025850 / 10000000 : ℝ) < Real.log 10 ∧
    Real.log 10 < (23025851 / 10000000 : ℝ) := by
  have hLog18 : Real.log 18 = Real.log 2 + 2 * Real.log 3 := by
    have h18 : (18 : ℝ) = 2 * (3 : ℝ) ^ 2 := by norm_num
    rw [h18, Real.log_mul (by norm_num) (by norm_num), Real.log_pow]
    push_cast
    ring
  have hLog52 : Real.log ((5 : ℝ) / 2) = Real.log 5 - Real.log 2 :=
    Real.log_div (by norm_num) (by norm_num)
  have h2Lo := Real.log_two_gt_d9
  have h2Hi := Real.log_two_lt_d9
  have h3Lo := Real.log_three_gt_d9
  have h3Hi := Real.log_three_lt_d9
  have h5Lo := Real.log_five_gt_d9
  have h5Hi := Real.log_five_lt_d9
  have h10Eq := Real.log_ten_eq
  refine ⟨hLog18, ?_, ?_, hLog52, ?_, ?_, ?_, ?_⟩ <;> linarith

private theorem gw_leading_and_warped_minima :
    (∀ eps vUV vIR : ℝ, 0 < eps → 0 < vUV → 0 < vIR →
      let xStar := (1 / eps) * Real.log (vUV / vIR)
      gwEffectivePotential eps vUV vIR xStar = 0 ∧
      (∀ x : ℝ, 0 ≤ gwEffectivePotential eps vUV vIR x) ∧
      (∀ x : ℝ, x ≠ xStar → 0 < gwEffectivePotential eps vUV vIR x) ∧
      deriv (gwEffectivePotential eps vUV vIR) xStar = 0 ∧
      deriv (deriv (gwEffectivePotential eps vUV vIR)) xStar = 2 * eps ^ 3 * vIR ^ 2 ∧
      0 < deriv (deriv (gwEffectivePotential eps vUV vIR)) xStar ∧
      gwWarpedPotential eps vUV vIR xStar = 0 ∧
      (∀ x : ℝ, 0 ≤ gwWarpedPotential eps vUV vIR x) ∧
      (∀ x : ℝ, x ≠ xStar → 0 < gwWarpedPotential eps vUV vIR x) ∧
      deriv (gwWarpedPotential eps vUV vIR) xStar = 0 ∧
      deriv (deriv (gwWarpedPotential eps vUV vIR)) xStar =
        2 * Real.exp (-4 * xStar) * eps ^ 2 * vIR ^ 2 ∧
      0 < deriv (deriv (gwWarpedPotential eps vUV vIR)) xStar) := by
  intro eps vUV vIR heps hvUV hvIR xStar
  have hepsNe : eps ≠ 0 := ne_of_gt heps
  have hvUVNe : vUV ≠ 0 := ne_of_gt hvUV
  have hvIRNe : vIR ≠ 0 := ne_of_gt hvIR
  have hExpStar : vUV * Real.exp (-eps * xStar) = vIR := by
    dsimp only [xStar]
    have hArg : -eps * ((1 / eps) * Real.log (vUV / vIR)) = -Real.log (vUV / vIR) := by
      field_simp [hepsNe]
    rw [hArg, Real.exp_neg, Real.exp_log (div_pos hvUV hvIR)]
    field_simp [hvUVNe, hvIRNe]
  have hDiffZero : ∀ x : ℝ, vIR - vUV * Real.exp (-eps * x) = 0 ↔ x = xStar := by
    intro x
    constructor
    · intro h0
      have hEq : Real.exp (-eps * x) = vIR / vUV := by
        have h1 : vUV * Real.exp (-eps * x) = vIR := by linarith
        exact eq_div_of_mul_eq hvUVNe (by linarith)
      have hLog : -eps * x = Real.log (vIR / vUV) := by
        rw [← Real.log_exp (-eps * x), hEq]
      have hLogInv : Real.log (vIR / vUV) = -Real.log (vUV / vIR) := by
        rw [Real.log_div hvIRNe hvUVNe, Real.log_div hvUVNe hvIRNe]; ring
      rw [hLogInv] at hLog
      dsimp only [xStar]
      field_simp [hepsNe] at hLog ⊢
      linarith
    · intro hx
      rw [hx, hExpStar, sub_self]
  have hEffZero : gwEffectivePotential eps vUV vIR xStar = 0 := by
    unfold gwEffectivePotential
    rw [hExpStar]; ring
  have hEffNn : ∀ x : ℝ, 0 ≤ gwEffectivePotential eps vUV vIR x := fun x => by
    unfold gwEffectivePotential; positivity
  have hEffPos : ∀ x : ℝ, x ≠ xStar → 0 < gwEffectivePotential eps vUV vIR x := by
    intro x hx
    unfold gwEffectivePotential
    have hNe : vIR - vUV * Real.exp (-eps * x) ≠ 0 := fun h0 => hx ((hDiffZero x).mp h0)
    have hSq : 0 < (vIR - vUV * Real.exp (-eps * x)) ^ 2 := sq_pos_of_ne_zero hNe
    exact mul_pos heps hSq
  have hExpDeriv : ∀ (a x : ℝ), HasDerivAt (fun t : ℝ => Real.exp (a * t)) (a * Real.exp (a * x)) x := by
    intro a x
    have h1 : HasDerivAt (fun t : ℝ => a * t) a x := by
      simpa using (hasDerivAt_id x).const_mul a
    simpa [mul_comm] using h1.exp
  have hEffD1Fun : deriv (gwEffectivePotential eps vUV vIR) =
      fun x => 2 * eps ^ 2 * vUV * Real.exp (-eps * x) * (vIR - vUV * Real.exp (-eps * x)) := by
    funext x
    have hf : HasDerivAt (fun t : ℝ => vIR - vUV * Real.exp (-eps * t))
        (eps * vUV * Real.exp (-eps * x)) x := by
      have h1 := ((hExpDeriv (-eps) x).const_mul vUV).const_sub vIR
      convert h1 using 1
      ring
    have h2 : HasDerivAt (gwEffectivePotential eps vUV vIR)
        (eps * (2 * (vIR - vUV * Real.exp (-eps * x)) ^ 1 * (eps * vUV * Real.exp (-eps * x)))) x :=
      (hf.pow 2).const_mul eps
    rw [h2.deriv]
    ring
  have hEffD1Star : deriv (gwEffectivePotential eps vUV vIR) xStar = 0 := by
    rw [hEffD1Fun]; dsimp only; rw [hExpStar]; ring
  have hEffD2Star : deriv (deriv (gwEffectivePotential eps vUV vIR)) xStar = 2 * eps ^ 3 * vIR ^ 2 := by
    rw [hEffD1Fun]
    have hA : HasDerivAt (fun t : ℝ => 2 * eps ^ 2 * vUV * Real.exp (-eps * t))
        (-2 * eps ^ 3 * vUV * Real.exp (-eps * xStar)) xStar := by
      have h1 := (hExpDeriv (-eps) xStar).const_mul (2 * eps ^ 2 * vUV)
      convert h1 using 1; ring
    have hB : HasDerivAt (fun t : ℝ => vIR - vUV * Real.exp (-eps * t))
        (eps * vUV * Real.exp (-eps * xStar)) xStar := by
      have h1 := ((hExpDeriv (-eps) xStar).const_mul vUV).const_sub vIR
      convert h1 using 1; ring
    have hMul : HasDerivAt
        (fun x : ℝ => 2 * eps ^ 2 * vUV * Real.exp (-eps * x) * (vIR - vUV * Real.exp (-eps * x)))
        ((-2 * eps ^ 3 * vUV * Real.exp (-eps * xStar)) * (vIR - vUV * Real.exp (-eps * xStar)) +
          (2 * eps ^ 2 * vUV * Real.exp (-eps * xStar)) * (eps * vUV * Real.exp (-eps * xStar)))
        xStar := hA.mul hB
    rw [hMul.deriv]
    linear_combination 2 * eps ^ 3 * (2 * vUV * Real.exp (-eps * xStar) + vIR) * hExpStar
  have hWarpedZero : gwWarpedPotential eps vUV vIR xStar = 0 := by
    unfold gwWarpedPotential; rw [hExpStar]; ring
  have hWarpedNn : ∀ x : ℝ, 0 ≤ gwWarpedPotential eps vUV vIR x := fun x => by
    unfold gwWarpedPotential; positivity
  have hWarpedPos : ∀ x : ℝ, x ≠ xStar → 0 < gwWarpedPotential eps vUV vIR x := by
    intro x hx
    unfold gwWarpedPotential
    have hNe : vIR - vUV * Real.exp (-eps * x) ≠ 0 := fun h0 => hx ((hDiffZero x).mp h0)
    exact mul_pos (Real.exp_pos _) (sq_pos_of_ne_zero hNe)
  have hWarpedD1Fun : deriv (gwWarpedPotential eps vUV vIR) =
      fun x => Real.exp (-4 * x) * (vIR - vUV * Real.exp (-eps * x)) *
        (2 * eps * vUV * Real.exp (-eps * x) - 4 * (vIR - vUV * Real.exp (-eps * x))) := by
    funext x
    have hE := hExpDeriv (-4) x
    have hf : HasDerivAt (fun t : ℝ => vIR - vUV * Real.exp (-eps * t))
        (eps * vUV * Real.exp (-eps * x)) x := by
      have h1 := ((hExpDeriv (-eps) x).const_mul vUV).const_sub vIR
      convert h1 using 1; ring
    have hf2 : HasDerivAt (fun t : ℝ => (vIR - vUV * Real.exp (-eps * t)) ^ 2)
        ((2 : ℕ) * (vIR - vUV * Real.exp (-eps * x)) ^ (2 - 1) * (eps * vUV * Real.exp (-eps * x))) x :=
      hf.pow 2
    have hProd : HasDerivAt (gwWarpedPotential eps vUV vIR)
        ((-4 * Real.exp (-4 * x)) * (vIR - vUV * Real.exp (-eps * x)) ^ 2 +
          Real.exp (-4 * x) * ((2 : ℕ) * (vIR - vUV * Real.exp (-eps * x)) ^ (2 - 1) *
            (eps * vUV * Real.exp (-eps * x)))) x :=
      hE.mul hf2
    rw [hProd.deriv]
    push_cast
    ring
  have hWarpedD1Star : deriv (gwWarpedPotential eps vUV vIR) xStar = 0 := by
    rw [hWarpedD1Fun]; dsimp only; rw [hExpStar]; ring
  have hWarpedD2Star : deriv (deriv (gwWarpedPotential eps vUV vIR)) xStar =
      2 * Real.exp (-4 * xStar) * eps ^ 2 * vIR ^ 2 := by
    rw [hWarpedD1Fun]
    have hE := hExpDeriv (-4) xStar
    have hf : HasDerivAt (fun t : ℝ => vIR - vUV * Real.exp (-eps * t))
        (eps * vUV * Real.exp (-eps * xStar)) xStar := by
      have h1 := ((hExpDeriv (-eps) xStar).const_mul vUV).const_sub vIR
      convert h1 using 1; ring
    have hG : HasDerivAt (fun t : ℝ =>
        2 * eps * vUV * Real.exp (-eps * t) - 4 * (vIR - vUV * Real.exp (-eps * t)))
        ((-2 * eps ^ 2 - 4 * eps) * vUV * Real.exp (-eps * xStar)) xStar := by
      have h1 := (hExpDeriv (-eps) xStar).const_mul (2 * eps * vUV)
      have h2 := hf.const_mul 4
      convert h1.sub h2 using 1; ring
    have hProd : HasDerivAt
        (fun x : ℝ => Real.exp (-4 * x) * (vIR - vUV * Real.exp (-eps * x)) *
          (2 * eps * vUV * Real.exp (-eps * x) - 4 * (vIR - vUV * Real.exp (-eps * x))))
        (((-4 * Real.exp (-4 * xStar)) * (vIR - vUV * Real.exp (-eps * xStar)) +
            Real.exp (-4 * xStar) * (eps * vUV * Real.exp (-eps * xStar))) *
          (2 * eps * vUV * Real.exp (-eps * xStar) - 4 * (vIR - vUV * Real.exp (-eps * xStar))) +
          (Real.exp (-4 * xStar) * (vIR - vUV * Real.exp (-eps * xStar))) *
            ((-2 * eps ^ 2 - 4 * eps) * vUV * Real.exp (-eps * xStar))) xStar :=
      (hE.mul hf).mul hG
    rw [hProd.deriv]
    have hE1 : (-4 * Real.exp (-4 * xStar)) * (vIR - vUV * Real.exp (-eps * xStar)) = 0 := by
      rw [hExpStar]; ring
    have hE2 : Real.exp (-4 * xStar) * (vIR - vUV * Real.exp (-eps * xStar)) = 0 := by
      rw [hExpStar]; ring
    have hE3 : 2 * eps * vUV * Real.exp (-eps * xStar) - 4 * (vIR - vUV * Real.exp (-eps * xStar)) =
        2 * eps * vIR := by
      linear_combination 2 * (eps + 2) * hExpStar
    have hE4 : eps * vUV * Real.exp (-eps * xStar) = eps * vIR := by
      linear_combination eps * hExpStar
    rw [hE1, hE2, hE3, hE4]
    ring
  exact ⟨hEffZero, hEffNn, hEffPos, hEffD1Star, hEffD2Star, by rw [hEffD2Star]; positivity,
    hWarpedZero, hWarpedNn, hWarpedPos, hWarpedD1Star, hWarpedD2Star, by rw [hWarpedD2Star]; positivity⟩

private theorem gw_two_field_exact_stationary_and_curvature :
    (∀ eps gammaIr r chi : ℝ, 0 < eps → eps < gammaIr →
      gwTwoFieldUnwarped eps gammaIr r chi =
        gwTwoFieldReducedUnwarped eps gammaIr r +
          ((4 + eps + gammaIr) / 2) * (chi - gwTwoFieldChiMin eps gammaIr r) ^ 2 ∧
      gwTwoFieldReducedUnwarped eps gammaIr r ≤ gwTwoFieldUnwarped eps gammaIr r chi ∧
      gwTwoFieldUnwarped eps gammaIr r (gwTwoFieldChiMin eps gammaIr r) =
        gwTwoFieldReducedUnwarped eps gammaIr r) ∧
    (∀ eps gammaIr vRatio : ℝ, 0 < eps → eps < gammaIr → 0 < vRatio →
      let rStar := gwTwoFieldStationaryRatio eps gammaIr
      let xStar := (1 / eps) * Real.log (vRatio / rStar)
      1 < rStar ∧
      deriv (gwTwoFieldWarpedPotential eps gammaIr vRatio) xStar = 0 ∧
      0 < deriv (deriv (gwTwoFieldWarpedPotential eps gammaIr vRatio)) xStar) := by
  constructor
  · intro eps gammaIr r chi heps hlt
    have hAPos : 0 < 4 + eps + gammaIr := by linarith
    have hANe : 4 + eps + gammaIr ≠ 0 := ne_of_gt hAPos
    have hIdAll : ∀ c : ℝ, gwTwoFieldUnwarped eps gammaIr r c =
        gwTwoFieldReducedUnwarped eps gammaIr r +
          ((4 + eps + gammaIr) / 2) * (c - gwTwoFieldChiMin eps gammaIr r) ^ 2 := by
      intro c
      unfold gwTwoFieldUnwarped gwTwoFieldReducedUnwarped gwTwoFieldChiMin
      field_simp [hANe]
      ring
    refine ⟨hIdAll chi, ?_, ?_⟩
    · rw [hIdAll chi]
      have hSq : 0 ≤ ((4 + eps + gammaIr) / 2) * (chi - gwTwoFieldChiMin eps gammaIr r) ^ 2 := by
        positivity
      linarith
    · rw [hIdAll (gwTwoFieldChiMin eps gammaIr r)]; ring
  · intro eps gammaIr vRatio heps hlt hvRatio rStar xStar
    have hepsNe : eps ≠ 0 := ne_of_gt heps
    have hAPos : 0 < 4 + eps + gammaIr := by linarith
    have hANe : 4 + eps + gammaIr ≠ 0 := ne_of_gt hAPos
    have hDenPos : 0 < 2 * (2 + eps) * (gammaIr - eps) := by
      have h1 : 0 < 2 + eps := by linarith
      have h2 : 0 < gammaIr - eps := by linarith
      positivity
    have hDenNe : 2 * (2 + eps) * (gammaIr - eps) ≠ 0 := ne_of_gt hDenPos
    have hRadPos : 0 < eps * gammaIr * (4 + eps) * (gammaIr + 4) := by
      have h1 : 0 < gammaIr := by linarith
      have h2 : 0 < 4 + eps := by linarith
      have h3 : 0 < gammaIr + 4 := by linarith
      positivity
    set s : ℝ := Real.sqrt (eps * gammaIr * (4 + eps) * (gammaIr + 4))
    have hsPos : 0 < s := Real.sqrt_pos.mpr hRadPos
    have hsSq : s ^ 2 = eps * gammaIr * (4 + eps) * (gammaIr + 4) := Real.sq_sqrt (le_of_lt hRadPos)
    have hrGt1 : 1 < rStar := by
      dsimp only [rStar]
      unfold gwTwoFieldStationaryRatio
      rw [one_lt_div hDenPos]
      have hDiff : 2 * (2 + eps) * (gammaIr - eps) - (4 + eps) * gammaIr =
          eps * gammaIr - 4 * eps - 2 * eps ^ 2 := by ring
      have hDiffLtS : 2 * (2 + eps) * (gammaIr - eps) - (4 + eps) * gammaIr < s := by
        by_cases hNonneg : 0 ≤ eps * gammaIr - 4 * eps - 2 * eps ^ 2
        · rw [hDiff]
          have hSqLt : (eps * gammaIr - 4 * eps - 2 * eps ^ 2) ^ 2 < s ^ 2 := by
            rw [hsSq]
            have hExp :
                eps * gammaIr * (4 + eps) * (gammaIr + 4) -
                  (eps * gammaIr - 4 * eps - 2 * eps ^ 2) ^ 2 =
                4 * eps * (gammaIr - eps) * (gammaIr + 4 + 4 * eps + eps ^ 2) := by
              ring
            have hPos : 0 < 4 * eps * (gammaIr - eps) *
                (gammaIr + 4 + 4 * eps + eps ^ 2) := by
              have h1 : 0 < gammaIr := by linarith
              have h2 : 0 < gammaIr - eps := by linarith
              positivity
            linarith
          nlinarith
        · linarith
      linarith
    have hrPos : 0 < rStar := by linarith
    have hrNe : rStar ≠ 0 := ne_of_gt hrPos
    have hExpStar : vRatio * Real.exp (-eps * xStar) = rStar := by
      dsimp only [xStar]
      have hArg : -eps * ((1 / eps) * Real.log (vRatio / rStar)) = -Real.log (vRatio / rStar) := by
        field_simp [hepsNe]
      rw [hArg, Real.exp_neg, Real.exp_log (div_pos hvRatio hrPos)]
      field_simp [ne_of_gt hvRatio, hrNe]
    set Q : ℝ → ℝ := fun r =>
      (2 + eps) * (4 + 2 * eps) * (gammaIr - eps) * r ^ 2 -
        (4 + eps) * (4 + 2 * eps) * gammaIr * r +
        2 * gammaIr * (4 + eps)
    have hQrStar : Q rStar = 0 := by
      have hgNe : gammaIr - eps ≠ 0 := by linarith
      have h2eNe : 2 + eps ≠ 0 := by linarith
      have hFrac : Q rStar =
          (s ^ 2 - eps * gammaIr * (4 + eps) * (gammaIr + 4)) / (2 * (gammaIr - eps)) := by
        dsimp only [Q, rStar]
        unfold gwTwoFieldStationaryRatio
        change (2 + eps) * (4 + 2 * eps) * (gammaIr - eps) *
            (((4 + eps) * gammaIr + s) / (2 * (2 + eps) * (gammaIr - eps))) ^ 2 -
          (4 + eps) * (4 + 2 * eps) * gammaIr *
            (((4 + eps) * gammaIr + s) / (2 * (2 + eps) * (gammaIr - eps))) +
          2 * gammaIr * (4 + eps) =
          (s ^ 2 - eps * gammaIr * (4 + eps) * (gammaIr + 4)) / (2 * (gammaIr - eps))
        field_simp [hDenNe, hgNe, h2eNe]
        ring
      rw [hFrac, hsSq, sub_self, zero_div]
    have hQDerivStar :
        2 * (2 + eps) * (4 + 2 * eps) * (gammaIr - eps) * rStar -
          (4 + eps) * (4 + 2 * eps) * gammaIr = (4 + 2 * eps) * s := by
      dsimp only [rStar]
      unfold gwTwoFieldStationaryRatio
      change 2 * (2 + eps) * (4 + 2 * eps) * (gammaIr - eps) *
          (((4 + eps) * gammaIr + s) / (2 * (2 + eps) * (gammaIr - eps))) -
        (4 + eps) * (4 + 2 * eps) * gammaIr = (4 + 2 * eps) * s
      field_simp [hDenNe]
      ring
    have hExpDeriv : ∀ (a x : ℝ), HasDerivAt (fun t : ℝ => Real.exp (a * t)) (a * Real.exp (a * x)) x := by
      intro a x
      have h1 : HasDerivAt (fun t : ℝ => a * t) a x := by
        simpa using (hasDerivAt_id x).const_mul a
      simpa [mul_comm] using h1.exp
    have hD1Fun : deriv (gwTwoFieldWarpedPotential eps gammaIr vRatio) =
        fun x => -(1 / (4 + eps + gammaIr)) * Real.exp (-4 * x) * Q (vRatio * Real.exp (-eps * x)) := by
      funext x
      have hE := hExpDeriv (-4) x
      have hR : HasDerivAt (fun t : ℝ => vRatio * Real.exp (-eps * t))
          (-eps * (vRatio * Real.exp (-eps * x))) x := by
        have h1 := (hExpDeriv (-eps) x).const_mul vRatio
        convert h1 using 1; ring
      have hU : HasDerivAt
          (fun t : ℝ => gwTwoFieldReducedUnwarped eps gammaIr (vRatio * Real.exp (-eps * t)))
          ((2 * (4 + 2 * eps) * (gammaIr - eps) * (vRatio * Real.exp (-eps * x)) -
            2 * (4 + 2 * eps) * gammaIr) *
            (-eps * (vRatio * Real.exp (-eps * x))) / (2 * (4 + eps + gammaIr))) x := by
        unfold gwTwoFieldReducedUnwarped
        have hP1 := (hR.pow 2).const_mul ((4 + 2 * eps) * (gammaIr - eps))
        have hP2 := hR.const_mul (2 * (4 + 2 * eps) * gammaIr)
        have hNum := (hP1.sub hP2).add_const (gammaIr * (4 + eps))
        have hDiv := hNum.div_const (2 * (4 + eps + gammaIr))
        convert hDiv using 1
        ring
      have hProd : HasDerivAt (gwTwoFieldWarpedPotential eps gammaIr vRatio)
          ((-4 * Real.exp (-4 * x)) * gwTwoFieldReducedUnwarped eps gammaIr (vRatio * Real.exp (-eps * x)) +
            Real.exp (-4 * x) *
              ((2 * (4 + 2 * eps) * (gammaIr - eps) * (vRatio * Real.exp (-eps * x)) -
                2 * (4 + 2 * eps) * gammaIr) *
                (-eps * (vRatio * Real.exp (-eps * x))) / (2 * (4 + eps + gammaIr)))) x :=
        hE.mul hU
      rw [hProd.deriv]
      dsimp only [Q]
      unfold gwTwoFieldReducedUnwarped
      field_simp [hANe]
      ring
    have hD1Star : deriv (gwTwoFieldWarpedPotential eps gammaIr vRatio) xStar = 0 := by
      rw [hD1Fun]; dsimp only; rw [hExpStar, hQrStar]
      ring
    have hD2Star : deriv (deriv (gwTwoFieldWarpedPotential eps gammaIr vRatio)) xStar =
        (eps * rStar * (4 + 2 * eps) * s / (4 + eps + gammaIr)) * Real.exp (-4 * xStar) := by
      rw [hD1Fun]
      have hE : HasDerivAt (fun t : ℝ => -(1 / (4 + eps + gammaIr)) * Real.exp (-4 * t))
          ((4 / (4 + eps + gammaIr)) * Real.exp (-4 * xStar)) xStar := by
        have h1 := (hExpDeriv (-4) xStar).const_mul (-(1 / (4 + eps + gammaIr)))
        convert h1 using 1; ring
      have hR : HasDerivAt (fun t : ℝ => vRatio * Real.exp (-eps * t))
          (-eps * (vRatio * Real.exp (-eps * xStar))) xStar := by
        have h1 := (hExpDeriv (-eps) xStar).const_mul vRatio
        convert h1 using 1; ring
      have hQ : HasDerivAt (fun t : ℝ => Q (vRatio * Real.exp (-eps * t)))
          ((2 * (2 + eps) * (4 + 2 * eps) * (gammaIr - eps) * (vRatio * Real.exp (-eps * xStar)) -
            (4 + eps) * (4 + 2 * eps) * gammaIr) *
            (-eps * (vRatio * Real.exp (-eps * xStar)))) xStar := by
        dsimp only [Q]
        have hP1 := (hR.pow 2).const_mul ((2 + eps) * (4 + 2 * eps) * (gammaIr - eps))
        have hP2 := hR.const_mul ((4 + eps) * (4 + 2 * eps) * gammaIr)
        have hAll := (hP1.sub hP2).add_const (2 * gammaIr * (4 + eps))
        convert hAll using 1
        ring
      have hProd : HasDerivAt
          (fun x : ℝ => -(1 / (4 + eps + gammaIr)) * Real.exp (-4 * x) * Q (vRatio * Real.exp (-eps * x)))
          (((4 / (4 + eps + gammaIr)) * Real.exp (-4 * xStar)) * Q (vRatio * Real.exp (-eps * xStar)) +
            (-(1 / (4 + eps + gammaIr)) * Real.exp (-4 * xStar)) *
              ((2 * (2 + eps) * (4 + 2 * eps) * (gammaIr - eps) * (vRatio * Real.exp (-eps * xStar)) -
                (4 + eps) * (4 + 2 * eps) * gammaIr) *
                (-eps * (vRatio * Real.exp (-eps * xStar))))) xStar :=
        hE.mul hQ
      rw [hProd.deriv, hExpStar, hQrStar, hQDerivStar]
      field_simp [hANe]
      ring
    have hD2Pos : 0 < deriv (deriv (gwTwoFieldWarpedPotential eps gammaIr vRatio)) xStar := by
      rw [hD2Star]
      have h42 : 0 < 4 + 2 * eps := by linarith
      positivity
    exact ⟨hrGt1, hD1Star, hD2Pos⟩

private lemma gwAnomalousDim_bounds (mSqLSq eLo eHi : ℝ)
    (heLo : 0 ≤ eLo) (hLo : (2 + eLo) ^ 2 < 4 + mSqLSq) (hHi : 4 + mSqLSq < (2 + eHi) ^ 2)
    (heHi : 0 < 2 + eHi) :
    eLo < gwAnomalousDim mSqLSq ∧ gwAnomalousDim mSqLSq < eHi := by
  unfold gwAnomalousDim
  constructor
  · have h1 : 2 + eLo < Real.sqrt (4 + mSqLSq) := by
      rw [Real.lt_sqrt (by linarith)]
      exact hLo
    linarith
  · have h2 : Real.sqrt (4 + mSqLSq) < 2 + eHi := by
      rw [Real.sqrt_lt' heHi]
      exact hHi
    linarith

private lemma gwTwoFieldStationaryRatio_gamma4_bounds (eps eLo eHi rLo rHi : ℝ)
    (heLoPos : 0 < eLo) (hLo : eLo < eps) (hHi : eps < eHi) (heHiLt1 : eHi < 1)
    (hNumLo : rLo * (2 * (2 + eHi) * (4 - eHi)) <
      (4 + eLo) * 4 + Real.sqrt (32 * eLo * (4 + eLo)))
    (hNumHi : (4 + eHi) * 4 + Real.sqrt (32 * eHi * (4 + eHi)) <
      rHi * (2 * (2 + eLo) * (4 - eLo))) :
    rLo < gwTwoFieldStationaryRatio eps 4 ∧ gwTwoFieldStationaryRatio eps 4 < rHi := by
  unfold gwTwoFieldStationaryRatio
  have hepsPos : 0 < eps := by linarith
  have hDenPos : 0 < 2 * (2 + eps) * (4 - eps) := by
    have h1 : 0 < 2 + eps := by linarith
    have h2 : 0 < 4 - eps := by linarith
    positivity
  have hDenLo : 2 * (2 + eLo) * (4 - eLo) < 2 * (2 + eps) * (4 - eps) := by
    nlinarith
  have hDenHi : 2 * (2 + eps) * (4 - eps) < 2 * (2 + eHi) * (4 - eHi) := by
    nlinarith
  have hRadEq : eps * 4 * (4 + eps) * (4 + 4) = 32 * eps * (4 + eps) := by ring
  rw [hRadEq]
  have hRadLo : Real.sqrt (32 * eLo * (4 + eLo)) < Real.sqrt (32 * eps * (4 + eps)) := by
    apply Real.sqrt_lt_sqrt (by positivity)
    nlinarith
  have hRadHi : Real.sqrt (32 * eps * (4 + eps)) < Real.sqrt (32 * eHi * (4 + eHi)) := by
    apply Real.sqrt_lt_sqrt (by positivity)
    nlinarith
  have hRLoPos : 0 < rLo ∨ rLo ≤ 0 := lt_or_ge 0 rLo
  constructor
  · rw [lt_div_iff₀ hDenPos]
    have h1 : (4 + eLo) * 4 + Real.sqrt (32 * eLo * (4 + eLo)) <
        (4 + eps) * 4 + Real.sqrt (32 * eps * (4 + eps)) := by linarith
    rcases hRLoPos with hrp | hrn
    · have h2 : rLo * (2 * (2 + eps) * (4 - eps)) < rLo * (2 * (2 + eHi) * (4 - eHi)) :=
        mul_lt_mul_of_pos_left hDenHi hrp
      linarith
    · have h3 : rLo * (2 * (2 + eps) * (4 - eps)) ≤ 0 :=
        mul_nonpos_of_nonpos_of_nonneg hrn (le_of_lt hDenPos)
      have h4 : 0 < (4 + eps) * 4 + Real.sqrt (32 * eps * (4 + eps)) := by
        have hsqrt : 0 ≤ Real.sqrt (32 * eps * (4 + eps)) := Real.sqrt_nonneg _
        linarith
      linarith
  · rw [div_lt_iff₀ hDenPos]
    have h1 : (4 + eps) * 4 + Real.sqrt (32 * eps * (4 + eps)) <
        (4 + eHi) * 4 + Real.sqrt (32 * eHi * (4 + eHi)) := by linarith
    have hRHiPos : 0 < rHi := by
      have hD : 0 < 2 * (2 + eLo) * (4 - eLo) := by nlinarith
      have hN : 0 < (4 + eHi) * 4 + Real.sqrt (32 * eHi * (4 + eHi)) := by
        have hsqrt : 0 ≤ Real.sqrt (32 * eHi * (4 + eHi)) := Real.sqrt_nonneg _
        linarith
      nlinarith
    have h2 : rHi * (2 * (2 + eLo) * (4 - eLo)) < rHi * (2 * (2 + eps) * (4 - eps)) :=
      mul_lt_mul_of_pos_left hDenLo hRHiPos
    linarith

private lemma gw_quot_bracket (num eps numLo numHi epsLo epsHi targetLo targetHi : ℝ)
    (hTLoNn : 0 ≤ targetLo) (hTHiNn : 0 ≤ targetHi)
    (hNLo : numLo < num) (hNHi : num < numHi)
    (hELoPos : 0 < epsLo) (hELo : epsLo < eps) (hEHi : eps < epsHi)
    (hTLo : targetLo * (28903718 / 10000000 : ℝ) * epsHi < 3 * numLo)
    (hTHi : 3 * numHi < targetHi * (28903717 / 10000000 : ℝ) * epsLo) :
    targetLo < (3 / Real.log 18) * (num / eps) ∧ (3 / Real.log 18) * (num / eps) < targetHi := by
  have hLogs := log18_and_log52_bounds
  have hLog18Pos : 0 < Real.log 18 := by linarith [hLogs.2.1]
  have hEpsPos : 0 < eps := by linarith
  have hDenPos : 0 < Real.log 18 * eps := mul_pos hLog18Pos hEpsPos
  have hEq : (3 / Real.log 18) * (num / eps) = (3 * num) / (Real.log 18 * eps) := by ring
  rw [hEq]
  constructor
  · rw [lt_div_iff₀ hDenPos]
    have h1 : Real.log 18 * eps < (28903718 / 10000000 : ℝ) * epsHi := by
      have hA : Real.log 18 < (28903718 / 10000000 : ℝ) := hLogs.2.2.1
      nlinarith
    nlinarith
  · rw [div_lt_iff₀ hDenPos]
    have h1 : (28903717 / 10000000 : ℝ) * epsLo < Real.log 18 * eps := by
      have hA : (28903717 / 10000000 : ℝ) < Real.log 18 := hLogs.2.1
      nlinarith
    nlinarith

private lemma warped_ps_scale_16_bracket :
    (10 : ℝ) ^ 11 < warpedIrBraneScaleGeV ((4513 : ℝ) / 100) 16 ∧
    warpedIrBraneScaleGeV ((4513 : ℝ) / 100) 16 < 3 * (10 : ℝ) ^ 11 := by
  unfold warpedIrBraneScaleGeV observedPlanckMassGeV
  set w16 : ℝ := (18 : ℝ) ^ ((16 : ℝ) / 3)
  set sA : ℝ := Real.sqrt (4 * ((4513 : ℝ) / 100))
  have hwPos : 0 < w16 := Real.rpow_pos_of_pos (by norm_num) _
  have hsAPos : 0 < sA := Real.sqrt_pos.mpr (by norm_num)
  have hwCube : w16 ^ 3 = (18 : ℝ) ^ 16 := by
    dsimp only [w16]
    rw [← Real.rpow_natCast ((18 : ℝ) ^ ((16 : ℝ) / 3)) 3,
      ← Real.rpow_mul (by norm_num : (0 : ℝ) ≤ 18)]
    norm_num
  have hwLo : (4950000 : ℝ) < w16 := by
    rw [← pow_lt_pow_iff_left₀ (by norm_num : (0 : ℝ) ≤ 4950000) (le_of_lt hwPos)
      (by norm_num : 3 ≠ 0), hwCube]
    norm_num
  have hwHi : w16 < (4960000 : ℝ) := by
    rw [← pow_lt_pow_iff_left₀ (le_of_lt hwPos) (by norm_num : (0 : ℝ) ≤ 4960000)
      (by norm_num : 3 ≠ 0), hwCube]
    norm_num
  have hsALo : (134 : ℝ) / 10 < sA := by
    dsimp only [sA]; rw [Real.lt_sqrt (by norm_num)]; norm_num
  have hsAHi : sA < (135 : ℝ) / 10 := by
    dsimp only [sA]; rw [Real.sqrt_lt' (by norm_num)]; norm_num
  have hDivEq : (((122089 : ℝ) / 100000 * (10 : ℝ) ^ 19) / sA) / w16 =
      ((122089 : ℝ) / 100000 * (10 : ℝ) ^ 19) / (sA * w16) := div_div _ _ _
  rw [hDivEq]
  have hProdPos : 0 < sA * w16 := mul_pos hsAPos hwPos
  have hProdLo : ((134 : ℝ) / 10) * 4950000 < sA * w16 :=
    mul_lt_mul'' hsALo hwLo (by norm_num) (by norm_num)
  have hProdHi : sA * w16 < ((135 : ℝ) / 10) * 4960000 :=
    mul_lt_mul'' hsAHi hwHi (le_of_lt hsAPos) (le_of_lt hwPos)
  constructor
  · rw [lt_div_iff₀ hProdPos]
    have hNum : (10 : ℝ) ^ 11 * (((135 : ℝ) / 10) * 4960000) <
        (122089 : ℝ) / 100000 * (10 : ℝ) ^ 19 := by norm_num
    linarith [mul_lt_mul_of_pos_left hProdHi (by norm_num : (0 : ℝ) < (10 : ℝ) ^ 11)]
  · rw [div_lt_iff₀ hProdPos]
    have hNum : (122089 : ℝ) / 100000 * (10 : ℝ) ^ 19 <
        3 * (10 : ℝ) ^ 11 * (((134 : ℝ) / 10) * 4950000) := by norm_num
    linarith [mul_lt_mul_of_pos_left hProdLo (by norm_num : (0 : ℝ) < 3 * (10 : ℝ) ^ 11)]

private theorem gw_cusp_depth_brackets_and_ps_scale :
    (∀ mSqLSq vRatio : ℝ, 0 < mSqLSq → 1 < vRatio →
      0 < gwAnomalousDim mSqLSq ∧ 0 < gwCuspDepth mSqLSq vRatio) ∧
    ((9 : ℝ) / 2 < gwCuspDepth 1 3 ∧ gwCuspDepth 1 3 < (11 : ℝ) / 2) ∧
    ((9 : ℝ) / 2 < gwCuspDepth (3 / 4) (5 / 2) ∧ gwCuspDepth (3 / 4) (5 / 2) < (11 : ℝ) / 2) ∧
    ((31 : ℝ) / 2 < gwCuspDepth (6 / 25) (5 / 2) ∧ gwCuspDepth (6 / 25) (5 / 2) < (33 : ℝ) / 2) ∧
    ((9 : ℝ) / 2 < gwTwoFieldCuspDepth (3 / 4) 3 4 ∧
      gwTwoFieldCuspDepth (3 / 4) 3 4 < (11 : ℝ) / 2) ∧
    ((9 : ℝ) / 2 < gwTwoFieldCuspDepth (5 / 7) 3 4 ∧
      gwTwoFieldCuspDepth (5 / 7) 3 4 < (11 : ℝ) / 2) ∧
    ((31 : ℝ) / 2 < gwTwoFieldCuspDepth (1 / 5) (5 / 2) 4 ∧
      gwTwoFieldCuspDepth (1 / 5) (5 / 2) 4 < (33 : ℝ) / 2) ∧
    ((10 : ℝ) ^ 11 < warpedIrBraneScaleGeV ((4513 : ℝ) / 100) 16 ∧
      warpedIrBraneScaleGeV ((4513 : ℝ) / 100) 16 < 3 * (10 : ℝ) ^ 11) := by
  have hLogs := log18_and_log52_bounds
  have hLog18Pos : 0 < Real.log 18 := by linarith [hLogs.2.1]
  have hLog2Lo := Real.log_two_gt_d9
  have hLog2Hi := Real.log_two_lt_d9
  have hLog3Lo := Real.log_three_gt_d9
  have hLog3Hi := Real.log_three_lt_d9
  have hLog5Lo := Real.log_five_gt_d9
  have hLog5Hi := Real.log_five_lt_d9
  have hPos : ∀ mSqLSq vRatio : ℝ, 0 < mSqLSq → 1 < vRatio →
      0 < gwAnomalousDim mSqLSq ∧ 0 < gwCuspDepth mSqLSq vRatio := by
    intro mSqLSq vRatio hm hv
    have hEps : 0 < gwAnomalousDim mSqLSq := by
      unfold gwAnomalousDim
      have h1 : (2 : ℝ) < Real.sqrt (4 + mSqLSq) := by
        rw [Real.lt_sqrt (by norm_num)]; linarith
      linarith
    have hLv : 0 < Real.log vRatio := Real.log_pos hv
    refine ⟨hEps, ?_⟩
    unfold gwCuspDepth
    positivity
  -- (1) Leading (1, 3)
  have hEps1 := gwAnomalousDim_bounds 1 (236 / 1000) (237 / 1000) (by norm_num) (by norm_num) (by norm_num) (by norm_num)
  have hLead13 : (9 : ℝ) / 2 < gwCuspDepth 1 3 ∧ gwCuspDepth 1 3 < (11 : ℝ) / 2 := by
    unfold gwCuspDepth
    exact gw_quot_bracket (Real.log 3) (gwAnomalousDim 1)
      (10986122 / 10000000) (10986123 / 10000000) (236 / 1000) (237 / 1000) (9 / 2) (11 / 2)
      (by norm_num) (by norm_num) (by linarith [hLog3Lo]) (by linarith [hLog3Hi])
      (by norm_num) hEps1.1 hEps1.2 (by norm_num) (by norm_num)
  -- (2) Leading (3/4, 5/2)
  have hEps34 := gwAnomalousDim_bounds (3 / 4) (179 / 1000) (180 / 1000) (by norm_num) (by norm_num) (by norm_num) (by norm_num)
  have hLead34 : (9 : ℝ) / 2 < gwCuspDepth (3 / 4) (5 / 2) ∧ gwCuspDepth (3 / 4) (5 / 2) < (11 : ℝ) / 2 := by
    unfold gwCuspDepth
    exact gw_quot_bracket (Real.log (5 / 2)) (gwAnomalousDim (3 / 4))
      (9162907 / 10000000) (9162908 / 10000000) (179 / 1000) (180 / 1000) (9 / 2) (11 / 2)
      (by norm_num) (by norm_num) hLogs.2.2.2.2.1 hLogs.2.2.2.2.2.1
      (by norm_num) hEps34.1 hEps34.2 (by norm_num) (by norm_num)
  -- (3) Leading (6/25, 5/2)
  have hEps625 := gwAnomalousDim_bounds (6 / 25) (59 / 1000) (60 / 1000) (by norm_num) (by norm_num) (by norm_num) (by norm_num)
  have hLead625 : (31 : ℝ) / 2 < gwCuspDepth (6 / 25) (5 / 2) ∧ gwCuspDepth (6 / 25) (5 / 2) < (33 : ℝ) / 2 := by
    unfold gwCuspDepth
    exact gw_quot_bracket (Real.log (5 / 2)) (gwAnomalousDim (6 / 25))
      (9162907 / 10000000) (9162908 / 10000000) (59 / 1000) (60 / 1000) (31 / 2) (33 / 2)
      (by norm_num) (by norm_num) hLogs.2.2.2.2.1 hLogs.2.2.2.2.2.1
      (by norm_num) hEps625.1 hEps625.2 (by norm_num) (by norm_num)
  -- Helper log bounds for 5-smooth rationals 32/25, 4/3, 144/125, 75/64
  have hLog32_25_lo : (24686 / 100000 : ℝ) < Real.log ((32 : ℝ) / 25) := by
    have hEq : Real.log ((32 : ℝ) / 25) = 5 * Real.log 2 - 2 * Real.log 5 := by
      rw [Real.log_div (by norm_num) (by norm_num),
        show (32 : ℝ) = (2 : ℝ) ^ 5 by norm_num,
        show (25 : ℝ) = (5 : ℝ) ^ 2 by norm_num, Real.log_pow, Real.log_pow]
      push_cast; ring
    linarith [hEq, hLog2Lo, hLog5Hi]
  have hLog4_3_hi : Real.log ((4 : ℝ) / 3) < (28769 / 100000 : ℝ) := by
    have hEq : Real.log ((4 : ℝ) / 3) = 2 * Real.log 2 - Real.log 3 := by
      rw [Real.log_div (by norm_num) (by norm_num),
        show (4 : ℝ) = (2 : ℝ) ^ 2 by norm_num, Real.log_pow]
      push_cast; ring
    linarith [hEq, hLog2Hi, hLog3Lo]
  have hLog144_125_lo : (14149 / 100000 : ℝ) < Real.log ((144 : ℝ) / 125) := by
    have hEq : Real.log ((144 : ℝ) / 125) = 4 * Real.log 2 + 2 * Real.log 3 - 3 * Real.log 5 := by
      rw [Real.log_div (by norm_num) (by norm_num),
        show (144 : ℝ) = (2 : ℝ) ^ 4 * (3 : ℝ) ^ 2 by norm_num,
        show (125 : ℝ) = (5 : ℝ) ^ 3 by norm_num,
        Real.log_mul (by norm_num) (by norm_num), Real.log_pow, Real.log_pow, Real.log_pow]
      push_cast; ring
    linarith [hEq, hLog2Lo, hLog3Lo, hLog5Hi]
  have hLog75_64_hi : Real.log ((75 : ℝ) / 64) < (15861 / 100000 : ℝ) := by
    have hEq : Real.log ((75 : ℝ) / 64) = Real.log 3 + 2 * Real.log 5 - 6 * Real.log 2 := by
      rw [Real.log_div (by norm_num) (by norm_num),
        show (75 : ℝ) = 3 * (5 : ℝ) ^ 2 by norm_num,
        show (64 : ℝ) = (2 : ℝ) ^ 6 by norm_num,
        Real.log_mul (by norm_num) (by norm_num), Real.log_pow, Real.log_pow]
      push_cast; ring
    linarith [hEq, hLog3Hi, hLog5Hi, hLog2Lo]
  -- (4) Exact two-field GW (3/4, 3, 4)
  have hR34 : (32 : ℝ) / 25 < gwTwoFieldStationaryRatio (gwAnomalousDim (3 / 4)) 4 ∧
      gwTwoFieldStationaryRatio (gwAnomalousDim (3 / 4)) 4 < (4 : ℝ) / 3 := by
    refine gwTwoFieldStationaryRatio_gamma4_bounds (gwAnomalousDim (3 / 4))
      (179 / 1000) (180 / 1000) (32 / 25) (4 / 3) (by norm_num) hEps34.1 hEps34.2 (by norm_num) ?_ ?_
    · have hs : (489 / 100 : ℝ) < Real.sqrt (32 * (179 / 1000) * (4 + 179 / 1000)) := by
        rw [Real.lt_sqrt (by norm_num)]; norm_num
      linarith [hs]
    · have hs : Real.sqrt (32 * (180 / 1000) * (4 + 180 / 1000)) < (491 / 100 : ℝ) := by
        rw [Real.sqrt_lt' (by norm_num)]; norm_num
      linarith [hs]
  have h2f34 : (9 : ℝ) / 2 < gwTwoFieldCuspDepth (3 / 4) 3 4 ∧
      gwTwoFieldCuspDepth (3 / 4) 3 4 < (11 : ℝ) / 2 := by
    unfold gwTwoFieldCuspDepth
    dsimp only
    have hRPos : 0 < gwTwoFieldStationaryRatio (gwAnomalousDim (3 / 4)) 4 := by linarith [hR34.1]
    have hLogSplit : Real.log (3 / gwTwoFieldStationaryRatio (gwAnomalousDim (3 / 4)) 4) =
        Real.log 3 - Real.log (gwTwoFieldStationaryRatio (gwAnomalousDim (3 / 4)) 4) :=
      Real.log_div (by norm_num) (ne_of_gt hRPos)
    have hLogRLo : Real.log ((32 : ℝ) / 25) < Real.log (gwTwoFieldStationaryRatio (gwAnomalousDim (3 / 4)) 4) :=
      Real.log_lt_log (by norm_num) hR34.1
    have hLogRHi : Real.log (gwTwoFieldStationaryRatio (gwAnomalousDim (3 / 4)) 4) < Real.log ((4 : ℝ) / 3) :=
      Real.log_lt_log hRPos hR34.2
    rw [hLogSplit]
    exact gw_quot_bracket
      (Real.log 3 - Real.log (gwTwoFieldStationaryRatio (gwAnomalousDim (3 / 4)) 4))
      (gwAnomalousDim (3 / 4))
      (8109 / 10000) (8518 / 10000) (179 / 1000) (180 / 1000) (9 / 2) (11 / 2)
      (by norm_num) (by norm_num)
      (by linarith [hLog3Lo, hLog4_3_hi, hLogRHi])
      (by linarith [hLog3Hi, hLog32_25_lo, hLogRLo])
      (by norm_num) hEps34.1 hEps34.2 (by norm_num) (by norm_num)
  -- (5) Exact two-field GW (5/7, 3, 4)
  have hEps57 := gwAnomalousDim_bounds (5 / 7) (171 / 1000) (172 / 1000) (by norm_num) (by norm_num) (by norm_num) (by norm_num)
  have hR57 : (32 : ℝ) / 25 < gwTwoFieldStationaryRatio (gwAnomalousDim (5 / 7)) 4 ∧
      gwTwoFieldStationaryRatio (gwAnomalousDim (5 / 7)) 4 < (4 : ℝ) / 3 := by
    refine gwTwoFieldStationaryRatio_gamma4_bounds (gwAnomalousDim (5 / 7))
      (171 / 1000) (172 / 1000) (32 / 25) (4 / 3) (by norm_num) hEps57.1 hEps57.2 (by norm_num) ?_ ?_
    · have hs : (477 / 100 : ℝ) < Real.sqrt (32 * (171 / 1000) * (4 + 171 / 1000)) := by
        rw [Real.lt_sqrt (by norm_num)]; norm_num
      linarith [hs]
    · have hs : Real.sqrt (32 * (172 / 1000) * (4 + 172 / 1000)) < (480 / 100 : ℝ) := by
        rw [Real.sqrt_lt' (by norm_num)]; norm_num
      linarith [hs]
  have h2f57 : (9 : ℝ) / 2 < gwTwoFieldCuspDepth (5 / 7) 3 4 ∧
      gwTwoFieldCuspDepth (5 / 7) 3 4 < (11 : ℝ) / 2 := by
    unfold gwTwoFieldCuspDepth
    dsimp only
    have hRPos : 0 < gwTwoFieldStationaryRatio (gwAnomalousDim (5 / 7)) 4 := by linarith [hR57.1]
    have hLogSplit : Real.log (3 / gwTwoFieldStationaryRatio (gwAnomalousDim (5 / 7)) 4) =
        Real.log 3 - Real.log (gwTwoFieldStationaryRatio (gwAnomalousDim (5 / 7)) 4) :=
      Real.log_div (by norm_num) (ne_of_gt hRPos)
    have hLogRLo : Real.log ((32 : ℝ) / 25) < Real.log (gwTwoFieldStationaryRatio (gwAnomalousDim (5 / 7)) 4) :=
      Real.log_lt_log (by norm_num) hR57.1
    have hLogRHi : Real.log (gwTwoFieldStationaryRatio (gwAnomalousDim (5 / 7)) 4) < Real.log ((4 : ℝ) / 3) :=
      Real.log_lt_log hRPos hR57.2
    rw [hLogSplit]
    exact gw_quot_bracket
      (Real.log 3 - Real.log (gwTwoFieldStationaryRatio (gwAnomalousDim (5 / 7)) 4))
      (gwAnomalousDim (5 / 7))
      (8109 / 10000) (8518 / 10000) (171 / 1000) (172 / 1000) (9 / 2) (11 / 2)
      (by norm_num) (by norm_num)
      (by linarith [hLog3Lo, hLog4_3_hi, hLogRHi])
      (by linarith [hLog3Hi, hLog32_25_lo, hLogRLo])
      (by norm_num) hEps57.1 hEps57.2 (by norm_num) (by norm_num)
  -- (6) Exact two-field GW (1/5, 5/2, 4)
  have hEps15 := gwAnomalousDim_bounds (1 / 5) (493 / 10000) (494 / 10000) (by norm_num) (by norm_num) (by norm_num) (by norm_num)
  have hR15 : (144 : ℝ) / 125 < gwTwoFieldStationaryRatio (gwAnomalousDim (1 / 5)) 4 ∧
      gwTwoFieldStationaryRatio (gwAnomalousDim (1 / 5)) 4 < (75 : ℝ) / 64 := by
    refine gwTwoFieldStationaryRatio_gamma4_bounds (gwAnomalousDim (1 / 5))
      (493 / 10000) (494 / 10000) (144 / 125) (75 / 64) (by norm_num) hEps15.1 hEps15.2 (by norm_num) ?_ ?_
    · have hs : (252 / 100 : ℝ) < Real.sqrt (32 * (493 / 10000) * (4 + 493 / 10000)) := by
        rw [Real.lt_sqrt (by norm_num)]; norm_num
      linarith [hs]
    · have hs : Real.sqrt (32 * (494 / 10000) * (4 + 494 / 10000)) < (254 / 100 : ℝ) := by
        rw [Real.sqrt_lt' (by norm_num)]; norm_num
      linarith [hs]
  have h2f15 : (31 : ℝ) / 2 < gwTwoFieldCuspDepth (1 / 5) (5 / 2) 4 ∧
      gwTwoFieldCuspDepth (1 / 5) (5 / 2) 4 < (33 : ℝ) / 2 := by
    unfold gwTwoFieldCuspDepth
    dsimp only
    have hRPos : 0 < gwTwoFieldStationaryRatio (gwAnomalousDim (1 / 5)) 4 := by linarith [hR15.1]
    have hLogSplit : Real.log ((5 / 2 : ℝ) / gwTwoFieldStationaryRatio (gwAnomalousDim (1 / 5)) 4) =
        Real.log ((5 : ℝ) / 2) - Real.log (gwTwoFieldStationaryRatio (gwAnomalousDim (1 / 5)) 4) :=
      Real.log_div (by norm_num) (ne_of_gt hRPos)
    have hLogRLo : Real.log ((144 : ℝ) / 125) < Real.log (gwTwoFieldStationaryRatio (gwAnomalousDim (1 / 5)) 4) :=
      Real.log_lt_log (by norm_num) hR15.1
    have hLogRHi : Real.log (gwTwoFieldStationaryRatio (gwAnomalousDim (1 / 5)) 4) < Real.log ((75 : ℝ) / 64) :=
      Real.log_lt_log hRPos hR15.2
    rw [hLogSplit]
    exact gw_quot_bracket
      (Real.log ((5 : ℝ) / 2) - Real.log (gwTwoFieldStationaryRatio (gwAnomalousDim (1 / 5)) 4))
      (gwAnomalousDim (1 / 5))
      (7576 / 10000) (7749 / 10000) (493 / 10000) (494 / 10000) (31 / 2) (33 / 2)
      (by norm_num) (by norm_num)
      (by linarith [hLogs.2.2.2.2.1, hLog75_64_hi, hLogRHi])
      (by linarith [hLogs.2.2.2.2.2.1, hLog144_125_lo, hLogRLo])
      (by norm_num) hEps15.1 hEps15.2 (by norm_num) (by norm_num)
  -- (7) Pati-Salam IR brane scale at ΔD = 16: in (10^11, 3 * 10^11) GeV
  exact ⟨hPos, hLead13, hLead34, hLead625, h2f34, h2f57, h2f15, warped_ps_scale_16_bracket⟩

private theorem pure_casimir_runaway_nogo :
    (∀ c0 c4 k : ℝ, c4 ≠ 0 → 0 < k →
      (∀ y : ℝ, deriv (casimirWarpPotential c0 c4 k) y = 4 * k * c4 * Real.exp (-4 * k * y)) ∧
      (0 < c4 →
        (∀ y : ℝ, 0 < deriv (casimirWarpPotential c0 c4 k) y) ∧
        StrictMono (casimirWarpPotential c0 c4 k)) ∧
      (c4 < 0 →
        (∀ y : ℝ, deriv (casimirWarpPotential c0 c4 k) y < 0) ∧
        StrictAnti (casimirWarpPotential c0 c4 k)) ∧
      ¬ ∃ y : ℝ, deriv (casimirWarpPotential c0 c4 k) y = 0) ∧
    (∀ c4 k : ℝ, c4 ≠ 0 → 0 < k →
      (∀ y : ℝ, 0 < y →
        deriv (casimirFullPotential c4 k) y =
          4 * k * c4 * Real.exp (k * y) / (Real.exp (k * y) - 1) ^ 5) ∧
      (0 < c4 →
        (∀ y : ℝ, 0 < y → 0 < deriv (casimirFullPotential c4 k) y) ∧
        StrictMonoOn (casimirFullPotential c4 k) (Set.Ioi 0)) ∧
      (c4 < 0 →
        (∀ y : ℝ, 0 < y → deriv (casimirFullPotential c4 k) y < 0) ∧
        StrictAntiOn (casimirFullPotential c4 k) (Set.Ioi 0)) ∧
      ¬ ∃ y : ℝ, 0 < y ∧ deriv (casimirFullPotential c4 k) y = 0) := by
  constructor
  · intro c0 c4 k hc4 hk
    have hDeriv : ∀ y : ℝ,
        deriv (casimirWarpPotential c0 c4 k) y = 4 * k * c4 * Real.exp (-4 * k * y) := by
      intro y
      have hLin : HasDerivAt (fun t : ℝ => -4 * k * t) (-4 * k) y := by
        simpa using (hasDerivAt_id y).const_mul (-4 * k)
      have hExp : HasDerivAt (fun t : ℝ => Real.exp (-4 * k * t)) (-4 * k * Real.exp (-4 * k * y)) y := by
        simpa [mul_comm] using hLin.exp
      have hAll : HasDerivAt (casimirWarpPotential c0 c4 k) (4 * k * c4 * Real.exp (-4 * k * y)) y := by
        unfold casimirWarpPotential
        convert (hExp.const_mul c4).const_sub c0 using 1
        ring
      exact hAll.deriv
    have hPosBranch : 0 < c4 →
        (∀ y : ℝ, 0 < deriv (casimirWarpPotential c0 c4 k) y) ∧
        StrictMono (casimirWarpPotential c0 c4 k) := by
      intro hc4Pos
      refine ⟨fun y => by rw [hDeriv y]; positivity, fun y₁ y₂ hy => ?_⟩
      unfold casimirWarpPotential
      have hExp : Real.exp (-4 * k * y₂) < Real.exp (-4 * k * y₁) :=
        Real.exp_lt_exp.mpr (by nlinarith)
      nlinarith
    have hNegBranch : c4 < 0 →
        (∀ y : ℝ, deriv (casimirWarpPotential c0 c4 k) y < 0) ∧
        StrictAnti (casimirWarpPotential c0 c4 k) := by
      intro hc4Neg
      have hNegPos : 0 < -c4 := neg_pos.mpr hc4Neg
      refine ⟨fun y => ?_, fun y₁ y₂ hy => ?_⟩
      · rw [hDeriv y]
        have hP : 0 < 4 * k * (-c4) * Real.exp (-4 * k * y) := by positivity
        linarith
      · unfold casimirWarpPotential
        have hExp : Real.exp (-4 * k * y₂) < Real.exp (-4 * k * y₁) :=
          Real.exp_lt_exp.mpr (by nlinarith)
        nlinarith
    have hNoExt : ¬ ∃ y : ℝ, deriv (casimirWarpPotential c0 c4 k) y = 0 := by
      rintro ⟨y, hy⟩
      rcases lt_or_gt_of_ne hc4 with hc4Neg | hc4Pos
      · exact (ne_of_lt ((hNegBranch hc4Neg).1 y)) hy
      · exact (ne_of_gt ((hPosBranch hc4Pos).1 y)) hy
    exact ⟨hDeriv, hPosBranch, hNegBranch, hNoExt⟩
  · intro c4 k hc4 hk
    have hRewrite : ∀ y : ℝ, 0 < y →
        casimirFullPotential c4 k y = -c4 / (Real.exp (k * y) - 1) ^ 4 := by
      intro y hy
      unfold casimirFullPotential
      have hEkGt1 : 1 < Real.exp (k * y) := Real.one_lt_exp_iff.mpr (mul_pos hk hy)
      have hEkPos : 0 < Real.exp (k * y) := by linarith
      have hEkNe : Real.exp (k * y) ≠ 0 := ne_of_gt hEkPos
      have hSubNe : Real.exp (k * y) - 1 ≠ 0 := by linarith
      have hExp4 : Real.exp (-4 * k * y) = (Real.exp (k * y) ^ 4)⁻¹ := by
        rw [show -4 * k * y = -((4 : ℕ) * (k * y)) by push_cast; ring,
          Real.exp_neg, Real.exp_nat_mul]
      have hExp1 : Real.exp (-k * y) = (Real.exp (k * y))⁻¹ := by
        rw [show -k * y = -(k * y) by ring, Real.exp_neg]
      have hOneMinus : 1 - (Real.exp (k * y))⁻¹ = (Real.exp (k * y) - 1) / Real.exp (k * y) := by
        field_simp [hEkNe]
      have hOneMinusNe : 1 - Real.exp (-k * y) ≠ 0 := by
        rw [hExp1, hOneMinus]
        exact div_ne_zero hSubNe hEkNe
      rw [hExp4, hExp1, hOneMinus, div_pow]
      field_simp [hEkNe, hSubNe]
    have hDeriv : ∀ y : ℝ, 0 < y →
        deriv (casimirFullPotential c4 k) y =
          4 * k * c4 * Real.exp (k * y) / (Real.exp (k * y) - 1) ^ 5 := by
      intro y hy
      have hEkGt1 : 1 < Real.exp (k * y) := Real.one_lt_exp_iff.mpr (mul_pos hk hy)
      have hSubPos : 0 < Real.exp (k * y) - 1 := by linarith
      have hSubNe : Real.exp (k * y) - 1 ≠ 0 := ne_of_gt hSubPos
      have hEvEq : casimirFullPotential c4 k =ᶠ[nhds y]
          fun t : ℝ => -c4 / (Real.exp (k * t) - 1) ^ 4 := by
        filter_upwards [Ioi_mem_nhds hy] with t ht
        exact hRewrite t ht
      have hLin : HasDerivAt (fun t : ℝ => k * t) k y := by
        simpa using (hasDerivAt_id y).const_mul k
      have hExp : HasDerivAt (fun t : ℝ => Real.exp (k * t)) (k * Real.exp (k * y)) y := by
        simpa [mul_comm] using hLin.exp
      have hSub : HasDerivAt (fun t : ℝ => Real.exp (k * t) - 1) (k * Real.exp (k * y)) y :=
        hExp.sub_const 1
      have hPow : HasDerivAt (fun t : ℝ => (Real.exp (k * t) - 1) ^ 4)
          ((4 : ℕ) * (Real.exp (k * y) - 1) ^ (4 - 1) * (k * Real.exp (k * y))) y :=
        hSub.pow 4
      have hDiv : HasDerivAt (fun t : ℝ => -c4 / (Real.exp (k * t) - 1) ^ 4)
          (4 * k * c4 * Real.exp (k * y) / (Real.exp (k * y) - 1) ^ 5) y := by
        have h1 := (hasDerivAt_const y (-c4)).div hPow (pow_ne_zero 4 hSubNe)
        convert h1 using 1
        push_cast
        field_simp [hSubNe]
        ring
      rw [hEvEq.deriv_eq, hDiv.deriv]
    have hPosBranch : 0 < c4 →
        (∀ y : ℝ, 0 < y → 0 < deriv (casimirFullPotential c4 k) y) ∧
        StrictMonoOn (casimirFullPotential c4 k) (Set.Ioi 0) := by
      intro hc4Pos
      refine ⟨fun y hy => ?_, fun y₁ hy₁ y₂ hy₂ hy => ?_⟩
      · have hSubPos : 0 < Real.exp (k * y) - 1 := by
          linarith [Real.one_lt_exp_iff.mpr (mul_pos hk hy)]
        rw [hDeriv y hy]
        positivity
      · rw [hRewrite y₁ hy₁, hRewrite y₂ hy₂]
        have h1Pos : 0 < Real.exp (k * y₁) - 1 := by
          linarith [Real.one_lt_exp_iff.mpr (mul_pos hk hy₁)]
        have hLt : Real.exp (k * y₁) - 1 < Real.exp (k * y₂) - 1 := by
          linarith [Real.exp_lt_exp.mpr (mul_lt_mul_of_pos_left hy hk)]
        have hPowLt : (Real.exp (k * y₁) - 1) ^ 4 < (Real.exp (k * y₂) - 1) ^ 4 :=
          pow_lt_pow_left₀ hLt (le_of_lt h1Pos) (by norm_num)
        have hDivLt : c4 / (Real.exp (k * y₂) - 1) ^ 4 < c4 / (Real.exp (k * y₁) - 1) ^ 4 :=
          div_lt_div_of_pos_left hc4Pos (pow_pos h1Pos 4) hPowLt
        rw [neg_div, neg_div]
        linarith
    have hNegBranch : c4 < 0 →
        (∀ y : ℝ, 0 < y → deriv (casimirFullPotential c4 k) y < 0) ∧
        StrictAntiOn (casimirFullPotential c4 k) (Set.Ioi 0) := by
      intro hc4Neg
      have hNegPos : 0 < -c4 := neg_pos.mpr hc4Neg
      refine ⟨fun y hy => ?_, fun y₁ hy₁ y₂ hy₂ hy => ?_⟩
      · have hSubPos : 0 < Real.exp (k * y) - 1 := by
          linarith [Real.one_lt_exp_iff.mpr (mul_pos hk hy)]
        rw [hDeriv y hy]
        have hP : 0 < 4 * k * (-c4) * Real.exp (k * y) / (Real.exp (k * y) - 1) ^ 5 := by
          positivity
        have hEqNeg : 4 * k * c4 * Real.exp (k * y) / (Real.exp (k * y) - 1) ^ 5 =
            -(4 * k * (-c4) * Real.exp (k * y) / (Real.exp (k * y) - 1) ^ 5) := by ring
        linarith
      · rw [hRewrite y₁ hy₁, hRewrite y₂ hy₂]
        have h1Pos : 0 < Real.exp (k * y₁) - 1 := by
          linarith [Real.one_lt_exp_iff.mpr (mul_pos hk hy₁)]
        have hLt : Real.exp (k * y₁) - 1 < Real.exp (k * y₂) - 1 := by
          linarith [Real.exp_lt_exp.mpr (mul_lt_mul_of_pos_left hy hk)]
        have hPowLt : (Real.exp (k * y₁) - 1) ^ 4 < (Real.exp (k * y₂) - 1) ^ 4 :=
          pow_lt_pow_left₀ hLt (le_of_lt h1Pos) (by norm_num)
        exact div_lt_div_of_pos_left hNegPos (pow_pos h1Pos 4) hPowLt
    have hNoExt : ¬ ∃ y : ℝ, 0 < y ∧ deriv (casimirFullPotential c4 k) y = 0 := by
      rintro ⟨y, hy, h0⟩
      rcases lt_or_gt_of_ne hc4 with hc4Neg | hc4Pos
      · exact (ne_of_lt ((hNegBranch hc4Neg).1 y hy)) h0
      · exact (ne_of_gt ((hPosBranch hc4Pos).1 y hy)) h0
    exact ⟨hDeriv, hPosBranch, hNegBranch, hNoExt⟩

private lemma bpst_reduced_planck_shift :
    (observedDarkEnergyDensityGeV4 / reducedPlanckMassGeV ^ 4) /
      (observedDarkEnergyDensityGeV4 / observedPlanckMassGeV ^ 4) = (8 * Real.pi) ^ 2 ∧
    (600 : ℝ) < (8 * Real.pi) ^ 2 ∧
    (8 * Real.pi) ^ 2 < (640 : ℝ) ∧
    (900 : ℝ) <
      (observedDarkEnergyDensityGeV4 / reducedPlanckMassGeV ^ 4) /
        Real.exp (-bpstInstantonAction ((4513 : ℝ) / 100)) := by
  have hLogs := log18_and_log52_bounds
  have hPiLo : (31415 : ℝ) / 10000 < Real.pi := by linarith [Real.pi_gt_d4]
  have hPiHi : Real.pi < (31416 : ℝ) / 10000 := by linarith [Real.pi_lt_d4]
  have hLog2Lo := Real.log_two_gt_d9
  have hLog2Hi := Real.log_two_lt_d9
  have hLog3Lo := Real.log_three_gt_d9
  have hLog3Hi := Real.log_three_lt_d9
  have hLog5Lo := Real.log_five_gt_d9
  set rhoRatio : ℝ := observedDarkEnergyDensityGeV4 / observedPlanckMassGeV ^ 4
  have hRhoPos : 0 < rhoRatio := by
    dsimp only [rhoRatio]
    unfold observedDarkEnergyDensityGeV4 observedPlanckMassGeV
    positivity
  have hRhoLoTight : ((10 : ℝ) / 9) * (10 : ℝ) ^ (-123 : ℤ) < rhoRatio := by
    dsimp only [rhoRatio]
    unfold observedDarkEnergyDensityGeV4 observedPlanckMassGeV
    rw [lt_div_iff₀ (by positivity)]
    norm_num
  have hLog109 : Real.log ((10 : ℝ) / 9) = Real.log 2 + Real.log 5 - 2 * Real.log 3 := by
    rw [Real.log_div (by norm_num) (by norm_num),
      show (10 : ℝ) = 2 * 5 by norm_num,
      show (9 : ℝ) = (3 : ℝ) ^ 2 by norm_num,
      Real.log_mul (by norm_num) (by norm_num), Real.log_pow]
    push_cast; ring
  have hLog32 : Real.log ((3 : ℝ) / 2) = Real.log 3 - Real.log 2 :=
    Real.log_div (by norm_num) (by norm_num)
  have hLogRhoLoTight : Real.log ((10 : ℝ) / 9) - 123 * Real.log 10 < Real.log rhoRatio := by
    have h1 := Real.log_lt_log (by positivity) hRhoLoTight
    rw [Real.log_mul (by norm_num) (by positivity), Real.log_zpow,
      show ((-123 : ℤ) : ℝ) = -123 by norm_num] at h1
    linarith
  have hRatGt32 : (3 : ℝ) / 2 < rhoRatio / Real.exp (-bpstInstantonAction ((4513 : ℝ) / 100)) := by
    rw [Real.exp_neg, div_inv_eq_mul]
    have hLogLt : Real.log ((3 : ℝ) / 2) <
        Real.log (rhoRatio * Real.exp (bpstInstantonAction ((4513 : ℝ) / 100))) := by
      rw [Real.log_mul (ne_of_gt hRhoPos) (ne_of_gt (Real.exp_pos _)), Real.log_exp]
      unfold bpstInstantonAction
      linarith [hLogs.2.2.2.2.2.2.2]
    have hE := Real.exp_lt_exp.mpr hLogLt
    rwa [Real.exp_log (by norm_num), Real.exp_log (mul_pos hRhoPos (Real.exp_pos _))] at hE
  have hRedScaleEq : (observedDarkEnergyDensityGeV4 / reducedPlanckMassGeV ^ 4) / rhoRatio =
      (8 * Real.pi) ^ 2 := by
    dsimp only [rhoRatio]
    unfold reducedPlanckMassGeV
    have h8PiPos : (0 : ℝ) < 8 * Real.pi := by positivity
    have hSq4 : (Real.sqrt (8 * Real.pi)) ^ 4 = (8 * Real.pi) ^ 2 := by
      calc
        (Real.sqrt (8 * Real.pi)) ^ 4 = ((Real.sqrt (8 * Real.pi)) ^ 2) ^ 2 := by ring
        _ = (8 * Real.pi) ^ 2 := by rw [Real.sq_sqrt (le_of_lt h8PiPos)]
    have hMPlNe : observedPlanckMassGeV ≠ 0 := by
      unfold observedPlanckMassGeV; positivity
    have hRhoDeNe : observedDarkEnergyDensityGeV4 ≠ 0 := by
      unfold observedDarkEnergyDensityGeV4; positivity
    have h8PiNe : (8 * Real.pi) ≠ 0 := ne_of_gt h8PiPos
    rw [div_pow, hSq4]
    field_simp [hMPlNe, hRhoDeNe, h8PiNe]
  have h8PiSqLo : (600 : ℝ) < (8 * Real.pi) ^ 2 := by
    have h1 : (8 * ((31415 : ℝ) / 10000)) * (8 * ((31415 : ℝ) / 10000)) <
        (8 * Real.pi) * (8 * Real.pi) :=
      mul_lt_mul'' (by linarith) (by linarith) (by norm_num) (by norm_num)
    rw [← sq] at h1
    linarith [show (600 : ℝ) < (8 * ((31415 : ℝ) / 10000)) * (8 * ((31415 : ℝ) / 10000)) by norm_num]
  have h8PiSqHi : (8 * Real.pi) ^ 2 < (640 : ℝ) := by
    have h1 : (8 * Real.pi) * (8 * Real.pi) <
        (8 * ((31416 : ℝ) / 10000)) * (8 * ((31416 : ℝ) / 10000)) :=
      mul_lt_mul'' (by linarith) (by linarith) (by positivity) (by positivity)
    rw [← sq] at h1
    linarith [show (8 * ((31416 : ℝ) / 10000)) * (8 * ((31416 : ℝ) / 10000)) < (640 : ℝ) by norm_num]
  have hRedRatGt900 : (900 : ℝ) <
      (observedDarkEnergyDensityGeV4 / reducedPlanckMassGeV ^ 4) /
        Real.exp (-bpstInstantonAction ((4513 : ℝ) / 100)) := by
    have hFactor : (observedDarkEnergyDensityGeV4 / reducedPlanckMassGeV ^ 4) /
        Real.exp (-bpstInstantonAction ((4513 : ℝ) / 100)) =
        (rhoRatio / Real.exp (-bpstInstantonAction ((4513 : ℝ) / 100))) * (8 * Real.pi) ^ 2 := by
      have h1 : observedDarkEnergyDensityGeV4 / reducedPlanckMassGeV ^ 4 =
          rhoRatio * (8 * Real.pi) ^ 2 := by
        have hEq := (div_eq_iff (ne_of_gt hRhoPos)).mp hRedScaleEq
        rw [mul_comm] at hEq
        exact hEq
      rw [h1, mul_div_right_comm]
    rw [hFactor]
    have hMul : ((3 : ℝ) / 2) * (600 : ℝ) <
        (rhoRatio / Real.exp (-bpstInstantonAction ((4513 : ℝ) / 100))) * (8 * Real.pi) ^ 2 :=
      mul_lt_mul'' hRatGt32 h8PiSqLo (by norm_num) (by norm_num)
    linarith
  exact ⟨hRedScaleEq, h8PiSqLo, h8PiSqHi, hRedRatGt900⟩

private theorem bpst_instanton_depth_and_sensitivity :
    ((98 : ℝ) < bpstInstantonCuspDepth ((4513 : ℝ) / 100) ∧
     bpstInstantonCuspDepth ((4513 : ℝ) / 100) < (982 : ℝ) / 10 ∧
     (18 : ℝ) ^ 98 < Real.exp (bpstInstantonAction ((4513 : ℝ) / 100)) ∧
     Real.exp (bpstInstantonAction ((4513 : ℝ) / 100)) < (18 : ℝ) ^ 99 ∧
     (1 : ℝ) / 2 <
       (observedDarkEnergyDensityGeV4 / observedPlanckMassGeV ^ 4) /
         Real.exp (-bpstInstantonAction ((4513 : ℝ) / 100)) ∧
     (observedDarkEnergyDensityGeV4 / observedPlanckMassGeV ^ 4) /
       Real.exp (-bpstInstantonAction ((4513 : ℝ) / 100)) < 2) ∧
    ((observedDarkEnergyDensityGeV4 / reducedPlanckMassGeV ^ 4) /
        (observedDarkEnergyDensityGeV4 / observedPlanckMassGeV ^ 4) = (8 * Real.pi) ^ 2 ∧
     (600 : ℝ) < (8 * Real.pi) ^ 2 ∧
     (8 * Real.pi) ^ 2 < (640 : ℝ) ∧
     (900 : ℝ) <
       (observedDarkEnergyDensityGeV4 / reducedPlanckMassGeV ^ 4) /
         Real.exp (-bpstInstantonAction ((4513 : ℝ) / 100))) ∧
    ((52 : ℝ) < bpstInstantonCuspDepth ((243 : ℝ) / 10) ∧
     bpstInstantonCuspDepth ((243 : ℝ) / 10) < (535 : ℝ) / 10 ∧
     (10 : ℝ) ^ 55 * (observedDarkEnergyDensityGeV4 / observedPlanckMassGeV ^ 4) <
       Real.exp (-bpstInstantonAction ((243 : ℝ) / 10))) ∧
    ((∀ alpha : ℝ,
       Real.exp (-bpstInstantonAction (alpha - 1)) / Real.exp (-bpstInstantonAction alpha) =
         Real.exp (2 * Real.pi)) ∧
     (500 : ℝ) < Real.exp (2 * Real.pi) ∧
     Real.exp (2 * Real.pi) < (540 : ℝ)) := by
  have hLogs := log18_and_log52_bounds
  have hLog18Pos : 0 < Real.log 18 := by linarith [hLogs.2.1]
  have hPiLo : (31415 : ℝ) / 10000 < Real.pi := by linarith [Real.pi_gt_d4]
  have hPiHi : Real.pi < (31416 : ℝ) / 10000 := by linarith [Real.pi_lt_d4]
  have hLog2Lo := Real.log_two_gt_d9
  have hLog2Hi := Real.log_two_lt_d9
  have hLog3Lo := Real.log_three_gt_d9
  have hLog3Hi := Real.log_three_lt_d9
  have hLog5Lo := Real.log_five_gt_d9
  have hLog5Hi := Real.log_five_lt_d9
  -- (1) M_96 Pati-Salam D_inst in (98, 98.2)
  have hDpsLo : (98 : ℝ) < bpstInstantonCuspDepth ((4513 : ℝ) / 100) := by
    unfold bpstInstantonCuspDepth bpstInstantonAction
    rw [lt_div_iff₀ hLog18Pos]
    have h1 : (98 : ℝ) * Real.log 18 < (98 : ℝ) * (28903718 / 10000000 : ℝ) := by
      linarith [hLogs.2.2.1]
    have h2 : (98 : ℝ) * (28903718 / 10000000 : ℝ) < 2 * ((31415 : ℝ) / 10000) * ((4513 : ℝ) / 100) := by
      norm_num
    nlinarith
  have hDpsHi : bpstInstantonCuspDepth ((4513 : ℝ) / 100) < (982 : ℝ) / 10 := by
    unfold bpstInstantonCuspDepth bpstInstantonAction
    rw [div_lt_iff₀ hLog18Pos]
    have h1 : 2 * ((31416 : ℝ) / 10000) * ((4513 : ℝ) / 100) <
        ((982 : ℝ) / 10) * (28903717 / 10000000 : ℝ) := by norm_num
    have h2 : ((982 : ℝ) / 10) * (28903717 / 10000000 : ℝ) < ((982 : ℝ) / 10) * Real.log 18 := by
      linarith [hLogs.2.1]
    nlinarith
  have h18_98 : (18 : ℝ) ^ 98 < Real.exp (bpstInstantonAction ((4513 : ℝ) / 100)) := by
    have hLog : Real.log ((18 : ℝ) ^ 98) < bpstInstantonAction ((4513 : ℝ) / 100) := by
      rw [Real.log_pow]
      push_cast
      have h1 := (lt_div_iff₀ hLog18Pos).mp hDpsLo
      linarith
    have hE := Real.exp_lt_exp.mpr hLog
    rwa [Real.exp_log (by positivity)] at hE
  have h18_99 : Real.exp (bpstInstantonAction ((4513 : ℝ) / 100)) < (18 : ℝ) ^ 99 := by
    have hLog : bpstInstantonAction ((4513 : ℝ) / 100) < Real.log ((18 : ℝ) ^ 99) := by
      rw [Real.log_pow]
      push_cast
      have h1 := (div_lt_iff₀ hLog18Pos).mp hDpsHi
      linarith
    have hE := Real.exp_lt_exp.mpr hLog
    rwa [Real.exp_log (by positivity)] at hE
  -- Anchor bracket: 10^(-123) < ρ_Λ / M_Pl^4 < (6/5) * 10^(-123)
  set rhoRatio : ℝ := observedDarkEnergyDensityGeV4 / observedPlanckMassGeV ^ 4
  have hRhoPos : 0 < rhoRatio := by
    dsimp only [rhoRatio]
    unfold observedDarkEnergyDensityGeV4 observedPlanckMassGeV
    positivity
  have hRhoLo : (10 : ℝ) ^ (-123 : ℤ) < rhoRatio := by
    dsimp only [rhoRatio]
    unfold observedDarkEnergyDensityGeV4 observedPlanckMassGeV
    rw [lt_div_iff₀ (by positivity)]
    norm_num
  have hRhoHi : rhoRatio < ((6 : ℝ) / 5) * (10 : ℝ) ^ (-123 : ℤ) := by
    dsimp only [rhoRatio]
    unfold observedDarkEnergyDensityGeV4 observedPlanckMassGeV
    rw [div_lt_iff₀ (by positivity)]
    norm_num
  have hLog65 : Real.log ((6 : ℝ) / 5) = Real.log 2 + Real.log 3 - Real.log 5 := by
    rw [Real.log_div (by norm_num) (by norm_num),
      show (6 : ℝ) = 2 * 3 by norm_num, Real.log_mul (by norm_num) (by norm_num)]
  have hLogRhoLo : -123 * Real.log 10 < Real.log rhoRatio := by
    have h1 := Real.log_lt_log (by positivity) hRhoLo
    rwa [Real.log_zpow, show ((-123 : ℤ) : ℝ) = -123 by norm_num] at h1
  have hLogRhoHi : Real.log rhoRatio < Real.log ((6 : ℝ) / 5) - 123 * Real.log 10 := by
    have h1 := Real.log_lt_log hRhoPos hRhoHi
    rw [Real.log_mul (by norm_num) (by positivity), Real.log_zpow,
      show ((-123 : ℤ) : ℝ) = -123 by norm_num] at h1
    linarith
  have hRatLo : (1 : ℝ) / 2 < rhoRatio / Real.exp (-bpstInstantonAction ((4513 : ℝ) / 100)) := by
    rw [Real.exp_neg, div_inv_eq_mul]
    have hLogLt : Real.log ((1 : ℝ) / 2) <
        Real.log (rhoRatio * Real.exp (bpstInstantonAction ((4513 : ℝ) / 100))) := by
      rw [Real.log_mul (ne_of_gt hRhoPos) (ne_of_gt (Real.exp_pos _)), Real.log_exp,
        one_div, Real.log_inv]
      unfold bpstInstantonAction
      linarith [hLogs.2.2.2.2.2.2.2]
    have hE := Real.exp_lt_exp.mpr hLogLt
    rwa [Real.exp_log (by norm_num), Real.exp_log (mul_pos hRhoPos (Real.exp_pos _))] at hE
  have hRatHi : rhoRatio / Real.exp (-bpstInstantonAction ((4513 : ℝ) / 100)) < 2 := by
    rw [Real.exp_neg, div_inv_eq_mul]
    have hLogLt : Real.log (rhoRatio * Real.exp (bpstInstantonAction ((4513 : ℝ) / 100))) <
        Real.log 2 := by
      rw [Real.log_mul (ne_of_gt hRhoPos) (ne_of_gt (Real.exp_pos _)), Real.log_exp]
      unfold bpstInstantonAction
      linarith [hLogs.2.2.2.2.2.2.1]
    have hE := Real.exp_lt_exp.mpr hLogLt
    rwa [Real.exp_log (mul_pos hRhoPos (Real.exp_pos _)), Real.exp_log (by norm_num)] at hE
  -- (2) SUSY SU(5) contrast at alpha_GUT^-1 = 24.3
  have hDsusyLo : (52 : ℝ) < bpstInstantonCuspDepth ((243 : ℝ) / 10) := by
    unfold bpstInstantonCuspDepth bpstInstantonAction
    rw [lt_div_iff₀ hLog18Pos]
    have h1 : (52 : ℝ) * Real.log 18 < (52 : ℝ) * (28903718 / 10000000 : ℝ) := by
      linarith [hLogs.2.2.1]
    have h2 : (52 : ℝ) * (28903718 / 10000000 : ℝ) < 2 * ((31415 : ℝ) / 10000) * ((243 : ℝ) / 10) := by
      norm_num
    nlinarith
  have hDsusyHi : bpstInstantonCuspDepth ((243 : ℝ) / 10) < (535 : ℝ) / 10 := by
    unfold bpstInstantonCuspDepth bpstInstantonAction
    rw [div_lt_iff₀ hLog18Pos]
    have h1 : 2 * ((31416 : ℝ) / 10000) * ((243 : ℝ) / 10) <
        ((535 : ℝ) / 10) * (28903717 / 10000000 : ℝ) := by norm_num
    have h2 : ((535 : ℝ) / 10) * (28903717 / 10000000 : ℝ) < ((535 : ℝ) / 10) * Real.log 18 := by
      linarith [hLogs.2.1]
    nlinarith
  have hSusyOvershoot :
      (10 : ℝ) ^ 55 * rhoRatio < Real.exp (-bpstInstantonAction ((243 : ℝ) / 10)) := by
    have hLogLt : Real.log ((10 : ℝ) ^ 55 * rhoRatio) < -bpstInstantonAction ((243 : ℝ) / 10) := by
      rw [Real.log_mul (by positivity) (ne_of_gt hRhoPos), Real.log_pow]
      push_cast
      unfold bpstInstantonAction
      linarith [hLogs.2.2.2.2.2.2.1]
    have hE := Real.exp_lt_exp.mpr hLogLt
    rwa [Real.exp_log (by positivity)] at hE
  -- (3) Exact sensitivity factor exp(2π) ∈ (500, 540)
  have hSensEq : ∀ alpha : ℝ,
      Real.exp (-bpstInstantonAction (alpha - 1)) / Real.exp (-bpstInstantonAction alpha) =
        Real.exp (2 * Real.pi) := by
    intro alpha
    rw [← Real.exp_sub]
    unfold bpstInstantonAction
    congr 1
    ring
  have hExp2PiLo : (500 : ℝ) < Real.exp (2 * Real.pi) := by
    have hLog500 : Real.log 500 = 2 * Real.log 2 + 3 * Real.log 5 := by
      rw [show (500 : ℝ) = (2 : ℝ) ^ 2 * (5 : ℝ) ^ 3 by norm_num,
        Real.log_mul (by norm_num) (by norm_num), Real.log_pow, Real.log_pow]
      push_cast; ring
    have hLt : Real.log 500 < 2 * Real.pi := by linarith
    have hE := Real.exp_lt_exp.mpr hLt
    rwa [Real.exp_log (by norm_num)] at hE
  have hExp2PiHi : Real.exp (2 * Real.pi) < (540 : ℝ) := by
    have hLog540 : Real.log 540 = 2 * Real.log 2 + 3 * Real.log 3 + Real.log 5 := by
      rw [show (540 : ℝ) = ((2 : ℝ) ^ 2 * (3 : ℝ) ^ 3) * 5 by norm_num,
        Real.log_mul (by norm_num) (by norm_num), Real.log_mul (by norm_num) (by norm_num),
        Real.log_pow, Real.log_pow]
      push_cast; ring
    have hLt : 2 * Real.pi < Real.log 540 := by linarith
    have hE := Real.exp_lt_exp.mpr hLt
    rwa [Real.exp_log (by norm_num)] at hE
  exact ⟨⟨hDpsLo, hDpsHi, h18_98, h18_99, hRatLo, hRatHi⟩,
    bpst_reduced_planck_shift,
    ⟨hDsusyLo, hDsusyHi, hSusyOvershoot⟩,
    ⟨hSensEq, hExp2PiLo, hExp2PiHi⟩⟩

/--
Scope: Formalizes Goldberger-Wise warped `{3,4,3,4}` cusp stabilization, the pure 5D Casimir
runaway no-go theorem (for both attractive and repulsive signs), and the `M₉₆` Pati-Salam BPST
instanton horizon-depth bracket, full-vs-reduced Planck mass shift, and exponential sensitivity:
1. Exact Goldberger-Wise stationary point, strict global minimum, and positive second derivative for
   both the unwarped leading quadratic toy potential `gwEffectivePotential`
   (`ε (v_IR - v_UV e^{-ε x})²`) and the warped single-field potential `gwWarpedPotential`
   (`e^{-4 x} (v_IR - v_UV e^{-ε x})²`) at `x_* = (1 / ε) ln(v_UV / v_IR)`, together with exact
   analytical `χ`-elimination and warped stationary root `r_*(ε, γ_IR) > 1` (`deriv = 0`,
   `deriv² > 0`) for the finite-`γ_IR` two-field GW warped potential `gwTwoFieldWarpedPotential`;
2. Exact natural `O(1)` integer cusp-depth brackets:
   - Exact finite-`γ_IR` (`γ_IR = 4`) two-field GW: `ΔD = 5` at `(m² L², v) = (3/4, 3)` and
     `(5/7, 3)` (both in `(4.5, 5.5)`), and Pati-Salam IR brane `ΔD = 16` at `(1/5, 5/2)` (in
     `(15.5, 16.5)`), landing `warpedIrBraneScaleGeV (4513/100) 16 ∈ (10¹¹, 3 × 10¹¹) GeV`
     relative to the full Planck mass `observedPlanckMassGeV = M_{Pl,full} = G_N^{-1/2}`;
   - Leading GW formula `gwCuspDepth`: positive for all `m² L² > 0`, `vRatio > 1`, bracketing
     `ΔD = 5` at `(1, 3)` and `(3/4, 5/2)` and `ΔD = 16` at `(6/25, 5/2)`;
3. Pure 5D Casimir runaway no-go theorem for ANY nonzero Casimir coefficient `c4 ≠ 0` on both
   `casimirWarpPotential` (all `y : ℝ`) and `casimirFullPotential` (all `y > 0`): `c4 > 0` gives
   strict monotonicity (attractive collapse), `c4 < 0` gives strict antitonicity (repulsive
   decompactification), and zero interior extrema exist for either sign;
4. Exact `M₉₆` Pati-Salam BPST instanton horizon-depth bracket relative to the **full** Planck
   mass `M_{Pl,full} = G_N^{-1/2}` (`98 < D_inst(45.13) < 98.2`, `18⁹⁸ < e^{2π · 45.13} < 18⁹⁹`,
   `(ρ_Λ / M_{Pl,full}⁴) / e^{-2π · 45.13} ∈ (1/2, 2)`), exact reduced-Planck-mass shift
   `M_{Pl,red} = M_{Pl,full} / √(8π)` multiplying the dimensionless ratio by
   `(8π)² ∈ (600, 640)` (`≈ 632×`, pushing `(ρ_Λ / M_{Pl,red}⁴) / e^{-2π · 45.13} > 900`),
   contrast against SUSY `SU(5)` (`α_GUT⁻¹ = 24.3`, `52 < D_inst < 53.5`, overshooting
   `ρ_Λ / M_{Pl,full}⁴` by `> 10⁵⁵`), and exact sensitivity identity
   `e^{-S(α - 1)} / e^{-S(α)} = e^{2π} ∈ (500, 540)`.

Does not prove:
- Derivation of the 5D `AdS₅` bulk lift of 4D `ℍ⁴` horosphere scaling `18^{D/3}` (taken as an
  input ansatz), full numerical two-field `(D, χ)` Goldberger-Wise + Casimir minimization with
  finite `e^{-2νx}`, radion mass eigenvalue extraction, or 2-loop SM + portal RGE Higgs stability
  integration (`m_rad = 1.11 × 10¹⁰ GeV`, `λ_eff = +0.0140`, `m_H = 125.20 GeV`);
- Choice of UV prefactor or instanton determinant: the `(1/2, 2)` bracket uses the full Planck
  mass `M_{Pl,full} = G_N^{-1/2}` (with `2.51 × 10⁻⁴⁷ GeV⁴`, differing by `~2%` from
  `2.56 × 10⁻⁴⁷ GeV⁴` in the companion TS lab; both keep the full-`M_Pl` ratio in `(1/2, 2)`),
  whereas reduced `M_{Pl,red}` shifts by `(8π)² ≈ 632×`, `Λ_UV⁴` suppresses by
  `(4 α_GUT⁻¹)² ≈ 3.3 × 10⁴×` (`M_GUT⁴` by `~10¹³×`), and neither the 1-loop instanton
  fluctuation determinant / zero-mode prefactor nor gaugino-condensate `e^{-2 S / b₀}` versus
  `e^{-S}` scaling is derived;
- Cancellation of perturbative UV Planck-brane, electroweak, or QCD vacuum energy prior to any
  BPST instanton contribution, or unique selection of `D_Λ ∈ {97, 98}` from the `M₆₄₀` flux grid.
-/
theorem thm_qmgw_goldberger_wise_cusp_stabilization_and_bpst_instanton_depth :
    -- (1) Exact Goldberger-Wise leading, warped, and finite-gamma_IR two-field stationary points & brackets
    ((∀ eps vUV vIR : ℝ, 0 < eps → 0 < vUV → 0 < vIR →
        let xStar := (1 / eps) * Real.log (vUV / vIR)
        gwEffectivePotential eps vUV vIR xStar = 0 ∧
        (∀ x : ℝ, 0 ≤ gwEffectivePotential eps vUV vIR x) ∧
        (∀ x : ℝ, x ≠ xStar → 0 < gwEffectivePotential eps vUV vIR x) ∧
        deriv (gwEffectivePotential eps vUV vIR) xStar = 0 ∧
        deriv (deriv (gwEffectivePotential eps vUV vIR)) xStar = 2 * eps ^ 3 * vIR ^ 2 ∧
        0 < deriv (deriv (gwEffectivePotential eps vUV vIR)) xStar ∧
        gwWarpedPotential eps vUV vIR xStar = 0 ∧
        (∀ x : ℝ, 0 ≤ gwWarpedPotential eps vUV vIR x) ∧
        (∀ x : ℝ, x ≠ xStar → 0 < gwWarpedPotential eps vUV vIR x) ∧
        deriv (gwWarpedPotential eps vUV vIR) xStar = 0 ∧
        deriv (deriv (gwWarpedPotential eps vUV vIR)) xStar =
          2 * Real.exp (-4 * xStar) * eps ^ 2 * vIR ^ 2 ∧
        0 < deriv (deriv (gwWarpedPotential eps vUV vIR)) xStar) ∧
     ((∀ eps gammaIr r chi : ℝ, 0 < eps → eps < gammaIr →
         gwTwoFieldUnwarped eps gammaIr r chi =
           gwTwoFieldReducedUnwarped eps gammaIr r +
             ((4 + eps + gammaIr) / 2) * (chi - gwTwoFieldChiMin eps gammaIr r) ^ 2 ∧
         gwTwoFieldReducedUnwarped eps gammaIr r ≤ gwTwoFieldUnwarped eps gammaIr r chi ∧
         gwTwoFieldUnwarped eps gammaIr r (gwTwoFieldChiMin eps gammaIr r) =
           gwTwoFieldReducedUnwarped eps gammaIr r) ∧
      (∀ eps gammaIr vRatio : ℝ, 0 < eps → eps < gammaIr → 0 < vRatio →
         let rStar := gwTwoFieldStationaryRatio eps gammaIr
         let xStar := (1 / eps) * Real.log (vRatio / rStar)
         1 < rStar ∧
         deriv (gwTwoFieldWarpedPotential eps gammaIr vRatio) xStar = 0 ∧
         0 < deriv (deriv (gwTwoFieldWarpedPotential eps gammaIr vRatio)) xStar)) ∧
     ((∀ mSqLSq vRatio : ℝ, 0 < mSqLSq → 1 < vRatio →
         0 < gwAnomalousDim mSqLSq ∧ 0 < gwCuspDepth mSqLSq vRatio) ∧
      ((9 : ℝ) / 2 < gwCuspDepth 1 3 ∧ gwCuspDepth 1 3 < (11 : ℝ) / 2) ∧
      ((9 : ℝ) / 2 < gwCuspDepth (3 / 4) (5 / 2) ∧ gwCuspDepth (3 / 4) (5 / 2) < (11 : ℝ) / 2) ∧
      ((31 : ℝ) / 2 < gwCuspDepth (6 / 25) (5 / 2) ∧ gwCuspDepth (6 / 25) (5 / 2) < (33 : ℝ) / 2) ∧
      ((9 : ℝ) / 2 < gwTwoFieldCuspDepth (3 / 4) 3 4 ∧
        gwTwoFieldCuspDepth (3 / 4) 3 4 < (11 : ℝ) / 2) ∧
      ((9 : ℝ) / 2 < gwTwoFieldCuspDepth (5 / 7) 3 4 ∧
        gwTwoFieldCuspDepth (5 / 7) 3 4 < (11 : ℝ) / 2) ∧
      ((31 : ℝ) / 2 < gwTwoFieldCuspDepth (1 / 5) (5 / 2) 4 ∧
        gwTwoFieldCuspDepth (1 / 5) (5 / 2) 4 < (33 : ℝ) / 2) ∧
      ((10 : ℝ) ^ 11 < warpedIrBraneScaleGeV ((4513 : ℝ) / 100) 16 ∧
        warpedIrBraneScaleGeV ((4513 : ℝ) / 100) 16 < 3 * (10 : ℝ) ^ 11))) ∧
    -- (2) Exact pure 5D Casimir runaway no-go theorem (zero interior extrema for any nonzero c4)
    ((∀ c0 c4 k : ℝ, c4 ≠ 0 → 0 < k →
        (∀ y : ℝ, deriv (casimirWarpPotential c0 c4 k) y = 4 * k * c4 * Real.exp (-4 * k * y)) ∧
        (0 < c4 →
          (∀ y : ℝ, 0 < deriv (casimirWarpPotential c0 c4 k) y) ∧
          StrictMono (casimirWarpPotential c0 c4 k)) ∧
        (c4 < 0 →
          (∀ y : ℝ, deriv (casimirWarpPotential c0 c4 k) y < 0) ∧
          StrictAnti (casimirWarpPotential c0 c4 k)) ∧
        ¬ ∃ y : ℝ, deriv (casimirWarpPotential c0 c4 k) y = 0) ∧
     (∀ c4 k : ℝ, c4 ≠ 0 → 0 < k →
        (∀ y : ℝ, 0 < y →
          deriv (casimirFullPotential c4 k) y =
            4 * k * c4 * Real.exp (k * y) / (Real.exp (k * y) - 1) ^ 5) ∧
        (0 < c4 →
          (∀ y : ℝ, 0 < y → 0 < deriv (casimirFullPotential c4 k) y) ∧
          StrictMonoOn (casimirFullPotential c4 k) (Set.Ioi 0)) ∧
        (c4 < 0 →
          (∀ y : ℝ, 0 < y → deriv (casimirFullPotential c4 k) y < 0) ∧
          StrictAntiOn (casimirFullPotential c4 k) (Set.Ioi 0)) ∧
        ¬ ∃ y : ℝ, 0 < y ∧ deriv (casimirFullPotential c4 k) y = 0)) ∧
    -- (3) Exact M_96 Pati-Salam BPST instanton depth (full M_Pl), reduced M_Pl 632x shift, SUSY SU(5) contrast, and sensitivity
    (((98 : ℝ) < bpstInstantonCuspDepth ((4513 : ℝ) / 100) ∧
      bpstInstantonCuspDepth ((4513 : ℝ) / 100) < (982 : ℝ) / 10 ∧
      (18 : ℝ) ^ 98 < Real.exp (bpstInstantonAction ((4513 : ℝ) / 100)) ∧
      Real.exp (bpstInstantonAction ((4513 : ℝ) / 100)) < (18 : ℝ) ^ 99 ∧
      (1 : ℝ) / 2 <
        (observedDarkEnergyDensityGeV4 / observedPlanckMassGeV ^ 4) /
          Real.exp (-bpstInstantonAction ((4513 : ℝ) / 100)) ∧
      (observedDarkEnergyDensityGeV4 / observedPlanckMassGeV ^ 4) /
        Real.exp (-bpstInstantonAction ((4513 : ℝ) / 100)) < 2) ∧
     ((observedDarkEnergyDensityGeV4 / reducedPlanckMassGeV ^ 4) /
         (observedDarkEnergyDensityGeV4 / observedPlanckMassGeV ^ 4) = (8 * Real.pi) ^ 2 ∧
      (600 : ℝ) < (8 * Real.pi) ^ 2 ∧
      (8 * Real.pi) ^ 2 < (640 : ℝ) ∧
      (900 : ℝ) <
        (observedDarkEnergyDensityGeV4 / reducedPlanckMassGeV ^ 4) /
          Real.exp (-bpstInstantonAction ((4513 : ℝ) / 100))) ∧
     ((52 : ℝ) < bpstInstantonCuspDepth ((243 : ℝ) / 10) ∧
      bpstInstantonCuspDepth ((243 : ℝ) / 10) < (535 : ℝ) / 10 ∧
      (10 : ℝ) ^ 55 * (observedDarkEnergyDensityGeV4 / observedPlanckMassGeV ^ 4) <
        Real.exp (-bpstInstantonAction ((243 : ℝ) / 10))) ∧
     ((∀ alpha : ℝ,
        Real.exp (-bpstInstantonAction (alpha - 1)) / Real.exp (-bpstInstantonAction alpha) =
          Real.exp (2 * Real.pi)) ∧
      (500 : ℝ) < Real.exp (2 * Real.pi) ∧
      Real.exp (2 * Real.pi) < (540 : ℝ))) :=
  ⟨⟨gw_leading_and_warped_minima,
     gw_two_field_exact_stationary_and_curvature,
     gw_cusp_depth_brackets_and_ps_scale⟩,
    pure_casimir_runaway_nogo,
    bpst_instanton_depth_and_sensitivity⟩

/-! ## Section 3: `SL(2, ℤ)` Modular Potential Symmetry, Georgi-Jarlskog Boundary, and Cross-Module Scope Certificate -/

/-- Open `SL(2, ℤ)` fundamental domain `ℱ° = {z ∈ ℂ | Im(z) > 0, -1/2 < Re(z) < 1/2, |z|² > 1}`. -/
def InOpenFundDom (z : ℂ) : Prop :=
  0 < z.im ∧ -((1 : ℝ) / 2) < z.re ∧ z.re < (1 : ℝ) / 2 ∧ 1 < Complex.normSq z

/-- General `SL(2, ℤ)` Möbius fractional linear action `(a z + b) / (c z + d)`. -/
def mobiusAction (a b c d : ℤ) (z : ℂ) : ℂ :=
  ((a : ℂ) * z + (b : ℂ)) / ((c : ℂ) * z + (d : ℂ))

/-- `SL(2, ℤ)` Möbius inversion generator `S : τ ↦ -1 / τ`. -/
def mobiusS (τ : ℂ) : ℂ :=
  -(1 : ℂ) / τ

/-- `SL(2, ℤ)` Möbius translation generator `T : τ ↦ τ + 1`. -/
def mobiusT (τ : ℂ) : ℂ :=
  τ + 1

/-- Generalized CP reflection `CP₀ : τ ↦ -τ̄` fixing the imaginary axis `Re(τ) = 0`. -/
def cpReflect0 (τ : ℂ) : ℂ :=
  -star τ

/-- Generalized CP reflection `CP_{1/2} = T ∘ CP₀ : τ ↦ 1 - τ̄` fixing the right boundary `Re(τ) = 1/2`. -/
def cpReflectHalf (τ : ℂ) : ℂ :=
  1 - star τ

/-- Generalized CP reflection `CP_{-1/2} = T⁻¹ ∘ CP₀ : τ ↦ -1 - τ̄` fixing the left boundary `Re(τ) = -1/2`. -/
def cpReflectNegHalf (τ : ℂ) : ℂ :=
  -1 - star τ

/-- Exact `SL(2, ℤ)`-invariant Kähler-Dedekind combination `Im(τ) |η(τ)|⁴ = Im(τ) (‖η(τ)‖²)²`. -/
def modularKahlerInv (η : ℂ → ℂ) (τ : ℂ) : ℝ :=
  τ.im * (Real.sqrt (Complex.normSq (η τ))) ^ 4

/-- Algebraic `SL(2, ℤ)`- and `CP`-symmetric modular scalar potential
    `F(Im(τ)|η(τ)|⁴, Re(j(τ)), |j(τ)|², I_nh(τ))`, including an optional `SL(2, ℤ)`- and
    `CP`-invariant non-holomorphic `Ê₂`/Kähler-derivative invariant slot `I_nh` covering
    supergravity `|D_τ W|²` potentials. -/
def modularScalarPotential (η j : ℂ → ℂ) (Inh : ℂ → ℝ) (F : ℝ → ℝ → ℝ → ℝ → ℝ) (τ : ℂ) : ℝ :=
  F (modularKahlerInv η τ) (j τ).re (Complex.normSq (j τ)) (Inh τ)

/-- Classic minimal Georgi-Jarlskog down-quark texture `Y_d = !![0, A, 0; A, B, 0; 0, 0, C]`. -/
def minimalGjDownMat (A B C : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  !![0, A, 0;
     A, B, 0;
     0, 0, C]

/-- Classic minimal Georgi-Jarlskog charged-lepton texture `Y_e = !![0, A, 0; A, -3 B, 0; 0, 0, C]`. -/
def minimalGjLeptonMat (A B C : ℝ) : Matrix (Fin 3) (Fin 3) ℝ :=
  !![0, A, 0;
     A, -3 * B, 0;
     0, 0, C]

/-- Standard Model RGE determinant ratio anchor `det(Y_e) / det(Y_d) = 2.87` at `M_GUT` (`ΔD = 5`). -/
def smMgutDetRatioAnchor : ℝ :=
  (287 : ℝ) / 100

/-- Exact `Spin(10)` `10_H ⊕ 126_H` down/charged-lepton Clebsch-Gordan matrix `!![1, 1; 1, -3]`. -/
def spin10ClebschMat : Matrix (Fin 2) (Fin 2) ℝ :=
  !![(1 : ℝ), (1 : ℝ);
     (1 : ℝ), -(3 : ℝ)]

/-- Exact inverse of the `Spin(10)` `10_H ⊕ 126_H` Clebsch-Gordan matrix. -/
def spin10ClebschInv : Matrix (Fin 2) (Fin 2) ℝ :=
  !![(3 : ℝ) / 4, (1 : ℝ) / 4;
     (1 : ℝ) / 4, -((1 : ℝ) / 4)]

private lemma sl2z_openFundDom_injective :
    ∀ z₁ z₂ : ℂ, InOpenFundDom z₁ → InOpenFundDom z₂ →
      ∀ a b c d : ℤ, a * d - b * c = 1 → mobiusAction a b c d z₁ = z₂ → z₁ = z₂ := by
  intro z₁ z₂ h1 h2 a b c d hDet hEq
  have hDetC : (a : ℂ) * (d : ℂ) - (b : ℂ) * (c : ℂ) = 1 := by exact_mod_cast hDet
  have hDenNe : ∀ (a' b' c' d' : ℤ) (z : ℂ), 0 < z.im → a' * d' - b' * c' = 1 →
      (c' : ℂ) * z + (d' : ℂ) ≠ 0 := by
    intro a' b' c' d' z hz hD h0
    have him := congrArg Complex.im h0
    simp only [Complex.add_im, Complex.mul_im, Complex.intCast_re, Complex.intCast_im,
      Complex.zero_im, zero_mul, add_zero] at him
    have hcR : (c' : ℝ) = 0 := (mul_eq_zero.mp him).resolve_right (ne_of_gt hz)
    have hc0 : c' = 0 := by exact_mod_cast hcR
    rw [hc0, Int.cast_zero, zero_mul, zero_add] at h0
    have hd0 : d' = 0 := by exact_mod_cast h0
    rw [hc0, hd0] at hD
    omega
  have hMobIm : ∀ (a' b' c' d' : ℤ) (z : ℂ), 0 < z.im → a' * d' - b' * c' = 1 →
      (mobiusAction a' b' c' d' z).im = z.im / Complex.normSq ((c' : ℂ) * z + (d' : ℂ)) := by
    intro a' b' c' d' z _ hD
    have hDR : (a' : ℝ) * (d' : ℝ) - (b' : ℝ) * (c' : ℝ) = 1 := by exact_mod_cast hD
    unfold mobiusAction
    rw [Complex.div_im]
    simp only [Complex.add_re, Complex.add_im, Complex.mul_re, Complex.mul_im,
      Complex.intCast_re, Complex.intCast_im, zero_mul, sub_zero, add_zero]
    have hNum : ((a' : ℝ) * z.im) * ((c' : ℝ) * z.re + (d' : ℝ)) -
        ((a' : ℝ) * z.re + (b' : ℝ)) * ((c' : ℝ) * z.im) = z.im := by
      linear_combination z.im * hDR
    rw [← sub_div, hNum]
  have hDenNormGt1 : ∀ (c' d' : ℤ) (z : ℂ), InOpenFundDom z → c' ≠ 0 →
      1 < Complex.normSq ((c' : ℂ) * z + (d' : ℂ)) := by
    intro c' d' z hz hcNe
    have hNsq : Complex.normSq ((c' : ℂ) * z + (d' : ℂ)) =
        (c' : ℝ) ^ 2 * Complex.normSq z + 2 * (c' : ℝ) * (d' : ℝ) * z.re + (d' : ℝ) ^ 2 := by
      rw [Complex.normSq_apply, Complex.normSq_apply]
      simp only [Complex.add_re, Complex.add_im, Complex.mul_re, Complex.mul_im,
        Complex.intCast_re, Complex.intCast_im]
      ring
    rw [hNsq]
    have hcSqGe1 : (1 : ℝ) ≤ (c' : ℝ) ^ 2 := by
      have hcInt : (1 : ℤ) ≤ c' * c' := by
        rcases lt_or_gt_of_ne hcNe with hNeg | hPos
        · nlinarith
        · nlinarith
      have hR : (1 : ℝ) ≤ (c' : ℝ) * (c' : ℝ) := by exact_mod_cast hcInt
      nlinarith
    have hStrict : (c' : ℝ) ^ 2 < (c' : ℝ) ^ 2 * Complex.normSq z := by
      nlinarith [hz.2.2.2]
    by_cases hcd : 0 ≤ c' * d'
    · have hcdR : (0 : ℝ) ≤ (c' : ℝ) * (d' : ℝ) := by exact_mod_cast hcd
      have hCross : -((c' : ℝ) * (d' : ℝ)) ≤ 2 * (c' : ℝ) * (d' : ℝ) * z.re := by
        nlinarith [hz.2.1]
      have hQuadGe1 : (1 : ℝ) ≤ (c' : ℝ) ^ 2 - (c' : ℝ) * (d' : ℝ) + (d' : ℝ) ^ 2 := by
        by_cases hd0 : d' = 0
        · subst hd0
          have h0 : (c' : ℝ) ^ 2 - (c' : ℝ) * ((0 : ℤ) : ℝ) + ((0 : ℤ) : ℝ) ^ 2 = (c' : ℝ) ^ 2 := by
            push_cast; ring
          rw [h0]
          exact hcSqGe1
        · have hcdGe1Int : (1 : ℤ) ≤ c' * d' := by
            have hNe0 : c' * d' ≠ 0 := mul_ne_zero hcNe hd0
            omega
          have hcdGe1 : (1 : ℝ) ≤ (c' : ℝ) * (d' : ℝ) := by exact_mod_cast hcdGe1Int
          nlinarith [sq_nonneg ((c' : ℝ) - (d' : ℝ))]
      linarith
    · have hcdNegInt : c' * d' ≤ -1 := by omega
      have hcdNeg : (c' : ℝ) * (d' : ℝ) ≤ -1 := by exact_mod_cast hcdNegInt
      have hCross : (c' : ℝ) * (d' : ℝ) ≤ 2 * (c' : ℝ) * (d' : ℝ) * z.re := by
        nlinarith [hz.2.2.1]
      have hQuadGe1 : (1 : ℝ) ≤ (c' : ℝ) ^ 2 + (c' : ℝ) * (d' : ℝ) + (d' : ℝ) ^ 2 := by
        nlinarith [sq_nonneg ((c' : ℝ) + (d' : ℝ))]
      linarith
  by_cases hc : c = 0
  · subst hc
    have hAD1 : a * d = 1 := by omega
    have hAD : (a = 1 ∧ d = 1) ∨ (a = -1 ∧ d = -1) := by
      have ha0 : a ≠ 0 := fun h => by rw [h, zero_mul] at hAD1; omega
      have hd0 : d ≠ 0 := fun h => by rw [h, mul_zero] at hAD1; omega
      by_cases ha : 0 < a
      · left
        have hd : 0 < d := by nlinarith
        constructor <;> nlinarith
      · right
        have ha' : a < 0 := by omega
        have hd : d < 0 := by nlinarith
        constructor <;> nlinarith
    rcases hAD with ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩
    · unfold mobiusAction at hEq
      simp only [Int.cast_one, Int.cast_zero, one_mul, zero_mul, zero_add, div_one] at hEq
      have hRe := congrArg Complex.re hEq
      simp only [Complex.add_re, Complex.intCast_re] at hRe
      have hbLt : (b : ℝ) < 1 := by linarith [h1.2.1, h2.2.2.1]
      have hbGt : (-1 : ℝ) < (b : ℝ) := by linarith [h1.2.2.1, h2.2.1]
      have hbLtZ : b < 1 := by exact_mod_cast hbLt
      have hbGtZ : -1 < b := by exact_mod_cast hbGt
      have hb0 : b = 0 := by omega
      subst hb0
      simpa using hEq
    · unfold mobiusAction at hEq
      simp only [Int.cast_neg, Int.cast_one, Int.cast_zero, neg_mul, one_mul, zero_mul, zero_add,
        div_neg, div_one, neg_add, neg_neg] at hEq
      have hRe := congrArg Complex.re hEq
      simp only [Complex.add_re, Complex.neg_re, Complex.intCast_re] at hRe
      have hbLt : (b : ℝ) < 1 := by linarith [h1.2.2.1, h2.2.1]
      have hbGt : (-1 : ℝ) < (b : ℝ) := by linarith [h1.2.1, h2.2.2.1]
      have hbLtZ : b < 1 := by exact_mod_cast hbLt
      have hbGtZ : -1 < b := by exact_mod_cast hbGt
      have hb0 : b = 0 := by omega
      subst hb0
      simpa using hEq
  · have hDen1Ne : (c : ℂ) * z₁ + (d : ℂ) ≠ 0 := hDenNe a b c d z₁ h1.1 hDet
    have hIm2Eq : z₂.im = z₁.im / Complex.normSq ((c : ℂ) * z₁ + (d : ℂ)) := by
      rw [← hEq]
      exact hMobIm a b c d z₁ h1.1 hDet
    have hN1Gt : 1 < Complex.normSq ((c : ℂ) * z₁ + (d : ℂ)) := hDenNormGt1 c d z₁ h1 hc
    have hIm2Lt1 : z₂.im < z₁.im := by
      rw [hIm2Eq, div_lt_iff₀ (by linarith)]
      nlinarith [h1.1]
    have hInvEq : mobiusAction d (-b) (-c) a z₂ = z₁ := by
      unfold mobiusAction
      rw [← hEq]
      unfold mobiusAction
      have hNumEq : (d : ℂ) * (((a : ℂ) * z₁ + (b : ℂ)) / ((c : ℂ) * z₁ + (d : ℂ))) + (-(b : ℂ)) =
          z₁ / ((c : ℂ) * z₁ + (d : ℂ)) := by
        rw [eq_div_iff hDen1Ne, add_mul, mul_assoc, div_mul_cancel₀ _ hDen1Ne]
        linear_combination z₁ * hDetC
      have hDenEq : -(c : ℂ) * (((a : ℂ) * z₁ + (b : ℂ)) / ((c : ℂ) * z₁ + (d : ℂ))) + (a : ℂ) =
          1 / ((c : ℂ) * z₁ + (d : ℂ)) := by
        rw [eq_div_iff hDen1Ne, add_mul, mul_assoc, div_mul_cancel₀ _ hDen1Ne]
        linear_combination hDetC
      push_cast
      rw [hNumEq, hDenEq, div_div_div_cancel_right₀ hDen1Ne, div_one]
    have hDetInv : d * a - (-b) * (-c) = 1 := by linarith
    have hNegCNe : -c ≠ 0 := neg_ne_zero.mpr hc
    have hIm1Eq : z₁.im = z₂.im / Complex.normSq (((-c : ℤ) : ℂ) * z₂ + (a : ℂ)) := by
      rw [← hInvEq]
      exact hMobIm d (-b) (-c) a z₂ h2.1 hDetInv
    have hN2Gt : 1 < Complex.normSq (((-c : ℤ) : ℂ) * z₂ + (a : ℂ)) := hDenNormGt1 (-c) a z₂ h2 hNegCNe
    have hIm1Lt2 : z₁.im < z₂.im := by
      rw [hIm1Eq, div_lt_iff₀ (by linarith)]
      nlinarith [h2.1]
    linarith

private theorem sl2z_modular_potential_symmetry_and_cp_pairs :
    ((∀ τ : ℂ, 0 < τ.im →
        τ ≠ 0 ∧
        0 < Complex.normSq τ ∧
        (mobiusS τ).im = τ.im / Complex.normSq τ ∧
        0 < (mobiusS τ).im ∧
        (mobiusT τ).im = τ.im ∧
        0 < (mobiusT τ).im ∧
        (cpReflect0 τ).im = τ.im ∧
        0 < (cpReflect0 τ).im ∧
        (cpReflectHalf τ).im = τ.im ∧
        0 < (cpReflectHalf τ).im ∧
        mobiusS (mobiusS τ) = τ ∧
        cpReflect0 (cpReflect0 τ) = τ ∧
        cpReflectHalf (cpReflectHalf τ) = τ ∧
        cpReflectHalf τ = mobiusT (cpReflect0 τ)) ∧
     (mobiusS Complex.I = Complex.I ∧
      mobiusT omega3 = omegaPlus ∧
      mobiusS (mobiusT omega3) = omega3 ∧
      mobiusT (mobiusS omegaPlus) = omegaPlus) ∧
     (∀ τ : ℂ, 0 < τ.im →
        (cpReflect0 τ = τ ↔ τ.re = 0) ∧
        (cpReflectHalf τ = τ ↔ 2 * τ.re = 1) ∧
        (cpReflectNegHalf τ = τ ↔ 2 * τ.re = -1) ∧
        (cpReflect0 (mobiusS τ) = τ ↔ Complex.normSq τ = 1)) ∧
     (∀ z₁ z₂ : ℂ, InOpenFundDom z₁ → InOpenFundDom z₂ →
        ∀ a b c d : ℤ, a * d - b * c = 1 → mobiusAction a b c d z₁ = z₂ → z₁ = z₂)) ∧
    (∀ (η j : ℂ → ℂ) (Inh : ℂ → ℝ) (F : ℝ → ℝ → ℝ → ℝ → ℝ),
      (∀ τ : ℂ, 0 < τ.im →
        Complex.normSq (η (mobiusS τ)) = Real.sqrt (Complex.normSq τ) * Complex.normSq (η τ) ∧
        Complex.normSq (η (mobiusT τ)) = Complex.normSq (η τ) ∧
        Complex.normSq (η (cpReflect0 τ)) = Complex.normSq (η τ) ∧
        j (mobiusS τ) = j τ ∧
        j (mobiusT τ) = j τ ∧
        j (cpReflect0 τ) = star (j τ) ∧
        Inh (mobiusS τ) = Inh τ ∧
        Inh (mobiusT τ) = Inh τ ∧
        Inh (cpReflect0 τ) = Inh τ) →
      let V := modularScalarPotential η j Inh F
      (∀ τ : ℂ, 0 < τ.im →
        modularKahlerInv η τ = τ.im * (Complex.normSq (η τ)) ^ 2 ∧
        V (mobiusS τ) = V τ ∧
        V (mobiusT τ) = V τ ∧
        V (cpReflect0 τ) = V τ ∧
        V (cpReflectHalf τ) = V τ) ∧
      (∀ τ : ℂ, InOpenFundDom τ → τ.re ≠ 0 →
        InOpenFundDom (cpReflect0 τ) ∧
        cpReflect0 τ ≠ τ ∧
        V (cpReflect0 τ) = V τ ∧
        V (cpReflectHalf τ) = V τ ∧
        (∀ a b c d : ℤ, a * d - b * c = 1 → mobiusAction a b c d τ ≠ cpReflect0 τ) ∧
        (∀ a b c d : ℤ, a * d - b * c = 1 → mobiusAction a b c d τ ≠ cpReflectHalf τ)) ∧
      (InOpenFundDom tauZ36Ray130 ∧
       tauZ36Ray130.re ≠ 0 ∧
       InOpenFundDom (cpReflect0 tauZ36Ray130) ∧
       cpReflect0 tauZ36Ray130 ≠ tauZ36Ray130 ∧
       V (cpReflect0 tauZ36Ray130) = V tauZ36Ray130 ∧
       V (cpReflectHalf tauZ36Ray130) = V tauZ36Ray130 ∧
       (∀ a b c d : ℤ, a * d - b * c = 1 →
         mobiusAction a b c d tauZ36Ray130 ≠ cpReflect0 tauZ36Ray130) ∧
       (∀ a b c d : ℤ, a * d - b * c = 1 →
         mobiusAction a b c d tauZ36Ray130 ≠ cpReflectHalf tauZ36Ray130))) := by
  have hω := omega3_algebraic_props
  have hMob : ∀ τ : ℂ, 0 < τ.im →
      τ ≠ 0 ∧
      0 < Complex.normSq τ ∧
      (mobiusS τ).im = τ.im / Complex.normSq τ ∧
      0 < (mobiusS τ).im ∧
      (mobiusT τ).im = τ.im ∧
      0 < (mobiusT τ).im ∧
      (cpReflect0 τ).im = τ.im ∧
      0 < (cpReflect0 τ).im ∧
      (cpReflectHalf τ).im = τ.im ∧
      0 < (cpReflectHalf τ).im ∧
      mobiusS (mobiusS τ) = τ ∧
      cpReflect0 (cpReflect0 τ) = τ ∧
      cpReflectHalf (cpReflectHalf τ) = τ ∧
      cpReflectHalf τ = mobiusT (cpReflect0 τ) := by
    intro τ hIm
    have hNe : τ ≠ 0 := fun h0 => by rw [h0] at hIm; simp at hIm
    have hNsqPos : 0 < Complex.normSq τ := Complex.normSq_pos.mpr hNe
    have hSIm : (mobiusS τ).im = τ.im / Complex.normSq τ := by
      unfold mobiusS
      rw [neg_div, Complex.neg_im, one_div, Complex.inv_im]
      ring
    have hTIm : (mobiusT τ).im = τ.im := by unfold mobiusT; simp
    have hCP0Im : (cpReflect0 τ).im = τ.im := by unfold cpReflect0; simp
    have hCPHIm : (cpReflectHalf τ).im = τ.im := by unfold cpReflectHalf; simp
    have hSS : mobiusS (mobiusS τ) = τ := by
      unfold mobiusS
      field_simp [hNe]
    have hCP00 : cpReflect0 (cpReflect0 τ) = τ := by unfold cpReflect0; simp
    have hCPHH : cpReflectHalf (cpReflectHalf τ) = τ := by
      unfold cpReflectHalf
      simp only [star_sub, star_one, star_star]
      ring
    have hCPHT : cpReflectHalf τ = mobiusT (cpReflect0 τ) := by
      unfold cpReflectHalf mobiusT cpReflect0; ring
    exact ⟨hNe, hNsqPos, hSIm, by rw [hSIm]; exact div_pos hIm hNsqPos,
      hTIm, by rw [hTIm]; exact hIm,
      hCP0Im, by rw [hCP0Im]; exact hIm,
      hCPHIm, by rw [hCPHIm]; exact hIm,
      hSS, hCP00, hCPHH, hCPHT⟩
  have hFixed : mobiusS Complex.I = Complex.I ∧
      mobiusT omega3 = omegaPlus ∧
      mobiusS (mobiusT omega3) = omega3 ∧
      mobiusT (mobiusS omegaPlus) = omegaPlus := by
    have hSI : mobiusS Complex.I = Complex.I := by
      unfold mobiusS
      rw [div_eq_iff Complex.I_ne_zero, Complex.I_mul_I]
    have hTω : mobiusT omega3 = omegaPlus := by
      unfold mobiusT omegaPlus
      rw [hω.1]
      push_cast; ring
    have hSωPlus : mobiusS omegaPlus = omega3 := by
      unfold mobiusS
      have hProd : omega3 * omegaPlus = -1 := by
        unfold omegaPlus
        rw [hω.1]
        have hs3 : (Real.sqrt 3 : ℂ) ^ 2 = 3 := sqrt3_C_sq
        have hI2 : Complex.I ^ 2 = -1 := Complex.I_sq
        push_cast
        linear_combination (1 / 4 : ℂ) * (Real.sqrt 3 : ℂ) ^ 2 * hI2 - (1 / 4 : ℂ) * hs3
      have hOpNe : omegaPlus ≠ 0 := by
        intro h0
        rw [h0, mul_zero] at hProd
        norm_num at hProd
      rw [div_eq_iff hOpNe]
      exact hProd.symm
    exact ⟨hSI, hTω, by rw [hTω, hSωPlus], by rw [hSωPlus, hTω]⟩
  have hBoundLoci : ∀ τ : ℂ, 0 < τ.im →
      (cpReflect0 τ = τ ↔ τ.re = 0) ∧
      (cpReflectHalf τ = τ ↔ 2 * τ.re = 1) ∧
      (cpReflectNegHalf τ = τ ↔ 2 * τ.re = -1) ∧
      (cpReflect0 (mobiusS τ) = τ ↔ Complex.normSq τ = 1) := by
    intro τ hIm
    have hNe : τ ≠ 0 := (hMob τ hIm).1
    have hNsqPos : 0 < Complex.normSq τ := (hMob τ hIm).2.1
    have hNsqNe : Complex.normSq τ ≠ 0 := ne_of_gt hNsqPos
    refine ⟨?_, ?_, ?_, ?_⟩
    · constructor
      · intro h; have hr := congrArg Complex.re h; simp [cpReflect0] at hr; linarith
      · intro h; apply Complex.ext <;> simp [cpReflect0, h]
    · constructor
      · intro h; have hr := congrArg Complex.re h; simp [cpReflectHalf] at hr; linarith
      · intro h
        apply Complex.ext
        · simp [cpReflectHalf]; linarith
        · simp [cpReflectHalf]
    · constructor
      · intro h; have hr := congrArg Complex.re h; simp [cpReflectNegHalf] at hr; linarith
      · intro h
        apply Complex.ext
        · simp [cpReflectNegHalf]; linarith
        · simp [cpReflectNegHalf]
    · have hCP0S : cpReflect0 (mobiusS τ) = τ / (Complex.normSq τ : ℂ) := by
        unfold cpReflect0 mobiusS
        rw [neg_div, star_neg, neg_neg, one_div, star_inv₀, Complex.star_def,
          Complex.inv_def, Complex.conj_conj, Complex.normSq_conj, Complex.ofReal_inv,
          div_eq_mul_inv]
      rw [hCP0S]
      constructor
      · intro h
        have hEq : τ = τ * (Complex.normSq τ : ℂ) := by
          have h1 := (div_eq_iff (Complex.ofReal_ne_zero.mpr hNsqNe)).mp h
          exact h1
        have hOne : (Complex.normSq τ : ℂ) = 1 :=
          mul_left_cancel₀ hNe (by simpa using hEq.symm)
        exact Complex.ofReal_injective (by simpa using hOne)
      · intro h
        rw [h]; simp
  refine ⟨⟨hMob, hFixed, hBoundLoci, sl2z_openFundDom_injective⟩, ?_⟩
  intro η j Inh F hMod V
  have hInv : ∀ τ : ℂ, 0 < τ.im →
      modularKahlerInv η τ = τ.im * (Complex.normSq (η τ)) ^ 2 ∧
      V (mobiusS τ) = V τ ∧
      V (mobiusT τ) = V τ ∧
      V (cpReflect0 τ) = V τ ∧
      V (cpReflectHalf τ) = V τ := by
    intro τ hIm
    have hM := hMob τ hIm
    have hT := hMod τ hIm
    have hKahlerEq : ∀ z : ℂ, modularKahlerInv η z = z.im * (Complex.normSq (η z)) ^ 2 := by
      intro z
      unfold modularKahlerInv
      have hSq : (Real.sqrt (Complex.normSq (η z))) ^ 4 = (Complex.normSq (η z)) ^ 2 := by
        calc
          (Real.sqrt (Complex.normSq (η z))) ^ 4 = ((Real.sqrt (Complex.normSq (η z))) ^ 2) ^ 2 := by
            ring
          _ = (Complex.normSq (η z)) ^ 2 := by rw [Real.sq_sqrt (Complex.normSq_nonneg _)]
      rw [hSq]
    have hKS : modularKahlerInv η (mobiusS τ) = modularKahlerInv η τ := by
      rw [hKahlerEq, hKahlerEq, hM.2.2.1, hT.1, mul_pow,
        Real.sq_sqrt (Complex.normSq_nonneg τ)]
      have hNsqNe : Complex.normSq τ ≠ 0 := ne_of_gt hM.2.1
      field_simp [hNsqNe]
    have hKT : modularKahlerInv η (mobiusT τ) = modularKahlerInv η τ := by
      rw [hKahlerEq, hKahlerEq, hM.2.2.2.2.1, hT.2.1]
    have hKCP0 : modularKahlerInv η (cpReflect0 τ) = modularKahlerInv η τ := by
      rw [hKahlerEq, hKahlerEq, hM.2.2.2.2.2.2.1, hT.2.2.1]
    have hVS : V (mobiusS τ) = V τ := by
      dsimp only [V]
      unfold modularScalarPotential
      rw [hKS, hT.2.2.2.1, hT.2.2.2.2.2.2.1]
    have hVT : V (mobiusT τ) = V τ := by
      dsimp only [V]
      unfold modularScalarPotential
      rw [hKT, hT.2.2.2.2.1, hT.2.2.2.2.2.2.2.1]
    have hVCP0 : V (cpReflect0 τ) = V τ := by
      dsimp only [V]
      unfold modularScalarPotential
      rw [hKCP0, hT.2.2.2.2.2.1, hT.2.2.2.2.2.2.2.2]
      simp [Complex.normSq_conj]
    have hVCPH : V (cpReflectHalf τ) = V τ := by
      rw [hM.2.2.2.2.2.2.2.2.2.2.2.2.2]
      have hCP0Im : 0 < (cpReflect0 τ).im := hM.2.2.2.2.2.2.2.1
      have hT_cp0 := hMod (cpReflect0 τ) hCP0Im
      have hM_cp0 := hMob (cpReflect0 τ) hCP0Im
      have hKT_cp0 : modularKahlerInv η (mobiusT (cpReflect0 τ)) = modularKahlerInv η (cpReflect0 τ) := by
        rw [hKahlerEq, hKahlerEq, hM_cp0.2.2.2.2.1, hT_cp0.2.1]
      have hVT_cp0 : V (mobiusT (cpReflect0 τ)) = V (cpReflect0 τ) := by
        dsimp only [V]
        unfold modularScalarPotential
        rw [hKT_cp0, hT_cp0.2.2.2.2.1, hT_cp0.2.2.2.2.2.2.2.1]
      rw [hVT_cp0, hVCP0]
    exact ⟨hKahlerEq τ, hVS, hVT, hVCP0, hVCPH⟩
  have hInt : ∀ τ : ℂ, InOpenFundDom τ → τ.re ≠ 0 →
      InOpenFundDom (cpReflect0 τ) ∧
      cpReflect0 τ ≠ τ ∧
      V (cpReflect0 τ) = V τ ∧
      V (cpReflectHalf τ) = V τ ∧
      (∀ a b c d : ℤ, a * d - b * c = 1 → mobiusAction a b c d τ ≠ cpReflect0 τ) ∧
      (∀ a b c d : ℤ, a * d - b * c = 1 → mobiusAction a b c d τ ≠ cpReflectHalf τ) := by
    intro τ hFD hRe0
    have hB := hBoundLoci τ hFD.1
    have hI := hInv τ hFD.1
    have hFD0 : InOpenFundDom (cpReflect0 τ) := by
      refine ⟨?_, ?_, ?_, ?_⟩
      · simp [cpReflect0, hFD.1]
      · simp [cpReflect0]; linarith [hFD.2.2.1]
      · simp [cpReflect0]; linarith [hFD.2.1]
      · unfold cpReflect0
        rw [Complex.normSq_neg, Complex.star_def, Complex.normSq_conj]
        exact hFD.2.2.2
    have hNe0 : cpReflect0 τ ≠ τ := mt hB.1.mp hRe0
    have hOrbit0 : ∀ a b c d : ℤ, a * d - b * c = 1 → mobiusAction a b c d τ ≠ cpReflect0 τ := by
      intro a b c d hDet hEq
      have hSame := sl2z_openFundDom_injective τ (cpReflect0 τ) hFD hFD0 a b c d hDet hEq
      exact hNe0 hSame.symm
    have hOrbitHalf : ∀ a b c d : ℤ, a * d - b * c = 1 → mobiusAction a b c d τ ≠ cpReflectHalf τ := by
      intro a b c d hDet hEq
      have hDenNe : (c : ℂ) * τ + (d : ℂ) ≠ 0 := by
        intro h0
        have him := congrArg Complex.im h0
        simp only [Complex.add_im, Complex.mul_im, Complex.intCast_re, Complex.intCast_im,
          Complex.zero_im, zero_mul, add_zero] at him
        have hcR : (c : ℝ) = 0 := (mul_eq_zero.mp him).resolve_right (ne_of_gt hFD.1)
        have hc0 : c = 0 := by exact_mod_cast hcR
        rw [hc0, Int.cast_zero, zero_mul, zero_add] at h0
        have hd0 : d = 0 := by exact_mod_cast h0
        rw [hc0, hd0] at hDet
        omega
      have hShift : mobiusAction (a - c) (b - d) c d τ = mobiusAction a b c d τ - 1 := by
        unfold mobiusAction
        push_cast
        field_simp [hDenNe]
        ring
      have hEq0 : mobiusAction (a - c) (b - d) c d τ = cpReflect0 τ := by
        rw [hShift, hEq]
        unfold cpReflectHalf cpReflect0
        ring
      exact hOrbit0 (a - c) (b - d) c d (by linarith) hEq0
    exact ⟨hFD0, hNe0, hI.2.2.2.1, hI.2.2.2.2, hOrbit0, hOrbitHalf⟩
  have hRay := ray130_cyclotomic_interior_and_parity_obstruction
  rcases hRay with ⟨_, _, _, _, _, _, _, _, _, hRayIm, hRayRePos, hRayReLtHalf, _, hRayReNe0, _, hRayNormGt1, _⟩
  have hRayFD : InOpenFundDom tauZ36Ray130 :=
    ⟨hRayIm, by linarith, hRayReLtHalf, hRayNormGt1⟩
  have hRayPair := hInt tauZ36Ray130 hRayFD hRayReNe0
  exact ⟨hInv, hInt, ⟨hRayFD, hRayReNe0, hRayPair⟩⟩

private theorem georgi_jarlskog_obstruction_and_spin10_span :
    (∀ A B C : ℝ,
      (minimalGjDownMat A B C).det = -(A ^ 2 * C) ∧
      (minimalGjLeptonMat A B C).det = -(A ^ 2 * C) ∧
      (A ≠ 0 → C ≠ 0 → (minimalGjLeptonMat A B C).det / (minimalGjDownMat A B C).det = 1)) ∧
    (|(-3 : ℝ) * ((1 : ℝ) / 3) * 1| = 1 ∧
     (5 : ℝ) / 2 < smMgutDetRatioAnchor ∧
     (5 : ℝ) / 2 * |(-3 : ℝ) * ((1 : ℝ) / 3) * 1| < smMgutDetRatioAnchor) ∧
    (spin10ClebschMat.det = -4 ∧
     spin10ClebschMat.det ≠ 0 ∧
     spin10ClebschMat * spin10ClebschInv = 1 ∧
     spin10ClebschInv * spin10ClebschMat = 1 ∧
     ∀ yd ye : ℝ, ∃! p : ℝ × ℝ, p.1 + p.2 = yd ∧ p.1 - 3 * p.2 = ye) := by
  have hGj : ∀ A B C : ℝ,
      (minimalGjDownMat A B C).det = -(A ^ 2 * C) ∧
      (minimalGjLeptonMat A B C).det = -(A ^ 2 * C) ∧
      (A ≠ 0 → C ≠ 0 → (minimalGjLeptonMat A B C).det / (minimalGjDownMat A B C).det = 1) := by
    intro A B C
    have hD : (minimalGjDownMat A B C).det = -(A ^ 2 * C) := by
      rw [Matrix.det_fin_three]
      conv_lhs => simp [minimalGjDownMat]
      ring
    have hE : (minimalGjLeptonMat A B C).det = -(A ^ 2 * C) := by
      rw [Matrix.det_fin_three]
      conv_lhs => simp [minimalGjLeptonMat]
      ring
    refine ⟨hD, hE, fun hA hC => ?_⟩
    rw [hD, hE]
    have hNe : -(A ^ 2 * C) ≠ 0 := neg_ne_zero.mpr (mul_ne_zero (pow_ne_zero 2 hA) hC)
    exact div_self hNe
  have hAsymp : |(-3 : ℝ) * ((1 : ℝ) / 3) * 1| = 1 ∧
      (5 : ℝ) / 2 < smMgutDetRatioAnchor ∧
      (5 : ℝ) / 2 * |(-3 : ℝ) * ((1 : ℝ) / 3) * 1| < smMgutDetRatioAnchor := by
    unfold smMgutDetRatioAnchor
    norm_num
  have hDet : spin10ClebschMat.det = -4 := by
    rw [Matrix.det_fin_two]; simp [spin10ClebschMat]; norm_num
  have hMulR : spin10ClebschMat * spin10ClebschInv = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [spin10ClebschMat, spin10ClebschInv, Matrix.mul_apply, Fin.sum_univ_two] <;> norm_num
  have hMulL : spin10ClebschInv * spin10ClebschMat = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [spin10ClebschMat, spin10ClebschInv, Matrix.mul_apply, Fin.sum_univ_two] <;> norm_num
  have hSpan : ∀ yd ye : ℝ, ∃! p : ℝ × ℝ, p.1 + p.2 = yd ∧ p.1 - 3 * p.2 = ye := by
    intro yd ye
    refine ⟨((3 * yd + ye) / 4, (yd - ye) / 4), ⟨by ring, by ring⟩, ?_⟩
    rintro ⟨c10, c126⟩ ⟨h1, h2⟩
    apply Prod.ext <;> linarith
  exact ⟨hGj, hAsymp, ⟨hDet, by rw [hDet]; norm_num, hMulR, hMulL, hSpan⟩⟩

/--
Scope: Formalizes the `SL(2, ℤ)` open fundamental domain injectivity and modular scalar potential
symmetries with orbit-distinct conjugate-pair CP breaking, the `Spin(10)` Georgi-Jarlskog
Clebsch-Gordan determinant obstruction versus full `10_H ⊕ 126_H` linear span, and a
non-tautological cross-module boundary certificate synthesizing Theorems 1–3:
1. Exact Möbius `mobiusAction a b c d z = (a z + b) / (c z + d)`, generators `S, T`, generalized-CP
   reflections (`CP₀`, `CP_{1/2}`, `CP_{-1/2}`), and open fundamental domain `InOpenFundDom`:
   proves classical open-fundamental-domain injectivity
   (`InOpenFundDom z₁ → InOpenFundDom z₂ → a d - b c = 1 → mobiusAction a b c d z₁ = z₂ → z₁ = z₂`),
   exact elliptic fixed points (`mobiusS I = I`, `mobiusS (mobiusT ω) = ω`,
   `mobiusT (mobiusS ω_+) = ω_+`), exact boundary fixed-locus equivalences (`Re = 0`, `Re = ±1/2`,
   `|τ|² = 1`), exact `S`-, `T`-, and `CP`-invariance of any algebraic modular potential
   `F(Im(τ)|η(τ)|⁴, Re(j(τ)), |j(τ)|², I_nh(τ))` (including an optional `SL(2, ℤ)`- and
   `CP`-invariant non-holomorphic `Ê₂`/Kähler-derivative invariant slot `I_nh`), and for every
   CP-violating interior point `InOpenFundDom τ ∧ τ.re ≠ 0` (instantiated on `τ_{130°}`), proves
   that `cpReflect0 τ ∈ InOpenFundDom` has identical potential value and BOTH `cpReflect0 τ` and
   `cpReflectHalf τ` lie in strictly distinct `SL(2, ℤ)` orbits from `τ`;
2. Exact minimal Georgi-Jarlskog determinant obstruction (`det Y_e / det Y_d = 1` identically on
   minimal GJ textures and `|(-3)(1/3)(1)| = 1`, missing pure-SM `M_GUT` `2.87 > 5/2` by `> 2.5×`)
   versus full `Spin(10)` `10_H ⊕ 126_H` Clebsch matrix `!![1, 1; 1, -3]` (`det = -4 ≠ 0`, exact
   inverse and unique solution `(c_10, c_126)` for arbitrary `(y_d, y_e)` — showing why
   `10_H ⊕ 126_H` across all generations is an exact linear span rather than an overconstrained
   prediction);
3. Non-tautological cross-module synthesis contrasting the `Re(τ) = -1/2` boundary CP wall against
   the `ℤ[ζ₃₆]` `130°` interior ray (`InOpenFundDom` + `SL(2, ℤ)`-orbit distinctness), pure 5D
   Casimir runaway (any `c4 ≠ 0`) against Goldberger-Wise `ΔD = 5` and `ΔD = 16` stabilization,
   and the `M₉₆` BPST instanton scale (full `M_{Pl,full}` vs `(8π)² ≈ 632×` reduced `M_{Pl,red}`
   shift) against SUSY `SU(5)` and its `> 500×` unit-coupling sensitivity.

Detailed scope exclusions:
- Analytic transformation laws of Dedekind `η(τ)`, Klein `j(τ)`, and non-holomorphic `Ê₂(τ, τ̄)`
  from their `q`-series definitions, or numerical 2D minimization / nilpotent Goldstino uplift of
  `V_eff(τ)` (`τ_dS(2, 0)`, `τ_dS(3, 0)`, `τ_arc(1, 24)`);
- Numerical 14-observable joint SVD fits (`2.20%` / `2.52%` RMS) or `3 × 3` Yukawa RGE running;
- Intermediate Pati-Salam RGE running between `M_PS` and `M_GUT`: `smMgutDetRatioAnchor = 2.87` is
  a pure-SM RGE anchor neglecting intermediate Pati-Salam running;
- Resolution of the strict `[0.25, 4.0]` `O(1)` quark coupling-spread wall (`16.5×–52×`) or the
  `L ~ 3` vs `Q ~ 2 ⊕ 1` `Spin(10)` `16_L` representation split;
- Derivation of the 5D `AdS₅` bulk lift of 4D `ℍ⁴` horosphere scaling `18^{D/3}` (taken as input
  ansatz), numerical 2-loop RGE Higgs stability integration at `ΔD = 16` (`m_rad = 1.11 × 10¹⁰ GeV`,
  `λ_eff = +0.0140`), choice of BPST UV prefactor (`M_{Pl,full}⁴` vs `M_{Pl,red}⁴` `(8π)² ≈ 632×`
  shift, `Λ_UV⁴` `(4 α_GUT⁻¹)² ≈ 3.3 × 10⁴×` suppression, `M_GUT⁴` `~10¹³×` suppression, omitted
  1-loop instanton determinant / zero-mode prefactor, `e^{-S}` vs `e^{-2 S / b₀}` gaugino
  condensate scaling, and `2%` dark-energy anchor `2.51 × 10⁻⁴⁷` vs `2.56 × 10⁻⁴⁷ GeV⁴`), or prior
  cancellation of perturbative UV, electroweak, and QCD vacuum energy required before any BPST
  instanton scale could control the observed dark-energy density.
-/
theorem thm_qmgw_sl2z_modular_potential_invariance_and_georgi_jarlskog_boundary :
    -- (1) Exact SL(2, Z) open fundamental domain injectivity, modular potential symmetry, and orbit-distinct CP pairs
    (((∀ τ : ℂ, 0 < τ.im →
         τ ≠ 0 ∧
         0 < Complex.normSq τ ∧
         (mobiusS τ).im = τ.im / Complex.normSq τ ∧
         0 < (mobiusS τ).im ∧
         (mobiusT τ).im = τ.im ∧
         0 < (mobiusT τ).im ∧
         (cpReflect0 τ).im = τ.im ∧
         0 < (cpReflect0 τ).im ∧
         (cpReflectHalf τ).im = τ.im ∧
         0 < (cpReflectHalf τ).im ∧
         mobiusS (mobiusS τ) = τ ∧
         cpReflect0 (cpReflect0 τ) = τ ∧
         cpReflectHalf (cpReflectHalf τ) = τ ∧
         cpReflectHalf τ = mobiusT (cpReflect0 τ)) ∧
      (mobiusS Complex.I = Complex.I ∧
       mobiusT omega3 = omegaPlus ∧
       mobiusS (mobiusT omega3) = omega3 ∧
       mobiusT (mobiusS omegaPlus) = omegaPlus) ∧
      (∀ τ : ℂ, 0 < τ.im →
         (cpReflect0 τ = τ ↔ τ.re = 0) ∧
         (cpReflectHalf τ = τ ↔ 2 * τ.re = 1) ∧
         (cpReflectNegHalf τ = τ ↔ 2 * τ.re = -1) ∧
         (cpReflect0 (mobiusS τ) = τ ↔ Complex.normSq τ = 1)) ∧
      (∀ z₁ z₂ : ℂ, InOpenFundDom z₁ → InOpenFundDom z₂ →
         ∀ a b c d : ℤ, a * d - b * c = 1 → mobiusAction a b c d z₁ = z₂ → z₁ = z₂)) ∧
     (∀ (η j : ℂ → ℂ) (Inh : ℂ → ℝ) (F : ℝ → ℝ → ℝ → ℝ → ℝ),
       (∀ τ : ℂ, 0 < τ.im →
         Complex.normSq (η (mobiusS τ)) = Real.sqrt (Complex.normSq τ) * Complex.normSq (η τ) ∧
         Complex.normSq (η (mobiusT τ)) = Complex.normSq (η τ) ∧
         Complex.normSq (η (cpReflect0 τ)) = Complex.normSq (η τ) ∧
         j (mobiusS τ) = j τ ∧
         j (mobiusT τ) = j τ ∧
         j (cpReflect0 τ) = star (j τ) ∧
         Inh (mobiusS τ) = Inh τ ∧
         Inh (mobiusT τ) = Inh τ ∧
         Inh (cpReflect0 τ) = Inh τ) →
       let V := modularScalarPotential η j Inh F
       (∀ τ : ℂ, 0 < τ.im →
         modularKahlerInv η τ = τ.im * (Complex.normSq (η τ)) ^ 2 ∧
         V (mobiusS τ) = V τ ∧
         V (mobiusT τ) = V τ ∧
         V (cpReflect0 τ) = V τ ∧
         V (cpReflectHalf τ) = V τ) ∧
       (∀ τ : ℂ, InOpenFundDom τ → τ.re ≠ 0 →
         InOpenFundDom (cpReflect0 τ) ∧
         cpReflect0 τ ≠ τ ∧
         V (cpReflect0 τ) = V τ ∧
         V (cpReflectHalf τ) = V τ ∧
         (∀ a b c d : ℤ, a * d - b * c = 1 → mobiusAction a b c d τ ≠ cpReflect0 τ) ∧
         (∀ a b c d : ℤ, a * d - b * c = 1 → mobiusAction a b c d τ ≠ cpReflectHalf τ)) ∧
       (InOpenFundDom tauZ36Ray130 ∧
        tauZ36Ray130.re ≠ 0 ∧
        InOpenFundDom (cpReflect0 tauZ36Ray130) ∧
        cpReflect0 tauZ36Ray130 ≠ tauZ36Ray130 ∧
        V (cpReflect0 tauZ36Ray130) = V tauZ36Ray130 ∧
        V (cpReflectHalf tauZ36Ray130) = V tauZ36Ray130 ∧
        (∀ a b c d : ℤ, a * d - b * c = 1 →
          mobiusAction a b c d tauZ36Ray130 ≠ cpReflect0 tauZ36Ray130) ∧
        (∀ a b c d : ℤ, a * d - b * c = 1 →
          mobiusAction a b c d tauZ36Ray130 ≠ cpReflectHalf tauZ36Ray130)))) ∧
    -- (2) Exact Georgi-Jarlskog determinant obstruction and Spin(10) 10_H (+) 126_H span
    ((∀ A B C : ℝ,
        (minimalGjDownMat A B C).det = -(A ^ 2 * C) ∧
        (minimalGjLeptonMat A B C).det = -(A ^ 2 * C) ∧
        (A ≠ 0 → C ≠ 0 → (minimalGjLeptonMat A B C).det / (minimalGjDownMat A B C).det = 1)) ∧
     (|(-3 : ℝ) * ((1 : ℝ) / 3) * 1| = 1 ∧
      (5 : ℝ) / 2 < smMgutDetRatioAnchor ∧
      (5 : ℝ) / 2 * |(-3 : ℝ) * ((1 : ℝ) / 3) * 1| < smMgutDetRatioAnchor) ∧
     (spin10ClebschMat.det = -4 ∧
      spin10ClebschMat.det ≠ 0 ∧
      spin10ClebschMat * spin10ClebschInv = 1 ∧
      spin10ClebschInv * spin10ClebschMat = 1 ∧
      ∀ yd ye : ℝ, ∃! p : ℝ × ℝ, p.1 + p.2 = yd ∧ p.1 - 3 * p.2 = ye)) ∧
    -- (3) Cross-module scope boundary certificate (boundary CP wall vs 130-deg ray, Casimir vs GW, BPST vs SUSY)
    ((cpReflectNegHalf tauLeptonWin = tauLeptonWin ∧
      InOpenFundDom tauZ36Ray130 ∧
      cpReflect0 tauZ36Ray130 ≠ tauZ36Ray130 ∧
      tauZ36Ray130 ∈ ringZ72Inv6 ∧
      rho2S ^ 2 = -1 ∧ rho2S ^ 2 ≠ 1 ∧ (rho2T 1).det = 1) ∧
     ((∀ c0 c4 k : ℝ, c4 ≠ 0 → 0 < k → ¬ ∃ y : ℝ, deriv (casimirWarpPotential c0 c4 k) y = 0) ∧
      (9 : ℝ) / 2 < gwTwoFieldCuspDepth (5 / 7) 3 4 ∧
      gwTwoFieldCuspDepth (5 / 7) 3 4 < (11 : ℝ) / 2 ∧
      (31 : ℝ) / 2 < gwTwoFieldCuspDepth (1 / 5) (5 / 2) 4 ∧
      gwTwoFieldCuspDepth (1 / 5) (5 / 2) 4 < (33 : ℝ) / 2) ∧
     ((98 : ℝ) < bpstInstantonCuspDepth ((4513 : ℝ) / 100) ∧
      bpstInstantonCuspDepth ((4513 : ℝ) / 100) < (982 : ℝ) / 10 ∧
      (900 : ℝ) <
        (observedDarkEnergyDensityGeV4 / reducedPlanckMassGeV ^ 4) /
          Real.exp (-bpstInstantonAction ((4513 : ℝ) / 100)) ∧
      (500 : ℝ) < Real.exp (2 * Real.pi) ∧
      (10 : ℝ) ^ 55 * (observedDarkEnergyDensityGeV4 / observedPlanckMassGeV ^ 4) <
        Real.exp (-bpstInstantonAction ((243 : ℝ) / 10)))) := by
  have h1 := thm_qmgw_double_cover_2t_sl23_and_boundary_cp_vanishing_wall
  have h2 := thm_qmgw_goldberger_wise_cusp_stabilization_and_bpst_instanton_depth
  have h3 := sl2z_modular_potential_symmetry_and_cp_pairs
  have hGJ := georgi_jarlskog_obstruction_and_spin10_span
  rcases h1 with ⟨hRep, ⟨_, hBnd⟩, hRay⟩
  rcases hRay with ⟨_, _, _, _, _, _, _, _, hTauMem, hRayIm, hRayRePos, hRayReLtHalf, _, hRayReNe0, _, hRayNormGt1, _⟩
  rcases h2 with ⟨⟨_, _, hCusp⟩, ⟨hCasW, _⟩, ⟨hBps, hRed, hSusy, hSens⟩⟩
  rcases hCusp with ⟨_, _, _, _, _, h2f57, h2f15, _⟩
  have hTauLFixed : cpReflectNegHalf tauLeptonWin = tauLeptonWin := by
    have hTauIm : 0 < tauLeptonWin.im := by
      unfold tauLeptonWin
      have hω := omega3_algebraic_props
      have h108 : (108 : ℂ) = ((108 : ℝ) : ℂ) := by norm_num
      rw [Complex.add_im, hω.2.2.1, h108, Complex.div_ofReal_im]
      simp
      have hs3 : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
      linarith
    exact (h3.1.2.2.1 tauLeptonWin hTauIm).2.2.1.mpr (by linarith [hBnd.2.2.2.2.2.1])
  have hRayFD : InOpenFundDom tauZ36Ray130 :=
    ⟨hRayIm, by linarith, hRayReLtHalf, hRayNormGt1⟩
  have hRayCP0Ne : cpReflect0 tauZ36Ray130 ≠ tauZ36Ray130 :=
    mt (h3.1.2.2.1 tauZ36Ray130 hRayIm).1.mp hRayReNe0
  exact ⟨h3, hGJ,
    ⟨⟨hTauLFixed, hRayFD, hRayCP0Ne, hTauMem, hRep.1, hRep.2.2.1, hRep.2.2.2.2.2.2.2.2.1⟩,
     ⟨fun c0 c4 k hc4 hk => (hCasW c0 c4 k hc4 hk).2.2.2,
      h2f57.1, h2f57.2, h2f15.1, h2f15.2⟩,
     ⟨hBps.1, hBps.2.1, hRed.2.2.2, hSens.2.1, hSusy.2.2⟩⟩⟩

end QuarkDoubleCover2TModuliStabilizationAndGoldbergerWiseCusp
end Vibe

end
