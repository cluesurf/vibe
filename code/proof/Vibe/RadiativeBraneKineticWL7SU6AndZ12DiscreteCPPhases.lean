module

public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Complex.Arg
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Matrix.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.MeanValue
import Mathlib.Analysis.SpecialFunctions.Log.Deriv
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Radiative Brane-Kinetic Normalization WL7 SU(6) Mixing and Z_12 Discrete CP Phases

Scope: Three explicit-witness, custom-axiom-free (standard Lean/Mathlib axioms only) Lean 4.35.0
public headline theorems formalizing:
(1) exact 1-loop Standard Model and `CAND_A14` Pati-Salam `G_{422}` Yukawa gauge anomalous
    dimensions wired directly into 1-loop gauge-only (+ universal flavor-blind Higgs-trace `T`)
    `HasDerivAt` ODEs (`y_q / y_l` invariance from `M_GUT` to `M_PS`, exact SM double-ratio
    `(y_d / y_e) / (y_s / y_μ)` invariance), plus `C_2(SU(2)_L)` BKT absorption into `(g_0, Λ_W)`
    and general `(δ_3, δ_2, δ_Y)` intra-sector ratio and unitary/Takagi diagonalization invariance,
(2) exact `branchSu6ToSu5` homomorphism preserving dimension and cubic anomaly universally,
    instantiated on both `3 × 15̄ + 6 × 6` and `3 × 15 + 6 × 6̄`, `5̄`-selective zero-mode
    projection, `10`-plet protection derived from `m_mix = 0`, entrywise/diagonal `α_Y = 0`
    obstruction, and `24_H` hypercharge doublet-triplet splitting on `M_{d^c} > 0, M_L > 0`,
(3) exact `3 × 3` Jarlskog trace-determinant identity, unitary generalized-CP conservation
    `U_L Y^* U_R = Y ⇒ J = 0` (including `U = diag(1, ω, ω²)` invariance under real profiles),
    generalized-CP `ℤ_{12}` twist flip `k ↦ (12 - k % 12) % 12` and `k % 6 = 0 ⇒ J = 0`, and
    quartic Yukawa plaquette `Complex.arg` and non-vanishing invariance under real positive profiles.

Does not prove: Fixed QFT/Lie inputs (Casimir factor `3`, multiplet charges, `A(Λ^2(N)) = N - 4`,
`2 × 2` zero-mode ansatz). Parts (2) and (3) of Headline 1 formalize strictly 1-loop gauge-only
(+ universal flavor-blind Higgs-trace `T`) running and neglect 1-loop Yukawa self-coupling and
CKM flavor-mixing terms `±(3 / 2) Yᴴ Y` (`y_t^2, y_b^2, y_τ^2`), which is why light-generation
`(y_d / y_e) / (y_s / y_μ)` is exact at 1-loop gauge-only level and drifts by `+0.020%` in full
matrix RGE. Also does not prove 2/3-loop matrix RGE integration, PDG threshold matching, `χ^2` /
`AIC` / `BIC` parameter fits, singular-value invariance of non-diagonal `3 × 3` textures or
Weinberg `diag(c_g) M_ν diag(c_g)` under generation-dependent `α_Y = 0` mixing, or constancy of
physical `δ_CKM` under real eigenvector magnitude re-weighting (verified in the companion TS lab).

Headline theorems:
1. `Vibe.RadiativeBraneKineticWL7SU6AndZ12DiscreteCPPhases.thm_cand_a14_yukawa_rg_double_ratio_invariance_and_su2_bkt_absorption`
2. `Vibe.RadiativeBraneKineticWL7SU6AndZ12DiscreteCPPhases.thm_wl7_su6_fivebar_doublet_triplet_mixing_and_su5_symmetry_obstruction`
3. `Vibe.RadiativeBraneKineticWL7SU6AndZ12DiscreteCPPhases.thm_z12_orbifold_cp_conjugation_jarlskog_flip_and_real_profile_phase_invariance`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace RadiativeBraneKineticWL7SU6AndZ12DiscreteCPPhases

open Matrix

/-! ## Section 1: Standard Model and `CAND_A14` Pati-Salam 1-Loop Yukawa RG and `SU(2)_L` BKT Absorption -/

/-- Exact gauge representation invariants `(C_2(SU(3)_C), C_2(SU(2)_L), Y)` of a chiral Standard
    Model fermion multiplet. -/
structure StandardModelMultipletCharges where
  colorCasimir : ℝ
  weakCasimir : ℝ
  hypercharge : ℝ

/-- Left-handed quark doublet `Q ~ (3, 2, 1 / 6)`. -/
def multipletQuarkDoublet : StandardModelMultipletCharges :=
  { colorCasimir := 4 / 3
    weakCasimir := 3 / 4
    hypercharge := 1 / 6 }

/-- Left-handed conjugate up-type quark singlet `u^c ~ (3̄, 1, -2 / 3)`. -/
def multipletUpSinglet : StandardModelMultipletCharges :=
  { colorCasimir := 4 / 3
    weakCasimir := 0
    hypercharge := -(2 / 3) }

/-- Left-handed conjugate down-type quark singlet `d^c ~ (3̄, 1, 1 / 3)`. -/
def multipletDownSinglet : StandardModelMultipletCharges :=
  { colorCasimir := 4 / 3
    weakCasimir := 0
    hypercharge := 1 / 3 }

/-- Left-handed lepton doublet `L ~ (1, 2, -1 / 2)`. -/
def multipletLeptonDoublet : StandardModelMultipletCharges :=
  { colorCasimir := 0
    weakCasimir := 3 / 4
    hypercharge := -(1 / 2) }

/-- Left-handed conjugate charged-lepton singlet `e^c ~ (1, 1, 1)`. -/
def multipletElectronSinglet : StandardModelMultipletCharges :=
  { colorCasimir := 0
    weakCasimir := 0
    hypercharge := 1 }

/-- Exact 1-loop Standard Model Yukawa gauge anomalous-dimension combination derived from the
    quadratic Casimirs of the coupled chiral multiplets in GUT-normalized `(g_1, g_2, g_3)`:
    `γ_f^{(1)} = 3 ((3 / 5) (Y_L^2 + Y_R^2) g_1^2 + (C_2^{(2)}(L) + C_2^{(2)}(R)) g_2^2 +
                    (C_2^{(3)}(L) + C_2^{(3)}(R)) g_3^2)`. -/
def standardModelYukawaGaugeDimension
    (leftMultiplet rightMultiplet : StandardModelMultipletCharges)
    (couplingOne couplingTwo couplingThree : ℝ) : ℝ :=
  3 * ((3 / 5) * (leftMultiplet.hypercharge ^ 2 + rightMultiplet.hypercharge ^ 2) * couplingOne ^ 2 +
       (leftMultiplet.weakCasimir + rightMultiplet.weakCasimir) * couplingTwo ^ 2 +
       (leftMultiplet.colorCasimir + rightMultiplet.colorCasimir) * couplingThree ^ 2)

/-- Exact 1-loop Standard Model up-type Yukawa gauge anomalous dimension `γ_u^{(1)}`. -/
def standardModelUpYukawaGaugeDimension (couplingOne couplingTwo couplingThree : ℝ) : ℝ :=
  standardModelYukawaGaugeDimension
    multipletQuarkDoublet multipletUpSinglet couplingOne couplingTwo couplingThree

/-- Exact 1-loop Standard Model down-type Yukawa gauge anomalous dimension `γ_d^{(1)}`. -/
def standardModelDownYukawaGaugeDimension (couplingOne couplingTwo couplingThree : ℝ) : ℝ :=
  standardModelYukawaGaugeDimension
    multipletQuarkDoublet multipletDownSinglet couplingOne couplingTwo couplingThree

/-- Exact 1-loop Standard Model charged-lepton Yukawa gauge anomalous dimension `γ_e^{(1)}`. -/
def standardModelLeptonYukawaGaugeDimension (couplingOne couplingTwo couplingThree : ℝ) : ℝ :=
  standardModelYukawaGaugeDimension
    multipletLeptonDoublet multipletElectronSinglet couplingOne couplingTwo couplingThree

/-- Exact Pati-Salam `G_{422} = SU(4)_C × SU(2)_L × SU(2)_R` quadratic Casimirs of a chiral
    matter multiplet. -/
structure PatiSalamMultipletCharges where
  colorFourCasimir : ℝ
  leftTwoCasimir : ℝ
  rightTwoCasimir : ℝ

/-- Unified left-handed quark-lepton multiplet `F_L = (4, 2, 1)` (`C_2(4) = 15 / 8, C_2(2_L) = 3 / 4`). -/
def patiSalamLeftMultiplet : PatiSalamMultipletCharges :=
  { colorFourCasimir := 15 / 8
    leftTwoCasimir := 3 / 4
    rightTwoCasimir := 0 }

/-- Unified right-handed conjugate quark-lepton multiplet `F_R^c = (4̄, 1, 2)`
    (`C_2(4̄) = 15 / 8, C_2(2_R) = 3 / 4`). -/
def patiSalamRightMultiplet : PatiSalamMultipletCharges :=
  { colorFourCasimir := 15 / 8
    leftTwoCasimir := 0
    rightTwoCasimir := 3 / 4 }

/-- Exact 1-loop Pati-Salam `G_{422}` Yukawa gauge anomalous dimension derived from
    `3 (C_2(F_L) + C_2(F_R^c))` across `(SU(4)_C, SU(2)_L, SU(2)_R)`. -/
def patiSalamYukawaGaugeDimension
    (leftMultiplet rightMultiplet : PatiSalamMultipletCharges)
    (couplingFour couplingLeft couplingRight : ℝ) : ℝ :=
  3 * ((leftMultiplet.colorFourCasimir + rightMultiplet.colorFourCasimir) * couplingFour ^ 2 +
       (leftMultiplet.leftTwoCasimir + rightMultiplet.leftTwoCasimir) * couplingLeft ^ 2 +
       (leftMultiplet.rightTwoCasimir + rightMultiplet.rightTwoCasimir) * couplingRight ^ 2)

/-- Exact 1-loop `G_{422}` quark Yukawa gauge anomalous dimension (quarks live in `(4, 2, 1)` and
    `(4̄, 1, 2)`). -/
def patiSalamQuarkYukawaGaugeDimension (couplingFour couplingLeft couplingRight : ℝ) : ℝ :=
  patiSalamYukawaGaugeDimension
    patiSalamLeftMultiplet patiSalamRightMultiplet couplingFour couplingLeft couplingRight

/-- Exact 1-loop `G_{422}` lepton Yukawa gauge anomalous dimension (leptons live in the same
    `(4, 2, 1)` and `(4̄, 1, 2)` multiplets as quarks). -/
def patiSalamLeptonYukawaGaugeDimension (couplingFour couplingLeft couplingRight : ℝ) : ℝ :=
  patiSalamYukawaGaugeDimension
    patiSalamLeftMultiplet patiSalamRightMultiplet couplingFour couplingLeft couplingRight

/-- First-versus-second generation down-to-lepton Yukawa double ratio
    `(y_d / y_e) / (y_s / y_μ)`. -/
def downLeptonDoubleRatio (yukawaDown yukawaStrange yukawaElectron yukawaMuon : ℝ) : ℝ :=
  (yukawaDown / yukawaElectron) / (yukawaStrange / yukawaMuon)

/-- Universal generation-independent gauge-invariant brane-kinetic normalization factor
    `Z_r(δ_3, δ_2, δ_Y) = 1 + δ_3 C_2(SU(3)_C) + δ_2 C_2(SU(2)_L) + δ_Y Y^2`. -/
def braneKineticFactor
    (multiplet : StandardModelMultipletCharges)
    (deltaColor deltaWeak deltaHypercharge : ℝ) : ℝ :=
  1 + deltaColor * multiplet.colorCasimir +
    deltaWeak * multiplet.weakCasimir +
    deltaHypercharge * multiplet.hypercharge ^ 2

/-- Canonical 4D Dirac Yukawa sector rescaling `(√Z_L √Z_R)^{-1}` induced by universal
    brane-kinetic normalization on chiral multiplets `(L, R)`. -/
def diracSectorRescaling
    (leftMultiplet rightMultiplet : StandardModelMultipletCharges)
    (deltaColor deltaWeak deltaHypercharge : ℝ) : ℝ :=
  (Real.sqrt (braneKineticFactor leftMultiplet deltaColor deltaWeak deltaHypercharge) *
    Real.sqrt (braneKineticFactor rightMultiplet deltaColor deltaWeak deltaHypercharge))⁻¹

/-- Canonical 4D dimension-5 Weinberg neutrino operator rescaling `Z_L^{-1}` induced by universal
    brane-kinetic normalization on the lepton doublet `L`. -/
def weinbergSectorRescaling (deltaColor deltaWeak deltaHypercharge : ℝ) : ℝ :=
  (braneKineticFactor multipletLeptonDoublet deltaColor deltaWeak deltaHypercharge)⁻¹

/-- Real diagonal profile sandwich `diag(leftProfile) * innerMatrix * diag(rightProfile)` used
    for warped 5D bulk localization, brane-kinetic normalization, and `WL7` mixing profiles. -/
def applyDiagonalProfileSandwich
    (leftProfile rightProfile : Fin 3 → ℝ)
    (innerMatrix : Matrix (Fin 3) (Fin 3) ℂ) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.diagonal (fun row => (leftProfile row : ℂ)) *
    innerMatrix *
    Matrix.diagonal (fun column => (rightProfile column : ℂ))

private theorem standardModel_yukawa_gauge_dimensions_closed_form
    (couplingOne couplingTwo couplingThree : ℝ) :
    standardModelUpYukawaGaugeDimension couplingOne couplingTwo couplingThree =
      (17 / 20) * couplingOne ^ 2 + (9 / 4) * couplingTwo ^ 2 + 8 * couplingThree ^ 2 ∧
    standardModelDownYukawaGaugeDimension couplingOne couplingTwo couplingThree =
      (1 / 4) * couplingOne ^ 2 + (9 / 4) * couplingTwo ^ 2 + 8 * couplingThree ^ 2 ∧
    standardModelLeptonYukawaGaugeDimension couplingOne couplingTwo couplingThree =
      (9 / 4) * couplingOne ^ 2 + (9 / 4) * couplingTwo ^ 2 ∧
    standardModelDownYukawaGaugeDimension couplingOne couplingTwo couplingThree -
        standardModelLeptonYukawaGaugeDimension couplingOne couplingTwo couplingThree =
      8 * couplingThree ^ 2 - 2 * couplingOne ^ 2 := by
  unfold standardModelUpYukawaGaugeDimension standardModelDownYukawaGaugeDimension
    standardModelLeptonYukawaGaugeDimension standardModelYukawaGaugeDimension
    multipletQuarkDoublet multipletUpSinglet multipletDownSinglet
    multipletLeptonDoublet multipletElectronSinglet
  refine ⟨by ring, by ring, by ring, by ring⟩

private theorem patiSalam_yukawa_gauge_blindness
    (couplingFour couplingLeft couplingRight : ℝ) :
    patiSalamQuarkYukawaGaugeDimension couplingFour couplingLeft couplingRight =
      (45 / 4) * couplingFour ^ 2 + (9 / 4) * couplingLeft ^ 2 + (9 / 4) * couplingRight ^ 2 ∧
    patiSalamLeptonYukawaGaugeDimension couplingFour couplingLeft couplingRight =
      (45 / 4) * couplingFour ^ 2 + (9 / 4) * couplingLeft ^ 2 + (9 / 4) * couplingRight ^ 2 ∧
    patiSalamQuarkYukawaGaugeDimension couplingFour couplingLeft couplingRight -
        patiSalamLeptonYukawaGaugeDimension couplingFour couplingLeft couplingRight = 0 := by
  unfold patiSalamQuarkYukawaGaugeDimension patiSalamLeptonYukawaGaugeDimension
    patiSalamYukawaGaugeDimension patiSalamLeftMultiplet patiSalamRightMultiplet
  refine ⟨by ring, by ring, by ring⟩

private theorem hasDerivAt_log_from_multiplicative_ode
    {coupling rate : ℝ → ℝ} {scale : ℝ}
    (hPositive : 0 < coupling scale)
    (hOde : HasDerivAt coupling (rate scale * coupling scale) scale) :
    HasDerivAt (fun s => Real.log (coupling s)) (rate scale) scale := by
  have hNonzero : coupling scale ≠ 0 := ne_of_gt hPositive
  have hLog := hOde.log hNonzero
  have hSimplify : rate scale * coupling scale / coupling scale = rate scale := by
    field_simp [hNonzero]
  simpa [hSimplify] using hLog

private theorem hasDerivAt_ratio_from_multiplicative_odes
    {numerator denominator rateNumerator rateDenominator : ℝ → ℝ} {scale : ℝ}
    (hDenominatorPositive : 0 < denominator scale)
    (hOdeNumerator : HasDerivAt numerator (rateNumerator scale * numerator scale) scale)
    (hOdeDenominator : HasDerivAt denominator (rateDenominator scale * denominator scale) scale) :
    HasDerivAt (fun s => numerator s / denominator s)
      ((rateNumerator scale - rateDenominator scale) * (numerator scale / denominator scale))
      scale := by
  have hDenominatorNonzero : denominator scale ≠ 0 := ne_of_gt hDenominatorPositive
  have hDiv := hOdeNumerator.div hOdeDenominator hDenominatorNonzero
  have hAlgebra :
      (rateNumerator scale * numerator scale * denominator scale -
        numerator scale * (rateDenominator scale * denominator scale)) /
        denominator scale ^ 2 =
      (rateNumerator scale - rateDenominator scale) * (numerator scale / denominator scale) := by
    field_simp [hDenominatorNonzero]
  exact hDiv.congr_deriv hAlgebra

private theorem hasDerivAt_ratio_zero_when_rates_equal
    {numerator denominator rate : ℝ → ℝ} {scale : ℝ}
    (hNumeratorPositive : 0 < numerator scale)
    (hDenominatorPositive : 0 < denominator scale)
    (hOdeNumerator : HasDerivAt numerator (rate scale * numerator scale) scale)
    (hOdeDenominator : HasDerivAt denominator (rate scale * denominator scale) scale) :
    HasDerivAt (fun s => numerator s / denominator s) 0 scale ∧
    HasDerivAt (fun s => Real.log (numerator s / denominator s)) 0 scale := by
  have hRatio :=
    hasDerivAt_ratio_from_multiplicative_odes hDenominatorPositive hOdeNumerator hOdeDenominator
  have hRatioZero : HasDerivAt (fun s => numerator s / denominator s) 0 scale := by
    simpa [sub_self, zero_mul] using hRatio
  have hRatioPos : 0 < numerator scale / denominator scale :=
    div_pos hNumeratorPositive hDenominatorPositive
  have hLogZero : HasDerivAt (fun s => Real.log (numerator s / denominator s)) 0 scale := by
    have hLog := hRatioZero.log (ne_of_gt hRatioPos)
    simpa [zero_div] using hLog
  exact ⟨hRatioZero, hLogZero⟩

private theorem ratio_constant_when_rates_equal_everywhere
    {numerator denominator rate : ℝ → ℝ}
    (hNumeratorPositive : ∀ s, 0 < numerator s)
    (hDenominatorPositive : ∀ s, 0 < denominator s)
    (hOdeNumerator : ∀ s, HasDerivAt numerator (rate s * numerator s) s)
    (hOdeDenominator : ∀ s, HasDerivAt denominator (rate s * denominator s) s)
    (scaleInitial scaleFinal : ℝ) :
    numerator scaleFinal / denominator scaleFinal =
      numerator scaleInitial / denominator scaleInitial ∧
    (numerator scaleFinal / denominator scaleFinal) /
      (numerator scaleInitial / denominator scaleInitial) = 1 := by
  have hDerivAll : ∀ s, HasDerivAt (fun u => numerator u / denominator u) 0 s :=
    fun s => (hasDerivAt_ratio_zero_when_rates_equal
      (hNumeratorPositive s) (hDenominatorPositive s) (hOdeNumerator s) (hOdeDenominator s)).1
  have hEqual :
      numerator scaleFinal / denominator scaleFinal =
      numerator scaleInitial / denominator scaleInitial :=
    is_const_of_deriv_eq_zero
      (fun s => (hDerivAll s).differentiableAt)
      (fun s => (hDerivAll s).deriv)
      scaleFinal scaleInitial
  have hInitPos : 0 < numerator scaleInitial / denominator scaleInitial :=
    div_pos (hNumeratorPositive scaleInitial) (hDenominatorPositive scaleInitial)
  refine ⟨hEqual, ?_⟩
  rw [hEqual, div_self (ne_of_gt hInitPos)]

private theorem algebraic_double_ratio_invariance
    (scaleDown scaleLepton yukawaDown yukawaStrange yukawaElectron yukawaMuon : ℝ)
    (hScaleDownPositive : 0 < scaleDown) (hScaleLeptonPositive : 0 < scaleLepton)
    (hElectronNonzero : yukawaElectron ≠ 0) (hStrangeNonzero : yukawaStrange ≠ 0)
    (hMuonNonzero : yukawaMuon ≠ 0) :
    downLeptonDoubleRatio (scaleDown * yukawaDown) (scaleDown * yukawaStrange)
      (scaleLepton * yukawaElectron) (scaleLepton * yukawaMuon) =
    downLeptonDoubleRatio yukawaDown yukawaStrange yukawaElectron yukawaMuon := by
  unfold downLeptonDoubleRatio
  have hScaleDownNonzero : scaleDown ≠ 0 := ne_of_gt hScaleDownPositive
  have hScaleLeptonNonzero : scaleLepton ≠ 0 := ne_of_gt hScaleLeptonPositive
  field_simp [hScaleDownNonzero, hScaleLeptonNonzero, hElectronNonzero, hStrangeNonzero, hMuonNonzero]

private theorem hasDerivAt_double_ratio_zero_from_generation_blind_odes
    {yukawaDown yukawaStrange yukawaElectron yukawaMuon rateDown rateLepton : ℝ → ℝ}
    {scale : ℝ}
    (hDownPositive : 0 < yukawaDown scale)
    (hStrangePositive : 0 < yukawaStrange scale)
    (hElectronPositive : 0 < yukawaElectron scale)
    (hMuonPositive : 0 < yukawaMuon scale)
    (hOdeDown : HasDerivAt yukawaDown (rateDown scale * yukawaDown scale) scale)
    (hOdeStrange : HasDerivAt yukawaStrange (rateDown scale * yukawaStrange scale) scale)
    (hOdeElectron : HasDerivAt yukawaElectron (rateLepton scale * yukawaElectron scale) scale)
    (hOdeMuon : HasDerivAt yukawaMuon (rateLepton scale * yukawaMuon scale) scale) :
    HasDerivAt (fun s => Real.log (yukawaDown s)) (rateDown scale) scale ∧
    HasDerivAt (fun s => Real.log (yukawaElectron s)) (rateLepton scale) scale ∧
    HasDerivAt
      (fun s => downLeptonDoubleRatio (yukawaDown s) (yukawaStrange s)
        (yukawaElectron s) (yukawaMuon s))
      0 scale ∧
    HasDerivAt
      (fun s => Real.log (downLeptonDoubleRatio (yukawaDown s) (yukawaStrange s)
        (yukawaElectron s) (yukawaMuon s)))
      0 scale := by
  have hLogDown := hasDerivAt_log_from_multiplicative_ode hDownPositive hOdeDown
  have hLogElectron := hasDerivAt_log_from_multiplicative_ode hElectronPositive hOdeElectron
  have hRatioOne :=
    hasDerivAt_ratio_from_multiplicative_odes hElectronPositive hOdeDown hOdeElectron
  have hRatioTwo :=
    hasDerivAt_ratio_from_multiplicative_odes hMuonPositive hOdeStrange hOdeMuon
  have hRatioOnePos : 0 < yukawaDown scale / yukawaElectron scale :=
    div_pos hDownPositive hElectronPositive
  have hRatioTwoPos : 0 < yukawaStrange scale / yukawaMuon scale :=
    div_pos hStrangePositive hMuonPositive
  have hDouble :=
    hasDerivAt_ratio_zero_when_rates_equal
      (numerator := fun s => yukawaDown s / yukawaElectron s)
      (denominator := fun s => yukawaStrange s / yukawaMuon s)
      (rate := fun s => rateDown s - rateLepton s)
      hRatioOnePos hRatioTwoPos hRatioOne hRatioTwo
  exact ⟨hLogDown, hLogElectron, hDouble.1, hDouble.2⟩

private theorem su2_brane_kinetic_exact_absorption
    (deltaWeak : ℝ) (hDoubletPositive : 0 < 1 + (3 / 4) * deltaWeak) :
    braneKineticFactor multipletQuarkDoublet 0 deltaWeak 0 = 1 + (3 / 4) * deltaWeak ∧
    braneKineticFactor multipletLeptonDoublet 0 deltaWeak 0 = 1 + (3 / 4) * deltaWeak ∧
    braneKineticFactor multipletUpSinglet 0 deltaWeak 0 = 1 ∧
    braneKineticFactor multipletDownSinglet 0 deltaWeak 0 = 1 ∧
    braneKineticFactor multipletElectronSinglet 0 deltaWeak 0 = 1 ∧
    diracSectorRescaling multipletQuarkDoublet multipletUpSinglet 0 deltaWeak 0 =
      (Real.sqrt (1 + (3 / 4) * deltaWeak))⁻¹ ∧
    diracSectorRescaling multipletQuarkDoublet multipletDownSinglet 0 deltaWeak 0 =
      (Real.sqrt (1 + (3 / 4) * deltaWeak))⁻¹ ∧
    diracSectorRescaling multipletLeptonDoublet multipletElectronSinglet 0 deltaWeak 0 =
      (Real.sqrt (1 + (3 / 4) * deltaWeak))⁻¹ ∧
    weinbergSectorRescaling 0 deltaWeak 0 = (1 + (3 / 4) * deltaWeak)⁻¹ ∧
    (0 < (Real.sqrt (1 + (3 / 4) * deltaWeak))⁻¹) ∧
    (0 < (1 + (3 / 4) * deltaWeak)⁻¹) := by
  have hQ : braneKineticFactor multipletQuarkDoublet 0 deltaWeak 0 = 1 + (3 / 4) * deltaWeak := by
    unfold braneKineticFactor multipletQuarkDoublet
    ring
  have hL : braneKineticFactor multipletLeptonDoublet 0 deltaWeak 0 = 1 + (3 / 4) * deltaWeak := by
    unfold braneKineticFactor multipletLeptonDoublet
    ring
  have hU : braneKineticFactor multipletUpSinglet 0 deltaWeak 0 = 1 := by
    unfold braneKineticFactor multipletUpSinglet
    ring
  have hD : braneKineticFactor multipletDownSinglet 0 deltaWeak 0 = 1 := by
    unfold braneKineticFactor multipletDownSinglet
    ring
  have hE : braneKineticFactor multipletElectronSinglet 0 deltaWeak 0 = 1 := by
    unfold braneKineticFactor multipletElectronSinglet
    ring
  have hDiracU :
      diracSectorRescaling multipletQuarkDoublet multipletUpSinglet 0 deltaWeak 0 =
      (Real.sqrt (1 + (3 / 4) * deltaWeak))⁻¹ := by
    unfold diracSectorRescaling
    rw [hQ, hU, Real.sqrt_one, mul_one]
  have hDiracD :
      diracSectorRescaling multipletQuarkDoublet multipletDownSinglet 0 deltaWeak 0 =
      (Real.sqrt (1 + (3 / 4) * deltaWeak))⁻¹ := by
    unfold diracSectorRescaling
    rw [hQ, hD, Real.sqrt_one, mul_one]
  have hDiracE :
      diracSectorRescaling multipletLeptonDoublet multipletElectronSinglet 0 deltaWeak 0 =
      (Real.sqrt (1 + (3 / 4) * deltaWeak))⁻¹ := by
    unfold diracSectorRescaling
    rw [hL, hE, Real.sqrt_one, mul_one]
  have hWeinberg : weinbergSectorRescaling 0 deltaWeak 0 = (1 + (3 / 4) * deltaWeak)⁻¹ := by
    unfold weinbergSectorRescaling
    rw [hL]
  exact ⟨hQ, hL, hU, hD, hE, hDiracU, hDiracD, hDiracE, hWeinberg,
    inv_pos.mpr (Real.sqrt_pos.mpr hDoubletPositive), inv_pos.mpr hDoubletPositive⟩

private theorem real_scalar_matrix_diagonalization_invariance
    (scaleFactor : ℝ) (yukawa unitary diagonalMatrix : Matrix (Fin 3) (Fin 3) ℂ)
    (hHermitianDiag : unitaryᴴ * (yukawaᴴ * yukawa) * unitary = diagonalMatrix) :
    unitaryᴴ * ((((scaleFactor : ℂ) • yukawa)ᴴ) * ((scaleFactor : ℂ) • yukawa)) * unitary =
      ((scaleFactor ^ 2 : ℝ) : ℂ) • diagonalMatrix := by
  have hStarReal : star (scaleFactor : ℂ) = (scaleFactor : ℂ) := Complex.conj_ofReal scaleFactor
  have hHerm :
      (((scaleFactor : ℂ) • yukawa)ᴴ) * ((scaleFactor : ℂ) • yukawa) =
      ((scaleFactor ^ 2 : ℝ) : ℂ) • (yukawaᴴ * yukawa) := by
    rw [Matrix.conjTranspose_smul, hStarReal, Matrix.smul_mul, Matrix.mul_smul, smul_smul]
    congr 1
    push_cast
    ring
  rw [hHerm, Matrix.mul_smul, Matrix.smul_mul, hHermitianDiag]

private theorem real_scalar_takagi_diagonalization_invariance
    (scaleFactor : ℝ) (neutrinoMatrix unitary diagonalMatrix : Matrix (Fin 3) (Fin 3) ℂ)
    (hTakagiDiag : unitaryᵀ * neutrinoMatrix * unitary = diagonalMatrix) :
    unitaryᵀ * ((scaleFactor : ℂ) • neutrinoMatrix) * unitary =
      (scaleFactor : ℂ) • diagonalMatrix := by
  rw [Matrix.mul_smul, Matrix.smul_mul, hTakagiDiag]

private theorem general_bkt_down_over_up_independent_of_delta_weak
    (deltaColor deltaWeak deltaHypercharge : ℝ)
    (hQuarkPos : 0 < braneKineticFactor multipletQuarkDoublet deltaColor deltaWeak deltaHypercharge)
    (hUpPos : 0 < braneKineticFactor multipletUpSinglet deltaColor deltaWeak deltaHypercharge)
    (hDownPos : 0 < braneKineticFactor multipletDownSinglet deltaColor deltaWeak deltaHypercharge) :
    braneKineticFactor multipletUpSinglet deltaColor deltaWeak deltaHypercharge =
      1 + (4 / 3) * deltaColor + (4 / 9) * deltaHypercharge ∧
    braneKineticFactor multipletDownSinglet deltaColor deltaWeak deltaHypercharge =
      1 + (4 / 3) * deltaColor + (1 / 9) * deltaHypercharge ∧
    diracSectorRescaling multipletQuarkDoublet multipletDownSinglet
        deltaColor deltaWeak deltaHypercharge /
      diracSectorRescaling multipletQuarkDoublet multipletUpSinglet
        deltaColor deltaWeak deltaHypercharge =
      Real.sqrt ((1 + (4 / 3) * deltaColor + (4 / 9) * deltaHypercharge) /
        (1 + (4 / 3) * deltaColor + (1 / 9) * deltaHypercharge)) := by
  have hUp :
      braneKineticFactor multipletUpSinglet deltaColor deltaWeak deltaHypercharge =
      1 + (4 / 3) * deltaColor + (4 / 9) * deltaHypercharge := by
    unfold braneKineticFactor multipletUpSinglet
    ring
  have hDown :
      braneKineticFactor multipletDownSinglet deltaColor deltaWeak deltaHypercharge =
      1 + (4 / 3) * deltaColor + (1 / 9) * deltaHypercharge := by
    unfold braneKineticFactor multipletDownSinglet
    ring
  refine ⟨hUp, hDown, ?_⟩
  unfold diracSectorRescaling
  have hSqrtQNe :
      Real.sqrt (braneKineticFactor multipletQuarkDoublet deltaColor deltaWeak deltaHypercharge) ≠ 0 :=
    ne_of_gt (Real.sqrt_pos.mpr hQuarkPos)
  have hSqrtUNe :
      Real.sqrt (braneKineticFactor multipletUpSinglet deltaColor deltaWeak deltaHypercharge) ≠ 0 :=
    ne_of_gt (Real.sqrt_pos.mpr hUpPos)
  have hSqrtDNe :
      Real.sqrt (braneKineticFactor multipletDownSinglet deltaColor deltaWeak deltaHypercharge) ≠ 0 :=
    ne_of_gt (Real.sqrt_pos.mpr hDownPos)
  have hRatio :
      (Real.sqrt (braneKineticFactor multipletQuarkDoublet deltaColor deltaWeak deltaHypercharge) *
        Real.sqrt (braneKineticFactor multipletDownSinglet deltaColor deltaWeak deltaHypercharge))⁻¹ /
      (Real.sqrt (braneKineticFactor multipletQuarkDoublet deltaColor deltaWeak deltaHypercharge) *
        Real.sqrt (braneKineticFactor multipletUpSinglet deltaColor deltaWeak deltaHypercharge))⁻¹ =
      Real.sqrt (braneKineticFactor multipletUpSinglet deltaColor deltaWeak deltaHypercharge) /
      Real.sqrt (braneKineticFactor multipletDownSinglet deltaColor deltaWeak deltaHypercharge) := by
    field_simp [hSqrtQNe, hSqrtUNe, hSqrtDNe]
  rw [hRatio, ← Real.sqrt_div (le_of_lt hUpPos), hUp, hDown]

/--
Headline Theorem 1: `CAND_A14` Pati-Salam quark-lepton gauge blindness, 1-loop Standard Model
gauge-only Yukawa double-ratio RG invariance, and exact `C_2(SU(2)_L)` brane-kinetic absorption.

Scope: Proves:
(1) exact 1-loop Standard Model Yukawa gauge anomalous dimensions derived from multiplet Casimirs
    (`γ_u = (17/20) g_1^2 + (9/4) g_2^2 + 8 g_3^2`,
     `γ_d = (1/4) g_1^2 + (9/4) g_2^2 + 8 g_3^2`,
     `γ_e = (9/4) g_1^2 + (9/4) g_2^2`,
     `γ_d - γ_e = 8 g_3^2 - 2 g_1^2`),
(2) exact `G_{422}` Pati-Salam quark-lepton gauge blindness (`γ_q^{PS} = γ_l^{PS} =
    (45/4) g_4^2 + (9/4) g_{2L}^2 + (9/4) g_{2R}^2`, `γ_q^{PS} - γ_l^{PS} = 0`) wired directly into
    strictly 1-loop gauge-only (+ universal flavor-blind Higgs-trace `T`) Mathlib `HasDerivAt`
    running ODEs (`(T - γ_q^{PS}) / (16 π^2)` versus `(T - γ_l^{PS}) / (16 π^2)`), yielding global
    `is_const_of_deriv_eq_zero` invariance of `y_q / y_l` along any `M_GUT → M_PS` interval,
(3) exact algebraic and Mathlib `HasDerivAt` strictly 1-loop SM gauge-only (+ universal
    flavor-blind Higgs-trace `T`) running ODE invariance of the generation double ratio
    `(y_d / y_e) / (y_s / y_μ)` wired directly with `(T - γ_d) / (16 π^2)` and `(T - γ_e) / (16 π^2)`
    (deriving `d/dt ln(y_d / y_e) = (2 g_1^2 - 8 g_3^2) / (16 π^2)`, `d/dt ln((y_d / y_e) / (y_s / y_μ)) = 0`,
    and global constancy across all RG scales),
(4) exact `C_2(SU(2)_L)` brane-kinetic absorption theorem (written in the `Y^{RL}` matrix
    convention where `Yᴴ * Y` acts on left-handed doublets): under pure `SU(2)_L` BKT
    `Z_r = 1 + δ_2 C_2(SU(2)_L)`, every Dirac Yukawa `(Y_u, Y_d, Y_e)` scales by the identical
    factor `(1 + (3/4) δ_2)^{-1/2}` (absorbed into `g_0`), the Weinberg dim-5 operator scales by
    `(1 + (3/4) δ_2)^{-1}` (absorbed into `Λ_W`), leaving every charged-fermion mass ratio,
    neutrino mass-squared ratio, and CKM/PMNS diagonalization identically invariant, and under
    general universal `(δ_3, δ_2, δ_Y)` BKT, the down-to-up ratio `s_d / s_u = √(Z_{u^c} / Z_{d^c})`
    is independent of `δ_2` while every intra-sector mass ratio, neutrino mass-squared ratio,
    generation double ratio, and unitary/Takagi diagonalization remains identically invariant.

Does not prove: Full 1-loop Yukawa self-coupling and CKM flavor-mixing terms `±(3 / 2) Yᴴ Y`
(`y_t^2, y_b^2, y_τ^2`) in Parts (2) and (3), which formalize strictly 1-loop gauge-only
(+ universal flavor-blind Higgs-trace `T`) running and explain why light-generation
`(y_d / y_e) / (y_s / y_μ)` is exact at 1-loop gauge-only level and drifts by `+0.020%` in full
matrix RGE. Also does not prove 2-loop or 3-loop numerical RK4 matrix RGE integration, QCD/QED
threshold matching below `M_Z`, or numerical 18-observable PDG `χ^2` / `AIC` / `BIC` fits.
-/
theorem thm_cand_a14_yukawa_rg_double_ratio_invariance_and_su2_bkt_absorption :
    -- (1) Exact 1-loop SM Yukawa gauge anomalous dimensions from multiplet Casimirs
    (∀ couplingOne couplingTwo couplingThree : ℝ,
      standardModelUpYukawaGaugeDimension couplingOne couplingTwo couplingThree =
        (17 / 20) * couplingOne ^ 2 + (9 / 4) * couplingTwo ^ 2 + 8 * couplingThree ^ 2 ∧
      standardModelDownYukawaGaugeDimension couplingOne couplingTwo couplingThree =
        (1 / 4) * couplingOne ^ 2 + (9 / 4) * couplingTwo ^ 2 + 8 * couplingThree ^ 2 ∧
      standardModelLeptonYukawaGaugeDimension couplingOne couplingTwo couplingThree =
        (9 / 4) * couplingOne ^ 2 + (9 / 4) * couplingTwo ^ 2 ∧
      standardModelDownYukawaGaugeDimension couplingOne couplingTwo couplingThree -
          standardModelLeptonYukawaGaugeDimension couplingOne couplingTwo couplingThree =
        8 * couplingThree ^ 2 - 2 * couplingOne ^ 2) ∧
    -- (2) Exact Pati-Salam G_{422} quark-lepton gauge blindness wired into 1-loop gauge-only ODEs
    ((∀ couplingFour couplingLeft couplingRight : ℝ,
        patiSalamQuarkYukawaGaugeDimension couplingFour couplingLeft couplingRight =
          (45 / 4) * couplingFour ^ 2 + (9 / 4) * couplingLeft ^ 2 + (9 / 4) * couplingRight ^ 2 ∧
        patiSalamLeptonYukawaGaugeDimension couplingFour couplingLeft couplingRight =
          (45 / 4) * couplingFour ^ 2 + (9 / 4) * couplingLeft ^ 2 + (9 / 4) * couplingRight ^ 2 ∧
        patiSalamQuarkYukawaGaugeDimension couplingFour couplingLeft couplingRight -
          patiSalamLeptonYukawaGaugeDimension couplingFour couplingLeft couplingRight = 0) ∧
     (∀ yukawaQuark yukawaLepton couplingFour couplingLeft couplingRight higgsTrace : ℝ → ℝ,
        let rateQuark := fun s =>
          (higgsTrace s -
            patiSalamQuarkYukawaGaugeDimension
              (couplingFour s) (couplingLeft s) (couplingRight s)) /
            (16 * Real.pi ^ 2)
        let rateLepton := fun s =>
          (higgsTrace s -
            patiSalamLeptonYukawaGaugeDimension
              (couplingFour s) (couplingLeft s) (couplingRight s)) /
            (16 * Real.pi ^ 2)
        (∀ s, 0 < yukawaQuark s) →
        (∀ s, 0 < yukawaLepton s) →
        (∀ s, HasDerivAt yukawaQuark (rateQuark s * yukawaQuark s) s) →
        (∀ s, HasDerivAt yukawaLepton (rateLepton s * yukawaLepton s) s) →
        (∀ s,
          HasDerivAt (fun u => yukawaQuark u / yukawaLepton u) 0 s ∧
          HasDerivAt (fun u => Real.log (yukawaQuark u / yukawaLepton u)) 0 s) ∧
        (∀ scaleInitial scaleFinal : ℝ,
          yukawaQuark scaleFinal / yukawaLepton scaleFinal =
            yukawaQuark scaleInitial / yukawaLepton scaleInitial ∧
          (yukawaQuark scaleFinal / yukawaLepton scaleFinal) /
            (yukawaQuark scaleInitial / yukawaLepton scaleInitial) = 1))) ∧
    -- (3) Exact 1-loop SM gauge-only double-ratio invariance (algebraic + Casimir-wired ODE)
    ((∀ scaleDown scaleLepton yukawaDown yukawaStrange yukawaElectron yukawaMuon : ℝ,
        0 < scaleDown → 0 < scaleLepton →
        yukawaElectron ≠ 0 → yukawaStrange ≠ 0 → yukawaMuon ≠ 0 →
        downLeptonDoubleRatio (scaleDown * yukawaDown) (scaleDown * yukawaStrange)
          (scaleLepton * yukawaElectron) (scaleLepton * yukawaMuon) =
        downLeptonDoubleRatio yukawaDown yukawaStrange yukawaElectron yukawaMuon) ∧
     (∀ yukawaDown yukawaStrange yukawaElectron yukawaMuon
          couplingOne couplingTwo couplingThree higgsTrace : ℝ → ℝ,
        let rateDown := fun s =>
          (higgsTrace s -
            standardModelDownYukawaGaugeDimension
              (couplingOne s) (couplingTwo s) (couplingThree s)) /
            (16 * Real.pi ^ 2)
        let rateLepton := fun s =>
          (higgsTrace s -
            standardModelLeptonYukawaGaugeDimension
              (couplingOne s) (couplingTwo s) (couplingThree s)) /
            (16 * Real.pi ^ 2)
        (∀ s, 0 < yukawaDown s) → (∀ s, 0 < yukawaStrange s) →
        (∀ s, 0 < yukawaElectron s) → (∀ s, 0 < yukawaMuon s) →
        (∀ s, HasDerivAt yukawaDown (rateDown s * yukawaDown s) s) →
        (∀ s, HasDerivAt yukawaStrange (rateDown s * yukawaStrange s) s) →
        (∀ s, HasDerivAt yukawaElectron (rateLepton s * yukawaElectron s) s) →
        (∀ s, HasDerivAt yukawaMuon (rateLepton s * yukawaMuon s) s) →
        (∀ s,
          HasDerivAt (fun u => Real.log (yukawaDown u)) (rateDown s) s ∧
          HasDerivAt (fun u => Real.log (yukawaElectron u)) (rateLepton s) s ∧
          HasDerivAt (fun u => Real.log (yukawaDown u / yukawaElectron u))
            ((2 * couplingOne s ^ 2 - 8 * couplingThree s ^ 2) / (16 * Real.pi ^ 2)) s ∧
          HasDerivAt
            (fun u => downLeptonDoubleRatio (yukawaDown u) (yukawaStrange u)
              (yukawaElectron u) (yukawaMuon u))
            0 s ∧
          HasDerivAt
            (fun u => Real.log (downLeptonDoubleRatio (yukawaDown u) (yukawaStrange u)
              (yukawaElectron u) (yukawaMuon u)))
            0 s) ∧
        (∀ scaleInitial scaleFinal : ℝ,
          downLeptonDoubleRatio (yukawaDown scaleFinal) (yukawaStrange scaleFinal)
            (yukawaElectron scaleFinal) (yukawaMuon scaleFinal) =
          downLeptonDoubleRatio (yukawaDown scaleInitial) (yukawaStrange scaleInitial)
            (yukawaElectron scaleInitial) (yukawaMuon scaleInitial)))) ∧
    -- (4) Exact C_2(SU(2)_L) brane-kinetic absorption and universal BKT invariance
    ((∀ deltaWeak : ℝ,
        0 < 1 + (3 / 4) * deltaWeak →
        let diracFactor := (Real.sqrt (1 + (3 / 4) * deltaWeak))⁻¹
        let weinbergFactor := (1 + (3 / 4) * deltaWeak)⁻¹
        diracSectorRescaling multipletQuarkDoublet multipletUpSinglet 0 deltaWeak 0 = diracFactor ∧
        diracSectorRescaling multipletQuarkDoublet multipletDownSinglet 0 deltaWeak 0 = diracFactor ∧
        diracSectorRescaling multipletLeptonDoublet multipletElectronSinglet 0 deltaWeak 0 = diracFactor ∧
        weinbergSectorRescaling 0 deltaWeak 0 = weinbergFactor ∧
        -- Exact absorption into global coupling g_0 and Weinberg cutoff Lambda_W
        (∀ globalCoupling weinbergCutoff : ℝ,
          (globalCoupling * Real.sqrt (1 + (3 / 4) * deltaWeak)) * diracFactor = globalCoupling ∧
          (weinbergCutoff / (1 + (3 / 4) * deltaWeak))⁻¹ * weinbergFactor = weinbergCutoff⁻¹) ∧
        -- All charged-fermion mass ratios and neutrino mass-squared ratios are identically invariant
        (∀ massOne massTwo : ℝ,
          massTwo ≠ 0 →
          (diracFactor * massOne) / (diracFactor * massTwo) = massOne / massTwo) ∧
        (∀ massOne massTwo massThree : ℝ,
          massThree ^ 2 - massOne ^ 2 ≠ 0 →
          ((weinbergFactor * massTwo) ^ 2 - (weinbergFactor * massOne) ^ 2) /
            ((weinbergFactor * massThree) ^ 2 - (weinbergFactor * massOne) ^ 2) =
          (massTwo ^ 2 - massOne ^ 2) / (massThree ^ 2 - massOne ^ 2)) ∧
        -- Exact CKM and PMNS unitary diagonalization invariance
        (∀ yukawaMatrix unitaryMatrix diagonalMatrix : Matrix (Fin 3) (Fin 3) ℂ,
          unitaryMatrixᴴ * (yukawaMatrixᴴ * yukawaMatrix) * unitaryMatrix = diagonalMatrix →
          unitaryMatrixᴴ *
              (((diracFactor : ℂ) • yukawaMatrix)ᴴ * ((diracFactor : ℂ) • yukawaMatrix)) *
              unitaryMatrix =
            ((diracFactor ^ 2 : ℝ) : ℂ) • diagonalMatrix) ∧
        (∀ neutrinoMatrix unitaryMatrix diagonalMatrix : Matrix (Fin 3) (Fin 3) ℂ,
          unitaryMatrixᵀ * neutrinoMatrix * unitaryMatrix = diagonalMatrix →
          unitaryMatrixᵀ * ((weinbergFactor : ℂ) • neutrinoMatrix) * unitaryMatrix =
            (weinbergFactor : ℂ) • diagonalMatrix)) ∧
     (∀ deltaColor deltaWeak deltaHypercharge : ℝ,
        0 < braneKineticFactor multipletQuarkDoublet deltaColor deltaWeak deltaHypercharge →
        0 < braneKineticFactor multipletUpSinglet deltaColor deltaWeak deltaHypercharge →
        0 < braneKineticFactor multipletDownSinglet deltaColor deltaWeak deltaHypercharge →
        0 < braneKineticFactor multipletLeptonDoublet deltaColor deltaWeak deltaHypercharge →
        0 < braneKineticFactor multipletElectronSinglet deltaColor deltaWeak deltaHypercharge →
        let scaleDown :=
          diracSectorRescaling multipletQuarkDoublet multipletDownSinglet
            deltaColor deltaWeak deltaHypercharge
        let scaleUp :=
          diracSectorRescaling multipletQuarkDoublet multipletUpSinglet
            deltaColor deltaWeak deltaHypercharge
        let scaleLepton :=
          diracSectorRescaling multipletLeptonDoublet multipletElectronSinglet
            deltaColor deltaWeak deltaHypercharge
        let scaleWeinberg :=
          weinbergSectorRescaling deltaColor deltaWeak deltaHypercharge
        scaleDown / scaleUp =
          Real.sqrt ((1 + (4 / 3) * deltaColor + (4 / 9) * deltaHypercharge) /
            (1 + (4 / 3) * deltaColor + (1 / 9) * deltaHypercharge)) ∧
        (∀ massOne massTwo : ℝ,
          massTwo ≠ 0 →
          (scaleUp * massOne) / (scaleUp * massTwo) = massOne / massTwo ∧
          (scaleDown * massOne) / (scaleDown * massTwo) = massOne / massTwo ∧
          (scaleLepton * massOne) / (scaleLepton * massTwo) = massOne / massTwo) ∧
        (∀ massOne massTwo massThree : ℝ,
          massThree ^ 2 - massOne ^ 2 ≠ 0 →
          ((scaleWeinberg * massTwo) ^ 2 - (scaleWeinberg * massOne) ^ 2) /
            ((scaleWeinberg * massThree) ^ 2 - (scaleWeinberg * massOne) ^ 2) =
          (massTwo ^ 2 - massOne ^ 2) / (massThree ^ 2 - massOne ^ 2)) ∧
        (∀ yukawaDown yukawaStrange yukawaElectron yukawaMuon : ℝ,
          yukawaElectron ≠ 0 → yukawaStrange ≠ 0 → yukawaMuon ≠ 0 →
          downLeptonDoubleRatio (scaleDown * yukawaDown) (scaleDown * yukawaStrange)
            (scaleLepton * yukawaElectron) (scaleLepton * yukawaMuon) =
          downLeptonDoubleRatio yukawaDown yukawaStrange yukawaElectron yukawaMuon) ∧
        (∀ yukawaMatrix unitaryMatrix diagonalMatrix : Matrix (Fin 3) (Fin 3) ℂ,
          unitaryMatrixᴴ * (yukawaMatrixᴴ * yukawaMatrix) * unitaryMatrix = diagonalMatrix →
          unitaryMatrixᴴ *
              (((scaleUp : ℂ) • yukawaMatrix)ᴴ * ((scaleUp : ℂ) • yukawaMatrix)) *
              unitaryMatrix =
            ((scaleUp ^ 2 : ℝ) : ℂ) • diagonalMatrix ∧
          unitaryMatrixᴴ *
              (((scaleDown : ℂ) • yukawaMatrix)ᴴ * ((scaleDown : ℂ) • yukawaMatrix)) *
              unitaryMatrix =
            ((scaleDown ^ 2 : ℝ) : ℂ) • diagonalMatrix ∧
          unitaryMatrixᴴ *
              (((scaleLepton : ℂ) • yukawaMatrix)ᴴ * ((scaleLepton : ℂ) • yukawaMatrix)) *
              unitaryMatrix =
            ((scaleLepton ^ 2 : ℝ) : ℂ) • diagonalMatrix) ∧
        (∀ neutrinoMatrix unitaryMatrix diagonalMatrix : Matrix (Fin 3) (Fin 3) ℂ,
          unitaryMatrixᵀ * neutrinoMatrix * unitaryMatrix = diagonalMatrix →
          unitaryMatrixᵀ * ((scaleWeinberg : ℂ) • neutrinoMatrix) * unitaryMatrix =
            (scaleWeinberg : ℂ) • diagonalMatrix))) := by
  refine ⟨?_, ⟨?_, ?_⟩, ⟨?_, ?_⟩, ⟨?_, ?_⟩⟩
  · intro couplingOne couplingTwo couplingThree
    exact standardModel_yukawa_gauge_dimensions_closed_form couplingOne couplingTwo couplingThree
  · intro couplingFour couplingLeft couplingRight
    exact patiSalam_yukawa_gauge_blindness couplingFour couplingLeft couplingRight
  · intro yukawaQuark yukawaLepton couplingFour couplingLeft couplingRight higgsTrace
    dsimp only
    intro hQPos hLPos hOdeQ hOdeL
    have hRatesEq : ∀ s,
        (higgsTrace s -
          patiSalamLeptonYukawaGaugeDimension
            (couplingFour s) (couplingLeft s) (couplingRight s)) /
          (16 * Real.pi ^ 2) =
        (higgsTrace s -
          patiSalamQuarkYukawaGaugeDimension
            (couplingFour s) (couplingLeft s) (couplingRight s)) /
          (16 * Real.pi ^ 2) := by
      intro s
      have hBlind :=
        (patiSalam_yukawa_gauge_blindness (couplingFour s) (couplingLeft s) (couplingRight s)).2.2
      have hDimEq :
          patiSalamLeptonYukawaGaugeDimension
            (couplingFour s) (couplingLeft s) (couplingRight s) =
          patiSalamQuarkYukawaGaugeDimension
            (couplingFour s) (couplingLeft s) (couplingRight s) := by
        linarith
      rw [hDimEq]
    set rateQuarkFn : ℝ → ℝ := fun u =>
      (higgsTrace u -
        patiSalamQuarkYukawaGaugeDimension
          (couplingFour u) (couplingLeft u) (couplingRight u)) /
        (16 * Real.pi ^ 2)
    have hOdeLMatch : ∀ s, HasDerivAt yukawaLepton (rateQuarkFn s * yukawaLepton s) s := by
      intro s
      simpa [rateQuarkFn, hRatesEq s] using hOdeL s
    refine ⟨fun s => hasDerivAt_ratio_zero_when_rates_equal (rate := rateQuarkFn)
        (hQPos s) (hLPos s) (hOdeQ s) (hOdeLMatch s),
      fun scaleInitial scaleFinal =>
        ratio_constant_when_rates_equal_everywhere (rate := rateQuarkFn)
          hQPos hLPos hOdeQ hOdeLMatch scaleInitial scaleFinal⟩
  · intro scaleDown scaleLepton yukawaDown yukawaStrange yukawaElectron yukawaMuon
      hDownPos hLeptonPos hENe hSNe hMuNe
    exact algebraic_double_ratio_invariance
      scaleDown scaleLepton yukawaDown yukawaStrange yukawaElectron yukawaMuon
      hDownPos hLeptonPos hENe hSNe hMuNe
  · intro yukawaDown yukawaStrange yukawaElectron yukawaMuon
      couplingOne couplingTwo couplingThree higgsTrace
    dsimp only
    intro hDPos hSPos hEPos hMuPos hOdeD hOdeS hOdeE hOdeMu
    set rateDownFn : ℝ → ℝ := fun u =>
      (higgsTrace u -
        standardModelDownYukawaGaugeDimension
          (couplingOne u) (couplingTwo u) (couplingThree u)) / (16 * Real.pi ^ 2)
    set rateLeptonFn : ℝ → ℝ := fun u =>
      (higgsTrace u -
        standardModelLeptonYukawaGaugeDimension
          (couplingOne u) (couplingTwo u) (couplingThree u)) / (16 * Real.pi ^ 2)
    have hPointwise : ∀ s,
        HasDerivAt (fun u => Real.log (yukawaDown u)) (rateDownFn s) s ∧
        HasDerivAt (fun u => Real.log (yukawaElectron u)) (rateLeptonFn s) s ∧
        HasDerivAt (fun u => Real.log (yukawaDown u / yukawaElectron u))
          ((2 * couplingOne s ^ 2 - 8 * couplingThree s ^ 2) / (16 * Real.pi ^ 2)) s ∧
        HasDerivAt
          (fun u => downLeptonDoubleRatio (yukawaDown u) (yukawaStrange u)
            (yukawaElectron u) (yukawaMuon u))
          0 s ∧
        HasDerivAt
          (fun u => Real.log (downLeptonDoubleRatio (yukawaDown u) (yukawaStrange u)
            (yukawaElectron u) (yukawaMuon u)))
          0 s := by
      intro s
      have hBase := hasDerivAt_double_ratio_zero_from_generation_blind_odes
        (rateDown := rateDownFn) (rateLepton := rateLeptonFn)
        (hDPos s) (hSPos s) (hEPos s) (hMuPos s) (hOdeD s) (hOdeS s) (hOdeE s) (hOdeMu s)
      have hRatio := hasDerivAt_ratio_from_multiplicative_odes
        (rateNumerator := rateDownFn) (rateDenominator := rateLeptonFn)
        (hEPos s) (hOdeD s) (hOdeE s)
      have hLogRatioRaw :=
        hasDerivAt_log_from_multiplicative_ode
          (coupling := fun u => yukawaDown u / yukawaElectron u)
          (rate := fun u => rateDownFn u - rateLeptonFn u)
          (div_pos (hDPos s) (hEPos s)) hRatio
      have hDimDiff :=
        (standardModel_yukawa_gauge_dimensions_closed_form
          (couplingOne s) (couplingTwo s) (couplingThree s)).2.2.2
      have hRateDiff :
          rateDownFn s - rateLeptonFn s =
          (2 * couplingOne s ^ 2 - 8 * couplingThree s ^ 2) / (16 * Real.pi ^ 2) := by
        dsimp only [rateDownFn, rateLeptonFn]
        rw [← sub_div]
        congr 1
        linarith
      exact ⟨hBase.1, hBase.2.1, hLogRatioRaw.congr_deriv hRateDiff, hBase.2.2.1, hBase.2.2.2⟩
    refine ⟨hPointwise, ?_⟩
    intro scaleInitial scaleFinal
    exact is_const_of_deriv_eq_zero
      (fun s => (hPointwise s).2.2.2.1.differentiableAt)
      (fun s => (hPointwise s).2.2.2.1.deriv)
      scaleFinal scaleInitial
  · intro deltaWeak hDoubletPos
    dsimp only
    have hAbs := su2_brane_kinetic_exact_absorption deltaWeak hDoubletPos
    have hSqrtNe : Real.sqrt (1 + (3 / 4) * deltaWeak) ≠ 0 :=
      ne_of_gt (Real.sqrt_pos.mpr hDoubletPos)
    have hDoubNe : 1 + (3 / 4) * deltaWeak ≠ 0 := ne_of_gt hDoubletPos
    have hDiracNe : (Real.sqrt (1 + (3 / 4) * deltaWeak))⁻¹ ≠ 0 := inv_ne_zero hSqrtNe
    have hWeinNe : (1 + (3 / 4) * deltaWeak)⁻¹ ≠ 0 := inv_ne_zero hDoubNe
    refine ⟨hAbs.2.2.2.2.2.1, hAbs.2.2.2.2.2.2.1, hAbs.2.2.2.2.2.2.2.1,
      hAbs.2.2.2.2.2.2.2.2.1, ?_, ?_, ?_, ?_, ?_⟩
    · intro globalCoupling weinbergCutoff
      constructor
      · rw [mul_assoc, mul_inv_cancel₀ hSqrtNe, mul_one]
      · rw [inv_div, div_mul_eq_mul_div, mul_inv_cancel₀ hDoubNe, one_div]
    · intro massOne massTwo hMassTwoNe
      exact mul_div_mul_left massOne massTwo hDiracNe
    · intro massOne massTwo massThree hDenomNe
      have hSqNe : ((1 + (3 / 4) * deltaWeak)⁻¹) ^ 2 ≠ 0 := pow_ne_zero 2 hWeinNe
      have hNum :
          ((1 + (3 / 4) * deltaWeak)⁻¹ * massTwo) ^ 2 -
            ((1 + (3 / 4) * deltaWeak)⁻¹ * massOne) ^ 2 =
          ((1 + (3 / 4) * deltaWeak)⁻¹) ^ 2 * (massTwo ^ 2 - massOne ^ 2) := by
        ring
      have hDen :
          ((1 + (3 / 4) * deltaWeak)⁻¹ * massThree) ^ 2 -
            ((1 + (3 / 4) * deltaWeak)⁻¹ * massOne) ^ 2 =
          ((1 + (3 / 4) * deltaWeak)⁻¹) ^ 2 * (massThree ^ 2 - massOne ^ 2) := by
        ring
      rw [hNum, hDen]
      exact mul_div_mul_left _ _ hSqNe
    · intro yukawaMatrix unitaryMatrix diagonalMatrix hDiag
      exact real_scalar_matrix_diagonalization_invariance
        (Real.sqrt (1 + (3 / 4) * deltaWeak))⁻¹ yukawaMatrix unitaryMatrix diagonalMatrix hDiag
    · intro neutrinoMatrix unitaryMatrix diagonalMatrix hDiag
      exact real_scalar_takagi_diagonalization_invariance
        (1 + (3 / 4) * deltaWeak)⁻¹ neutrinoMatrix unitaryMatrix diagonalMatrix hDiag
  · intro deltaColor deltaWeak deltaHypercharge hQPos hUPos hDPos hLPos hEPos
    dsimp only
    have hInd := general_bkt_down_over_up_independent_of_delta_weak
      deltaColor deltaWeak deltaHypercharge hQPos hUPos hDPos
    have hScaleUpPos :
        0 < diracSectorRescaling multipletQuarkDoublet multipletUpSinglet
              deltaColor deltaWeak deltaHypercharge := by
      unfold diracSectorRescaling
      exact inv_pos.mpr (mul_pos (Real.sqrt_pos.mpr hQPos) (Real.sqrt_pos.mpr hUPos))
    have hScaleDownPos :
        0 < diracSectorRescaling multipletQuarkDoublet multipletDownSinglet
              deltaColor deltaWeak deltaHypercharge := by
      unfold diracSectorRescaling
      exact inv_pos.mpr (mul_pos (Real.sqrt_pos.mpr hQPos) (Real.sqrt_pos.mpr hDPos))
    have hScaleLeptonPos :
        0 < diracSectorRescaling multipletLeptonDoublet multipletElectronSinglet
              deltaColor deltaWeak deltaHypercharge := by
      unfold diracSectorRescaling
      exact inv_pos.mpr (mul_pos (Real.sqrt_pos.mpr hLPos) (Real.sqrt_pos.mpr hEPos))
    have hScaleWeinbergPos :
        0 < weinbergSectorRescaling deltaColor deltaWeak deltaHypercharge := by
      unfold weinbergSectorRescaling
      exact inv_pos.mpr hLPos
    have hScaleUpNe := ne_of_gt hScaleUpPos
    have hScaleDownNe := ne_of_gt hScaleDownPos
    have hScaleLeptonNe := ne_of_gt hScaleLeptonPos
    have hScaleWeinbergNe := ne_of_gt hScaleWeinbergPos
    refine ⟨hInd.2.2, ?_, ?_, ?_, ?_, ?_⟩
    · intro massOne massTwo _
      exact ⟨mul_div_mul_left massOne massTwo hScaleUpNe,
        mul_div_mul_left massOne massTwo hScaleDownNe,
        mul_div_mul_left massOne massTwo hScaleLeptonNe⟩
    · intro massOne massTwo massThree _
      have hSqNe := pow_ne_zero 2 hScaleWeinbergNe
      have hNum :
          (weinbergSectorRescaling deltaColor deltaWeak deltaHypercharge * massTwo) ^ 2 -
            (weinbergSectorRescaling deltaColor deltaWeak deltaHypercharge * massOne) ^ 2 =
          weinbergSectorRescaling deltaColor deltaWeak deltaHypercharge ^ 2 *
            (massTwo ^ 2 - massOne ^ 2) := by
        ring
      have hDen :
          (weinbergSectorRescaling deltaColor deltaWeak deltaHypercharge * massThree) ^ 2 -
            (weinbergSectorRescaling deltaColor deltaWeak deltaHypercharge * massOne) ^ 2 =
          weinbergSectorRescaling deltaColor deltaWeak deltaHypercharge ^ 2 *
            (massThree ^ 2 - massOne ^ 2) := by
        ring
      rw [hNum, hDen]
      exact mul_div_mul_left _ _ hSqNe
    · intro yukawaDown yukawaStrange yukawaElectron yukawaMuon hENe hSNe hMuNe
      exact algebraic_double_ratio_invariance _ _ yukawaDown yukawaStrange yukawaElectron yukawaMuon
        hScaleDownPos hScaleLeptonPos hENe hSNe hMuNe
    · intro yukawaMatrix unitaryMatrix diagonalMatrix hDiag
      exact ⟨real_scalar_matrix_diagonalization_invariance _ yukawaMatrix unitaryMatrix diagonalMatrix hDiag,
        real_scalar_matrix_diagonalization_invariance _ yukawaMatrix unitaryMatrix diagonalMatrix hDiag,
        real_scalar_matrix_diagonalization_invariance _ yukawaMatrix unitaryMatrix diagonalMatrix hDiag⟩
    · intro neutrinoMatrix unitaryMatrix diagonalMatrix hDiag
      exact real_scalar_takagi_diagonalization_invariance _ neutrinoMatrix unitaryMatrix diagonalMatrix hDiag

/-! ## Section 2: `WL7` `SU(6) → SU(5) × U(1)` Branching, `5̄` Mixing, and `24_H` Doublet-Triplet Splitting -/

/-- Exact `SU(N)` cubic anomaly coefficient `A(N) = 1` of the fundamental representation. -/
def specialUnitaryFundamentalCubicAnomaly : ℤ := 1

/-- Exact `SU(N)` cubic anomaly coefficient `A(Λ^2(N)) = N - 4` of the rank-2 antisymmetric
    representation. -/
def specialUnitaryAntisymmetricCubicAnomaly (rankN : ℤ) : ℤ := rankN - 4

/-- Exact `SU(N)` cubic anomaly coefficient `A(R̄) = -A(R)` of the conjugate representation. -/
def specialUnitaryConjugateCubicAnomaly (anomaly : ℤ) : ℤ := -anomaly

/-- Multiplet counts under `SU(6)` before Wilson-line `SU(6) → SU(5) × U(1)` breaking. -/
structure SpecialUnitarySixSpectrum where
  fifteenCount : ℕ
  fifteenBarCount : ℕ
  sixCount : ℕ
  sixBarCount : ℕ
  singletCount : ℕ

/-- Total complex representation dimension of an `SU(6)` chiral spectrum. -/
def SpecialUnitarySixSpectrum.totalDimension (spectrum : SpecialUnitarySixSpectrum) : ℕ :=
  15 * spectrum.fifteenCount + 15 * spectrum.fifteenBarCount +
    6 * spectrum.sixCount + 6 * spectrum.sixBarCount + spectrum.singletCount

/-- Exact `SU(6)^3` cubic gauge anomaly sum using `A_6(15) = 6 - 4 = 2`, `A_6(15̄) = -2`,
    `A_6(6) = 1`, `A_6(6̄) = -1`, and `A_6(1) = 0`. -/
def SpecialUnitarySixSpectrum.cubicAnomaly (spectrum : SpecialUnitarySixSpectrum) : ℤ :=
  (spectrum.fifteenCount : ℤ) * specialUnitaryAntisymmetricCubicAnomaly 6 +
  (spectrum.fifteenBarCount : ℤ) *
    specialUnitaryConjugateCubicAnomaly (specialUnitaryAntisymmetricCubicAnomaly 6) +
  (spectrum.sixCount : ℤ) * specialUnitaryFundamentalCubicAnomaly +
  (spectrum.sixBarCount : ℤ) *
    specialUnitaryConjugateCubicAnomaly specialUnitaryFundamentalCubicAnomaly

/-- Multiplet counts under `SU(5)` obtained after Wilson-line `SU(6) → SU(5) × U(1)` breaking. -/
structure SpecialUnitaryFiveSpectrum where
  tenCount : ℕ
  tenBarCount : ℕ
  fiveCount : ℕ
  fiveBarCount : ℕ
  singletCount : ℕ

/-- Representation branching homomorphism `SU(6) → SU(5) × U(1)` implementing
    `15 ↦ 10 ⊕ 5`, `15̄ ↦ 10̄ ⊕ 5̄`, `6 ↦ 5 ⊕ 1`, `6̄ ↦ 5̄ ⊕ 1`, and `1 ↦ 1`. -/
def branchSu6ToSu5 (spectrum : SpecialUnitarySixSpectrum) : SpecialUnitaryFiveSpectrum :=
  { tenCount := spectrum.fifteenCount
    tenBarCount := spectrum.fifteenBarCount
    fiveCount := spectrum.fifteenCount + spectrum.sixCount
    fiveBarCount := spectrum.fifteenBarCount + spectrum.sixBarCount
    singletCount := spectrum.sixCount + spectrum.sixBarCount + spectrum.singletCount }

/-- Total complex representation dimension of an `SU(5)` chiral spectrum. -/
def SpecialUnitaryFiveSpectrum.totalDimension (spectrum : SpecialUnitaryFiveSpectrum) : ℕ :=
  10 * spectrum.tenCount + 10 * spectrum.tenBarCount +
    5 * spectrum.fiveCount + 5 * spectrum.fiveBarCount + spectrum.singletCount

/-- Exact `SU(5)^3` cubic gauge anomaly sum using `A_5(10) = 5 - 4 = 1`, `A_5(10̄) = -1`,
    `A_5(5) = 1`, `A_5(5̄) = -1`, and `A_5(1) = 0`. -/
def SpecialUnitaryFiveSpectrum.cubicAnomaly (spectrum : SpecialUnitaryFiveSpectrum) : ℤ :=
  (spectrum.tenCount : ℤ) * specialUnitaryAntisymmetricCubicAnomaly 5 +
  (spectrum.tenBarCount : ℤ) *
    specialUnitaryConjugateCubicAnomaly (specialUnitaryAntisymmetricCubicAnomaly 5) +
  (spectrum.fiveCount : ℤ) * specialUnitaryFundamentalCubicAnomaly +
  (spectrum.fiveBarCount : ℤ) *
    specialUnitaryConjugateCubicAnomaly specialUnitaryFundamentalCubicAnomaly

/-- Number of vector-like `5 ⊕ 5̄` pairs available for mixing in an `SU(5)` spectrum. -/
def SpecialUnitaryFiveSpectrum.vectorLikeFivePairCount (spectrum : SpecialUnitaryFiveSpectrum) : ℕ :=
  min spectrum.fiveCount spectrum.fiveBarCount

/-- Number of vector-like `10 ⊕ 10̄` pairs available for mixing in an `SU(5)` spectrum. -/
def SpecialUnitaryFiveSpectrum.vectorLikeTenPairCount (spectrum : SpecialUnitaryFiveSpectrum) : ℕ :=
  min spectrum.tenCount spectrum.tenBarCount

/-- Net chiral `10` generation count `n(10) - n(10̄)`. -/
def SpecialUnitaryFiveSpectrum.netChiralTenCount (spectrum : SpecialUnitaryFiveSpectrum) : ℤ :=
  (spectrum.tenCount : ℤ) - (spectrum.tenBarCount : ℤ)

/-- Net chiral `10̄` generation count `n(10̄) - n(10)`. -/
def SpecialUnitaryFiveSpectrum.netChiralTenBarCount (spectrum : SpecialUnitaryFiveSpectrum) : ℤ :=
  (spectrum.tenBarCount : ℤ) - (spectrum.tenCount : ℤ)

/-- Net chiral `5` generation count `n(5) - n(5̄)`. -/
def SpecialUnitaryFiveSpectrum.netChiralFiveCount (spectrum : SpecialUnitaryFiveSpectrum) : ℤ :=
  (spectrum.fiveCount : ℤ) - (spectrum.fiveBarCount : ℤ)

/-- Net chiral `5̄` generation count `n(5̄) - n(5)`. -/
def SpecialUnitaryFiveSpectrum.netChiralFiveBarCount (spectrum : SpecialUnitaryFiveSpectrum) : ℤ :=
  (spectrum.fiveBarCount : ℤ) - (spectrum.fiveCount : ℤ)

/-- Exact `WL7` `SU(6)` chiral spectrum `3 × 15̄ + 6 × 6`. -/
def wilsonLineSevenSu6Spectrum : SpecialUnitarySixSpectrum :=
  { fifteenCount := 0
    fifteenBarCount := 3
    sixCount := 6
    sixBarCount := 0
    singletCount := 0 }

/-- Exact CP-conjugate left-chiral `WL7` `SU(6)` spectrum `3 × 15 + 6 × 6̄`. -/
def wilsonLineSevenSu6LeftChiralSpectrum : SpecialUnitarySixSpectrum :=
  { fifteenCount := 3
    fifteenBarCount := 0
    sixCount := 0
    sixBarCount := 6
    singletCount := 0 }

/-- Exact `WL7` `SU(6)^3` cubic anomaly sum for `3 × 15̄ + 6 × 6`. -/
def wilsonLineSevenSu6CubicAnomaly : ℤ :=
  wilsonLineSevenSu6Spectrum.cubicAnomaly

/-- Exact `WL7` `SU(5)` spectrum obtained by branching `3 × 15̄ + 6 × 6` through `branchSu6ToSu5`,
    giving `3 × (10̄ ⊕ 5) + 3 × (5 ⊕ 5̄) + 6 × 1`. -/
def wilsonLineSevenSu5Branching : SpecialUnitaryFiveSpectrum :=
  branchSu6ToSu5 wilsonLineSevenSu6Spectrum

/-- Exact CP-conjugate left-chiral `WL7` `SU(5)` spectrum obtained by branching `3 × 15 + 6 × 6̄`
    through `branchSu6ToSu5`, giving `3 × (10 ⊕ 5̄) + 3 × (5 ⊕ 5̄) + 6 × 1`. -/
def wilsonLineSevenSu5LeftChiralBranching : SpecialUnitaryFiveSpectrum :=
  branchSu6ToSu5 wilsonLineSevenSu6LeftChiralSpectrum

/-- Unitary `5̄`-selective zero-mode mixing cosine `cos θ_r = M_r / √(M_r^2 + m_mix^2)`. -/
def wilsonLineSevenMixingCosine (vectorLikeMass mixingMass : ℝ) : ℝ :=
  vectorLikeMass / Real.sqrt (vectorLikeMass ^ 2 + mixingMass ^ 2)

/-- Unitary `5̄`-selective zero-mode mixing sine `sin θ_r = m_mix / √(M_r^2 + m_mix^2)`. -/
def wilsonLineSevenMixingSine (vectorLikeMass mixingMass : ℝ) : ℝ :=
  mixingMass / Real.sqrt (vectorLikeMass ^ 2 + mixingMass ^ 2)

/-- Multiplicative `24_H` hypercharge doublet-triplet mass splitting `M_r = M_0 (1 + α_Y Y_r)`. -/
def wilsonLineSevenMultiplicativeMass (baseMass hyperchargeSlope hypercharge : ℝ) : ℝ :=
  baseMass * (1 + hyperchargeSlope * hypercharge)

/-- Exact `A_2` Cartan charge `q_3 = (+1, -1, 0)` across the three chiral generations on
    `T^6 / ℤ_{12}-I`. -/
def a2CartanChargeThree : Fin 3 → ℝ := ![1, -1, 0]

/-- Exact `A_2` Cartan charge `q_8 = (+1, +1, -2)` across the three chiral generations on
    `T^6 / ℤ_{12}-I`. -/
def a2CartanChargeEight : Fin 3 → ℝ := ![1, 1, -2]

/-- Additive `A_2` Cartan plus `24_H` hypercharge vector-like mass formula
    `M(r, g) = M_0 + α_3 q_3(g) + α_8 q_8(g) + α_Y Y_r`. -/
def wilsonLineSevenAdditiveMass
    (baseMass slopeThree slopeEight hyperchargeSlope hypercharge : ℝ)
    (generation : Fin 3) : ℝ :=
  baseMass + slopeThree * a2CartanChargeThree generation +
    slopeEight * a2CartanChargeEight generation +
    hyperchargeSlope * hypercharge

private theorem branchSu6ToSu5_preserves_dimension_and_anomaly
    (spectrum : SpecialUnitarySixSpectrum) :
    (branchSu6ToSu5 spectrum).totalDimension = spectrum.totalDimension ∧
    (branchSu6ToSu5 spectrum).cubicAnomaly = spectrum.cubicAnomaly := by
  unfold branchSu6ToSu5 SpecialUnitaryFiveSpectrum.totalDimension
    SpecialUnitarySixSpectrum.totalDimension
    SpecialUnitaryFiveSpectrum.cubicAnomaly
    SpecialUnitarySixSpectrum.cubicAnomaly
    specialUnitaryFundamentalCubicAnomaly
    specialUnitaryAntisymmetricCubicAnomaly
    specialUnitaryConjugateCubicAnomaly
  constructor
  · dsimp only
    omega
  · dsimp only
    push_cast
    ring

private theorem wilsonLineSeven_mixing_zero_mode_unitary
    (vectorLikeMass mixingMass : ℝ) (hMassPos : 0 < vectorLikeMass) :
    wilsonLineSevenMixingCosine vectorLikeMass mixingMass ^ 2 +
      wilsonLineSevenMixingSine vectorLikeMass mixingMass ^ 2 = 1 ∧
    vectorLikeMass * (-wilsonLineSevenMixingSine vectorLikeMass mixingMass) +
      mixingMass * wilsonLineSevenMixingCosine vectorLikeMass mixingMass = 0 ∧
    0 < wilsonLineSevenMixingCosine vectorLikeMass mixingMass ∧
    wilsonLineSevenMixingCosine vectorLikeMass mixingMass ≤ 1 ∧
    (wilsonLineSevenMixingCosine vectorLikeMass mixingMass = 1 ↔ mixingMass = 0) := by
  have hSumSqPos : 0 < vectorLikeMass ^ 2 + mixingMass ^ 2 := by positivity
  have hSqrtPos : 0 < Real.sqrt (vectorLikeMass ^ 2 + mixingMass ^ 2) :=
    Real.sqrt_pos.mpr hSumSqPos
  have hSqrtNe : Real.sqrt (vectorLikeMass ^ 2 + mixingMass ^ 2) ≠ 0 := ne_of_gt hSqrtPos
  have hSqSqrt : Real.sqrt (vectorLikeMass ^ 2 + mixingMass ^ 2) ^ 2 =
      vectorLikeMass ^ 2 + mixingMass ^ 2 :=
    Real.sq_sqrt (le_of_lt hSumSqPos)
  have hSumOne :
      wilsonLineSevenMixingCosine vectorLikeMass mixingMass ^ 2 +
        wilsonLineSevenMixingSine vectorLikeMass mixingMass ^ 2 = 1 := by
    unfold wilsonLineSevenMixingCosine wilsonLineSevenMixingSine
    rw [div_pow, div_pow, hSqSqrt, ← add_div, div_self (ne_of_gt hSumSqPos)]
  have hNull :
      vectorLikeMass * (-wilsonLineSevenMixingSine vectorLikeMass mixingMass) +
        mixingMass * wilsonLineSevenMixingCosine vectorLikeMass mixingMass = 0 := by
    unfold wilsonLineSevenMixingCosine wilsonLineSevenMixingSine
    field_simp [hSqrtNe]
    ring
  have hCosPos : 0 < wilsonLineSevenMixingCosine vectorLikeMass mixingMass :=
    div_pos hMassPos hSqrtPos
  have hMassLeSqrt : vectorLikeMass ≤ Real.sqrt (vectorLikeMass ^ 2 + mixingMass ^ 2) := by
    conv_lhs => rw [← Real.sqrt_sq (le_of_lt hMassPos)]
    exact Real.sqrt_le_sqrt (by nlinarith)
  have hCosLeOne : wilsonLineSevenMixingCosine vectorLikeMass mixingMass ≤ 1 := by
    unfold wilsonLineSevenMixingCosine
    exact (div_le_one hSqrtPos).mpr hMassLeSqrt
  have hCosEqOne : wilsonLineSevenMixingCosine vectorLikeMass mixingMass = 1 ↔ mixingMass = 0 := by
    unfold wilsonLineSevenMixingCosine
    rw [div_eq_one_iff_eq hSqrtNe]
    constructor
    · intro hEq
      have hSq := congrArg (fun x : ℝ => x ^ 2) hEq
      rw [hSqSqrt] at hSq
      have hMixSq : mixingMass ^ 2 = 0 := by linarith
      exact sq_eq_zero_iff.mp hMixSq
    · intro hMixZero
      rw [hMixZero, zero_pow two_ne_zero, add_zero, Real.sqrt_sq (le_of_lt hMassPos)]
  exact ⟨hSumOne, hNull, hCosPos, hCosLeOne, hCosEqOne⟩

private theorem wilsonLineSeven_cosine_squared_difference
    (massOne massTwo mixingMass : ℝ) (hOnePos : 0 < massOne) (hTwoPos : 0 < massTwo) :
    wilsonLineSevenMixingCosine massOne mixingMass ^ 2 -
      wilsonLineSevenMixingCosine massTwo mixingMass ^ 2 =
    mixingMass ^ 2 * (massOne ^ 2 - massTwo ^ 2) /
      ((massOne ^ 2 + mixingMass ^ 2) * (massTwo ^ 2 + mixingMass ^ 2)) := by
  have hDenOnePos : 0 < massOne ^ 2 + mixingMass ^ 2 := by positivity
  have hDenTwoPos : 0 < massTwo ^ 2 + mixingMass ^ 2 := by positivity
  have hDenOneNe : massOne ^ 2 + mixingMass ^ 2 ≠ 0 := ne_of_gt hDenOnePos
  have hDenTwoNe : massTwo ^ 2 + mixingMass ^ 2 ≠ 0 := ne_of_gt hDenTwoPos
  unfold wilsonLineSevenMixingCosine
  rw [div_pow, div_pow, Real.sq_sqrt (le_of_lt hDenOnePos), Real.sq_sqrt (le_of_lt hDenTwoPos)]
  field_simp [hDenOneNe, hDenTwoNe]
  ring

private theorem wilsonLineSeven_cosine_strict_order
    (massOne massTwo mixingMass : ℝ)
    (hOnePos : 0 < massOne) (hTwoPos : 0 < massTwo) (hMixingNe : mixingMass ≠ 0) :
    (wilsonLineSevenMixingCosine massOne mixingMass =
        wilsonLineSevenMixingCosine massTwo mixingMass ↔ massOne = massTwo) ∧
    (wilsonLineSevenMixingCosine massTwo mixingMass <
        wilsonLineSevenMixingCosine massOne mixingMass ↔ massTwo < massOne) := by
  have hCosOnePos : 0 < wilsonLineSevenMixingCosine massOne mixingMass :=
    (wilsonLineSeven_mixing_zero_mode_unitary massOne mixingMass hOnePos).2.2.1
  have hCosTwoPos : 0 < wilsonLineSevenMixingCosine massTwo mixingMass :=
    (wilsonLineSeven_mixing_zero_mode_unitary massTwo mixingMass hTwoPos).2.2.1
  have hDiff := wilsonLineSeven_cosine_squared_difference massOne massTwo mixingMass hOnePos hTwoPos
  have hMixSqPos : 0 < mixingMass ^ 2 := sq_pos_of_ne_zero hMixingNe
  have hDenPos : 0 < (massOne ^ 2 + mixingMass ^ 2) * (massTwo ^ 2 + mixingMass ^ 2) := by
    positivity
  constructor
  · constructor
    · intro hEq
      have hSqZero :
          wilsonLineSevenMixingCosine massOne mixingMass ^ 2 -
            wilsonLineSevenMixingCosine massTwo mixingMass ^ 2 = 0 := by
        rw [hEq, sub_self]
      rw [hDiff] at hSqZero
      have hNumZero : mixingMass ^ 2 * (massOne ^ 2 - massTwo ^ 2) = 0 := by
        have := (div_eq_zero_iff.mp hSqZero).resolve_right (ne_of_gt hDenPos)
        exact this
      have hSqEq : massOne ^ 2 = massTwo ^ 2 := by
        have := (mul_eq_zero.mp hNumZero).resolve_left (ne_of_gt hMixSqPos)
        linarith
      nlinarith
    · intro hEq
      rw [hEq]
  · constructor
    · intro hLt
      have hSqPos :
          0 < wilsonLineSevenMixingCosine massOne mixingMass ^ 2 -
            wilsonLineSevenMixingCosine massTwo mixingMass ^ 2 := by
        nlinarith
      rw [hDiff] at hSqPos
      have hNumPos : 0 < mixingMass ^ 2 * (massOne ^ 2 - massTwo ^ 2) := by
        exact (div_pos_iff_of_pos_right hDenPos).mp hSqPos
      have hMassSqPos : 0 < massOne ^ 2 - massTwo ^ 2 := by
        nlinarith
      nlinarith
    · intro hLt
      have hMassSqPos : 0 < massOne ^ 2 - massTwo ^ 2 := by nlinarith
      have hSqPos :
          0 < wilsonLineSevenMixingCosine massOne mixingMass ^ 2 -
            wilsonLineSevenMixingCosine massTwo mixingMass ^ 2 := by
        rw [hDiff]
        exact div_pos (mul_pos hMixSqPos hMassSqPos) hDenPos
      nlinarith

private theorem wilsonLineSeven_ten_plet_sandwich_invariant
    (massTenUp massTenQuark : Fin 3 → ℝ)
    (hUpPos : ∀ i, 0 < massTenUp i) (hQuarkPos : ∀ j, 0 < massTenQuark j)
    (leftProfile rightProfile : Fin 3 → ℝ) (innerMatrix : Matrix (Fin 3) (Fin 3) ℂ) :
    (∀ i, wilsonLineSevenMixingCosine (massTenUp i) 0 = 1) ∧
    (∀ j, wilsonLineSevenMixingCosine (massTenQuark j) 0 = 1) ∧
    applyDiagonalProfileSandwich
        (fun i => wilsonLineSevenMixingCosine (massTenUp i) 0 * leftProfile i)
        (fun j => wilsonLineSevenMixingCosine (massTenQuark j) 0 * rightProfile j)
        innerMatrix =
      applyDiagonalProfileSandwich leftProfile rightProfile innerMatrix := by
  have hCosUp : ∀ i, wilsonLineSevenMixingCosine (massTenUp i) 0 = 1 :=
    fun i => (wilsonLineSeven_mixing_zero_mode_unitary (massTenUp i) 0 (hUpPos i)).2.2.2.2.mpr rfl
  have hCosQuark : ∀ j, wilsonLineSevenMixingCosine (massTenQuark j) 0 = 1 :=
    fun j =>
      (wilsonLineSeven_mixing_zero_mode_unitary (massTenQuark j) 0 (hQuarkPos j)).2.2.2.2.mpr rfl
  refine ⟨hCosUp, hCosQuark, ?_⟩
  have hLeftEq :
      (fun i => wilsonLineSevenMixingCosine (massTenUp i) 0 * leftProfile i) = leftProfile := by
    funext i
    rw [hCosUp i, one_mul]
  have hRightEq :
      (fun j => wilsonLineSevenMixingCosine (massTenQuark j) 0 * rightProfile j) = rightProfile := by
    funext j
    rw [hCosQuark j, one_mul]
  rw [hLeftEq, hRightEq]

/--
Headline Theorem 2: `WL7` `SU(6) → SU(5) × U(1)` anomaly-free branching homomorphism,
`5̄`-selective mixing, `10`-plet protection from `m_mix = 0`, entrywise `SU(5)`-symmetric
obstruction, and `24_H` hypercharge doublet-triplet splitting.

Scope: Proves:
(1) the universal `branchSu6ToSu5` homomorphism (`15 ↦ 10 ⊕ 5`, `15̄ ↦ 10̄ ⊕ 5̄`, `6 ↦ 5 ⊕ 1`,
    `6̄ ↦ 5̄ ⊕ 1`, `1 ↦ 1`) preserves both `totalDimension` and `cubicAnomaly` for every
    `SpecialUnitarySixSpectrum`, instantiated on BOTH chiral orientations:
    `3 × 15̄ + 6 × 6 ↦ 3 × (10̄ ⊕ 5) + 3 × (5 ⊕ 5̄) + 6 × 1` AND its CP-conjugate left-chiral
    spectrum `3 × 15 + 6 × 6̄ ↦ 3 × (10 ⊕ 5̄) + 3 × (5 ⊕ 5̄) + 6 × 1` (each having
    `totalDimension = 81`, `cubicAnomaly = 0` under both `SU(6)` and `SU(5)`, `3` chiral families,
    `3` vector-like `5 ⊕ 5̄` pairs, `0` vector-like `10 ⊕ 10̄` pairs, and `6` singlets), plus exact
    `SU(5)` hypercharge tracelessness on `10` and `5̄` forcing `Y(L) / Y(d^c) = -3 / 2`,
(2) exact zero-mode unitarity (`cos^2 θ + sin^2 θ = 1`, `M (-sin θ) + m_mix cos θ = 0`,
    `0 < cos θ ≤ 1`, `cos θ = 1 ↔ m_mix = 0`) and exact `10`-plet protection derived directly from
    `m_mix = 0` (`wilsonLineSevenMixingCosine M 0 = 1` for every `M > 0`, reflecting
    `vectorLikeTenPairCount = 0`), leaving `Y_u`, `Y_u * Y_uᴴ`, and `Y_uᴴ * Y_u` identically
    unchanged (in the `Y^{RL}` convention with `u^c` rows and `Q` columns),
(3) exact `SU(5)`-symmetric obstruction (`α_Y = 0`) holding entrywise and for generation-diagonal
    Yukawas on the positivity domain `M_{d^c} = M_L > 0`: `cos θ_{d^c} = cos θ_L` identically,
    leaving entrywise `y_d / y_e` and `(y_d / y_e) / (y_s / y_μ)` strictly unchanged for arbitrary
    `m_mix` (non-diagonal `3 × 3` flavor mixing and the Weinberg operator `diag(c_g) M_ν diag(c_g)`
    can shift singular values slightly when `c_g` is generation-dependent),
(4) exact `24_H` hypercharge doublet-triplet splitting on the positivity domain `M_{d^c} > 0` and
    `M_L > 0` in both the multiplicative parameterization `M_r = M_0 (1 + α_Y Y_r)` (requiring
    `M_0 > 0`, `1 + α_Y / 3 > 0`, `1 - α_Y / 2 > 0`, giving `M_{d^c} - M_L = (5 / 6) α_Y M_0`) and
    the `A_2` Cartan additive parameterization `M(r, g) = M_0 + α_3 q_3(g) + α_8 q_8(g) + α_Y Y_r`
    (`∑ q_3 = 0`, `∑ q_8 = 0`, `∑ q_3 q_8 = 0`, `M(d^c, g) - M(L, g) = (5 / 6) α_Y`), proving for
    `M_{d^c} > 0, M_L > 0, m_mix ≠ 0` that `cos θ_{d^c} = cos θ_L ↔ α_Y = 0`,
    `α_Y > 0 → cos θ_L < cos θ_{d^c}`, and `α_Y < 0 → cos θ_{d^c} < cos θ_L`.

Does not prove: Derivation of the `WL7` Wilson-line zero-mode multiplicity `(3, 6)` from a
10D heterotic compactification, singular-value invariance for non-diagonal `3 × 3` Yukawa matrices
or Weinberg neutrino matrices `diag(c_g) M_ν diag(c_g)` under generation-dependent `α_Y = 0`
mixing, or numerical 18-observable `χ^2` / `AIC` / `BIC` parameter fits on the compressed
6-integer or canonical 15-integer flux ladders.
-/
theorem thm_wl7_su6_fivebar_doublet_triplet_mixing_and_su5_symmetry_obstruction :
    -- (1) Universal SU(6) -> SU(5) branching homomorphism, both chiral orientations, and Y traces
    ((∀ spectrum : SpecialUnitarySixSpectrum,
        (branchSu6ToSu5 spectrum).totalDimension = spectrum.totalDimension ∧
        (branchSu6ToSu5 spectrum).cubicAnomaly = spectrum.cubicAnomaly) ∧
     (wilsonLineSevenSu6Spectrum.totalDimension = 81 ∧
      wilsonLineSevenSu5Branching.totalDimension = 81 ∧
      wilsonLineSevenSu6CubicAnomaly = 0 ∧
      wilsonLineSevenSu5Branching.cubicAnomaly = 0 ∧
      wilsonLineSevenSu5Branching.netChiralTenBarCount = 3 ∧
      wilsonLineSevenSu5Branching.netChiralFiveCount = 3 ∧
      wilsonLineSevenSu5Branching.vectorLikeFivePairCount = 3 ∧
      wilsonLineSevenSu5Branching.vectorLikeTenPairCount = 0 ∧
      wilsonLineSevenSu5Branching.singletCount = 6) ∧
     (wilsonLineSevenSu6LeftChiralSpectrum.totalDimension = 81 ∧
      wilsonLineSevenSu5LeftChiralBranching.totalDimension = 81 ∧
      wilsonLineSevenSu6LeftChiralSpectrum.cubicAnomaly = 0 ∧
      wilsonLineSevenSu5LeftChiralBranching.cubicAnomaly = 0 ∧
      wilsonLineSevenSu5LeftChiralBranching.netChiralTenCount = 3 ∧
      wilsonLineSevenSu5LeftChiralBranching.netChiralFiveBarCount = 3 ∧
      wilsonLineSevenSu5LeftChiralBranching.vectorLikeFivePairCount = 3 ∧
      wilsonLineSevenSu5LeftChiralBranching.vectorLikeTenPairCount = 0 ∧
      wilsonLineSevenSu5LeftChiralBranching.singletCount = 6) ∧
     (6 * multipletQuarkDoublet.hypercharge + 3 * multipletUpSinglet.hypercharge +
        1 * multipletElectronSinglet.hypercharge = 0 ∧
      3 * multipletDownSinglet.hypercharge + 2 * multipletLeptonDoublet.hypercharge = 0 ∧
      multipletLeptonDoublet.hypercharge / multipletDownSinglet.hypercharge = -(3 / 2))) ∧
    -- (2) Exact zero-mode unitarity and 10-plet protection derived from m_mix = 0
    ((∀ vectorLikeMass mixingMass : ℝ,
        0 < vectorLikeMass →
        wilsonLineSevenMixingCosine vectorLikeMass mixingMass ^ 2 +
          wilsonLineSevenMixingSine vectorLikeMass mixingMass ^ 2 = 1 ∧
        vectorLikeMass * (-wilsonLineSevenMixingSine vectorLikeMass mixingMass) +
          mixingMass * wilsonLineSevenMixingCosine vectorLikeMass mixingMass = 0 ∧
        0 < wilsonLineSevenMixingCosine vectorLikeMass mixingMass ∧
        wilsonLineSevenMixingCosine vectorLikeMass mixingMass ≤ 1 ∧
        (wilsonLineSevenMixingCosine vectorLikeMass mixingMass = 1 ↔ mixingMass = 0)) ∧
     (∀ massTenUp massTenQuark : Fin 3 → ℝ,
        (∀ i, 0 < massTenUp i) →
        (∀ j, 0 < massTenQuark j) →
        ∀ profileUp profileQuark : Fin 3 → ℝ, ∀ innerUp : Matrix (Fin 3) (Fin 3) ℂ,
        let yukawaUp := applyDiagonalProfileSandwich profileUp profileQuark innerUp
        let yukawaUpShifted :=
          applyDiagonalProfileSandwich
            (fun i => wilsonLineSevenMixingCosine (massTenUp i) 0 * profileUp i)
            (fun j => wilsonLineSevenMixingCosine (massTenQuark j) 0 * profileQuark j)
            innerUp
        (∀ i, wilsonLineSevenMixingCosine (massTenUp i) 0 = 1) ∧
        (∀ j, wilsonLineSevenMixingCosine (massTenQuark j) 0 = 1) ∧
        yukawaUpShifted = yukawaUp ∧
        yukawaUpShifted * yukawaUpShiftedᴴ = yukawaUp * yukawaUpᴴ ∧
        yukawaUpShiftedᴴ * yukawaUpShifted = yukawaUpᴴ * yukawaUp)) ∧
    -- (3) Exact SU(5)-symmetric obstruction entrywise / for generation-diagonal Yukawas
    (∀ massOne massTwo mixingMass yukawaDown yukawaStrange yukawaElectron yukawaMuon : ℝ,
      0 < massOne → 0 < massTwo →
      yukawaElectron ≠ 0 → yukawaStrange ≠ 0 → yukawaMuon ≠ 0 →
      let cosOne := wilsonLineSevenMixingCosine massOne mixingMass
      let cosTwo := wilsonLineSevenMixingCosine massTwo mixingMass
      (cosOne * yukawaDown) / (cosOne * yukawaElectron) = yukawaDown / yukawaElectron ∧
      downLeptonDoubleRatio (cosOne * yukawaDown) (cosTwo * yukawaStrange)
        (cosOne * yukawaElectron) (cosTwo * yukawaMuon) =
      downLeptonDoubleRatio yukawaDown yukawaStrange yukawaElectron yukawaMuon) ∧
    -- (4) Exact 24_H hypercharge doublet-triplet splitting (multiplicative and A_2 Cartan additive)
    ((∀ baseMass hyperchargeSlope mixingMass : ℝ,
        0 < baseMass →
        0 < 1 + hyperchargeSlope / 3 →
        0 < 1 - hyperchargeSlope / 2 →
        let massDown :=
          wilsonLineSevenMultiplicativeMass baseMass hyperchargeSlope
            multipletDownSinglet.hypercharge
        let massLepton :=
          wilsonLineSevenMultiplicativeMass baseMass hyperchargeSlope
            multipletLeptonDoublet.hypercharge
        massDown - massLepton = (5 / 6) * hyperchargeSlope * baseMass ∧
        (mixingMass ≠ 0 →
          (wilsonLineSevenMixingCosine massDown mixingMass =
              wilsonLineSevenMixingCosine massLepton mixingMass ↔ hyperchargeSlope = 0) ∧
          (0 < hyperchargeSlope →
            wilsonLineSevenMixingCosine massLepton mixingMass <
              wilsonLineSevenMixingCosine massDown mixingMass) ∧
          (hyperchargeSlope < 0 →
            wilsonLineSevenMixingCosine massDown mixingMass <
              wilsonLineSevenMixingCosine massLepton mixingMass))) ∧
     ((∑ g : Fin 3, a2CartanChargeThree g = 0) ∧
      (∑ g : Fin 3, a2CartanChargeEight g = 0) ∧
      (∑ g : Fin 3, a2CartanChargeThree g * a2CartanChargeEight g = 0) ∧
      ∀ baseMass slopeThree slopeEight hyperchargeSlope mixingMass : ℝ, ∀ generation : Fin 3,
        let massDown :=
          wilsonLineSevenAdditiveMass baseMass slopeThree slopeEight hyperchargeSlope
            multipletDownSinglet.hypercharge generation
        let massLepton :=
          wilsonLineSevenAdditiveMass baseMass slopeThree slopeEight hyperchargeSlope
            multipletLeptonDoublet.hypercharge generation
        massDown - massLepton = (5 / 6) * hyperchargeSlope ∧
        (0 < massDown → 0 < massLepton → mixingMass ≠ 0 →
          (wilsonLineSevenMixingCosine massDown mixingMass =
              wilsonLineSevenMixingCosine massLepton mixingMass ↔ hyperchargeSlope = 0) ∧
          (0 < hyperchargeSlope →
            wilsonLineSevenMixingCosine massLepton mixingMass <
              wilsonLineSevenMixingCosine massDown mixingMass) ∧
          (hyperchargeSlope < 0 →
            wilsonLineSevenMixingCosine massDown mixingMass <
              wilsonLineSevenMixingCosine massLepton mixingMass)))) := by
  refine ⟨⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_⟩, ?_, ⟨?_, ?_, ?_, ?_, ?_⟩⟩
  · intro spectrum
    exact branchSu6ToSu5_preserves_dimension_and_anomaly spectrum
  · refine ⟨by decide, by decide, by decide, by decide, by decide, by decide, by decide,
      by decide, by decide⟩
  · refine ⟨by decide, by decide, by decide, by decide, by decide, by decide, by decide,
      by decide, by decide⟩
  · refine ⟨?_, ?_, ?_⟩
    · unfold multipletQuarkDoublet multipletUpSinglet multipletElectronSinglet
      norm_num
    · unfold multipletDownSinglet multipletLeptonDoublet
      norm_num
    · unfold multipletDownSinglet multipletLeptonDoublet
      norm_num
  · intro vectorLikeMass mixingMass hMassPos
    exact wilsonLineSeven_mixing_zero_mode_unitary vectorLikeMass mixingMass hMassPos
  · intro massTenUp massTenQuark hUpPos hQuarkPos profileUp profileQuark innerUp
    dsimp only
    have hTen := wilsonLineSeven_ten_plet_sandwich_invariant
      massTenUp massTenQuark hUpPos hQuarkPos profileUp profileQuark innerUp
    exact ⟨hTen.1, hTen.2.1, hTen.2.2, by rw [hTen.2.2], by rw [hTen.2.2]⟩
  · intro massOne massTwo mixingMass yukawaDown yukawaStrange yukawaElectron yukawaMuon
      hOnePos hTwoPos hENe hSNe hMuNe
    dsimp only
    have hCosOnePos : 0 < wilsonLineSevenMixingCosine massOne mixingMass :=
      (wilsonLineSeven_mixing_zero_mode_unitary massOne mixingMass hOnePos).2.2.1
    have hCosTwoPos : 0 < wilsonLineSevenMixingCosine massTwo mixingMass :=
      (wilsonLineSeven_mixing_zero_mode_unitary massTwo mixingMass hTwoPos).2.2.1
    have hCosOneNe : wilsonLineSevenMixingCosine massOne mixingMass ≠ 0 := ne_of_gt hCosOnePos
    have hCosTwoNe : wilsonLineSevenMixingCosine massTwo mixingMass ≠ 0 := ne_of_gt hCosTwoPos
    constructor
    · field_simp [hCosOneNe, hENe]
    · unfold downLeptonDoubleRatio
      field_simp [hCosOneNe, hCosTwoNe, hENe, hSNe, hMuNe]
  · intro baseMass hyperchargeSlope mixingMass hBasePos hDownFactorPos hLeptonFactorPos
    dsimp only
    have hMassDownEq :
        wilsonLineSevenMultiplicativeMass baseMass hyperchargeSlope
          multipletDownSinglet.hypercharge =
        baseMass * (1 + hyperchargeSlope / 3) := by
      unfold wilsonLineSevenMultiplicativeMass multipletDownSinglet
      ring
    have hMassLeptonEq :
        wilsonLineSevenMultiplicativeMass baseMass hyperchargeSlope
          multipletLeptonDoublet.hypercharge =
        baseMass * (1 - hyperchargeSlope / 2) := by
      unfold wilsonLineSevenMultiplicativeMass multipletLeptonDoublet
      ring
    have hMassDownPos :
        0 < wilsonLineSevenMultiplicativeMass baseMass hyperchargeSlope
              multipletDownSinglet.hypercharge := by
      rw [hMassDownEq]
      exact mul_pos hBasePos hDownFactorPos
    have hMassLeptonPos :
        0 < wilsonLineSevenMultiplicativeMass baseMass hyperchargeSlope
              multipletLeptonDoublet.hypercharge := by
      rw [hMassLeptonEq]
      exact mul_pos hBasePos hLeptonFactorPos
    have hDiff :
        wilsonLineSevenMultiplicativeMass baseMass hyperchargeSlope
            multipletDownSinglet.hypercharge -
          wilsonLineSevenMultiplicativeMass baseMass hyperchargeSlope
            multipletLeptonDoublet.hypercharge =
        (5 / 6) * hyperchargeSlope * baseMass := by
      rw [hMassDownEq, hMassLeptonEq]
      ring
    refine ⟨hDiff, ?_⟩
    intro hMixNe
    have hOrd := wilsonLineSeven_cosine_strict_order _ _ mixingMass
      hMassDownPos hMassLeptonPos hMixNe
    have hOrdRev := wilsonLineSeven_cosine_strict_order _ _ mixingMass
      hMassLeptonPos hMassDownPos hMixNe
    refine ⟨?_, ?_, ?_⟩
    · rw [hOrd.1]
      constructor
      · intro hEq
        have hZero : (5 / 6) * hyperchargeSlope * baseMass = 0 := by linarith
        nlinarith
      · intro hZero
        have : (5 / 6) * hyperchargeSlope * baseMass = 0 := by rw [hZero]; ring
        linarith
    · intro hAlphaPos
      rw [hOrd.2]
      have : 0 < (5 / 6) * hyperchargeSlope * baseMass := by positivity
      linarith
    · intro hAlphaNeg
      rw [hOrdRev.2]
      have : (5 / 6) * hyperchargeSlope * baseMass < 0 := by nlinarith
      linarith
  · simp [a2CartanChargeThree, Fin.sum_univ_three]
  · simp [a2CartanChargeEight, Fin.sum_univ_three]; norm_num
  · simp [a2CartanChargeThree, a2CartanChargeEight, Fin.sum_univ_three]
  · intro baseMass slopeThree slopeEight hyperchargeSlope mixingMass generation
    dsimp only
    have hDiff :
        wilsonLineSevenAdditiveMass baseMass slopeThree slopeEight hyperchargeSlope
            multipletDownSinglet.hypercharge generation -
          wilsonLineSevenAdditiveMass baseMass slopeThree slopeEight hyperchargeSlope
            multipletLeptonDoublet.hypercharge generation =
        (5 / 6) * hyperchargeSlope := by
      unfold wilsonLineSevenAdditiveMass multipletDownSinglet multipletLeptonDoublet
      ring
    refine ⟨hDiff, ?_⟩
    intro hMassDownPos hMassLeptonPos hMixNe
    have hOrd := wilsonLineSeven_cosine_strict_order _ _ mixingMass
      hMassDownPos hMassLeptonPos hMixNe
    have hOrdRev := wilsonLineSeven_cosine_strict_order _ _ mixingMass
      hMassLeptonPos hMassDownPos hMixNe
    refine ⟨?_, ?_, ?_⟩
    · rw [hOrd.1]
      constructor
      · intro hEq
        linarith
      · intro hZero
        linarith
    · intro hAlphaPos
      rw [hOrd.2]
      linarith
    · intro hAlphaNeg
      rw [hOrdRev.2]
      linarith

/-! ## Section 3: `ℤ_{12}` Orbifold CP Conjugation, Generalized CP Equivariance, and Real Profile Phase Invariance

Note on left-right Yukawa index convention: Section 3 writes `3 × 3` Yukawa matrices in the
`Y^{LR}` convention (rows indexed by the shared left-handed quark doublet `Q_L`, columns indexed
by right-handed singlets `u^c` and `d^c`, so `H_u = Y_u * Y_uᴴ` and `H_d = Y_d * Y_dᴴ` both act on
`Q_L`). This is related to the `Y^{RL}` convention of Sections 1 and 2 (where `Yᴴ * Y` acts on
`Q_L`) by the matrix transpose `Y^{LR} = (Y^{RL})ᵀ`, under which `H_u^{LR} = (H_u^{RL})ᵀ`. -/

/-- Hermitian Yukawa square `H = Y * Yᴴ` acting on the left-handed quark doublet in the `Y^{LR}`
    convention (`Y^{LR} = (Y^{RL})ᵀ`). -/
def hermitianYukawaSquare (yukawa : Matrix (Fin 3) (Fin 3) ℂ) : Matrix (Fin 3) (Fin 3) ℂ :=
  yukawa * yukawaᴴ

/-- Matrix commutator `[A, B] = A * B - B * A` on `3 × 3` complex matrices. -/
def matrixCommutator (leftMatrix rightMatrix : Matrix (Fin 3) (Fin 3) ℂ) :
    Matrix (Fin 3) (Fin 3) ℂ :=
  leftMatrix * rightMatrix - rightMatrix * leftMatrix

/-- Jarlskog commutator-cube trace invariant `Im(Tr([H_u, H_d]^3))` (equal to `3 Im(det [H_u, H_d])`
    for all Hermitian `3 × 3` matrices `H_u, H_d`). -/
def jarlskogCommutatorCubeTraceImaginary
    (hermitianUp hermitianDown : Matrix (Fin 3) (Fin 3) ℂ) : ℝ :=
  let commutator := matrixCommutator hermitianUp hermitianDown
  (Matrix.trace (commutator * commutator * commutator)).im

/-- Entrywise complex conjugation `M^*` on `3 × 3` complex matrices. -/
def entrywiseComplexConjugate (matrix : Matrix (Fin 3) (Fin 3) ℂ) : Matrix (Fin 3) (Fin 3) ℂ :=
  matrix.map (starRingEnd ℂ)

/-- Discrete `ℤ_{12}` orbifold twist phase `ζ_{12}^k = exp(2 π i k / 12)`. -/
def orbifoldZetaTwelve (step : ℕ) : ℂ :=
  Complex.exp (((2 * Real.pi * (step : ℝ) / 12 : ℝ) : ℂ) * Complex.I)

/-- Diagonal unitary generalized-CP phase vector `(1, ω, ω²)` with `ω = ζ_{12}^4 = e^{2πi/3}`
    realizing the `τ = ω` modular fixed-point CP transformation. -/
def tauOmegaGeneralizedCpVector : Fin 3 → ℂ :=
  ![1, orbifoldZetaTwelve 4, orbifoldZetaTwelve 8]

/-- Diagonal unitary generalized-CP matrix `U = diag(1, ω, ω²)` at the `τ = ω` modular point. -/
def tauOmegaGeneralizedCpMatrix : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.diagonal tauOmegaGeneralizedCpVector

/-- Quartic rephasing-invariant single-sector Yukawa plaquette
    `Y_{i j} Y_{k l} (Y_{i l})^* (Y_{k j})^*`. -/
def quarticYukawaPlaquette
    (yukawa : Matrix (Fin 3) (Fin 3) ℂ) (rowOne columnOne rowTwo columnTwo : Fin 3) : ℂ :=
  yukawa rowOne columnOne * yukawa rowTwo columnTwo *
    star (yukawa rowOne columnTwo) * star (yukawa rowTwo columnOne)

/-- Quartic rephasing-invariant cross-sector up-down Yukawa plaquette
    `(Y_u)_{i j} (Y_u)_{k j}^* (Y_d)_{k l} (Y_d)_{i l}^*`. -/
def crossSectorQuarticPlaquette
    (yukawaUp yukawaDown : Matrix (Fin 3) (Fin 3) ℂ)
    (rowOne columnUp rowTwo columnDown : Fin 3) : ℂ :=
  yukawaUp rowOne columnUp * star (yukawaUp rowTwo columnUp) *
    yukawaDown rowTwo columnDown * star (yukawaDown rowOne columnDown)

private theorem hermitianYukawaSquare_isHermitian (yukawa : Matrix (Fin 3) (Fin 3) ℂ) :
    (hermitianYukawaSquare yukawa)ᴴ = hermitianYukawaSquare yukawa := by
  unfold hermitianYukawaSquare
  rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose]

private theorem commutator_of_hermitian_skewHermitian
    (hermitianUp hermitianDown : Matrix (Fin 3) (Fin 3) ℂ)
    (hUp : hermitianUpᴴ = hermitianUp) (hDown : hermitianDownᴴ = hermitianDown) :
    let commutator := matrixCommutator hermitianUp hermitianDown
    commutatorᴴ = -commutator ∧
    (commutator * commutator * commutator)ᴴ = -(commutator * commutator * commutator) ∧
    Matrix.trace commutator = 0 ∧
    (Matrix.trace (commutator * commutator * commutator)).re = 0 ∧
    Matrix.trace (commutator * commutator * commutator) =
      (jarlskogCommutatorCubeTraceImaginary hermitianUp hermitianDown : ℂ) * Complex.I := by
  dsimp only
  set commutator := matrixCommutator hermitianUp hermitianDown
  have hSkew : commutatorᴴ = -commutator := by
    change (hermitianUp * hermitianDown - hermitianDown * hermitianUp)ᴴ =
      -(hermitianUp * hermitianDown - hermitianDown * hermitianUp)
    rw [Matrix.conjTranspose_sub, Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, hUp, hDown]
    abel
  have hCubeSkew : (commutator * commutator * commutator)ᴴ =
      -(commutator * commutator * commutator) := by
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, hSkew]
    simp only [Matrix.neg_mul, Matrix.mul_neg, neg_neg]
    rw [Matrix.mul_assoc]
  have hTraceComm : Matrix.trace commutator = 0 := by
    change Matrix.trace (hermitianUp * hermitianDown - hermitianDown * hermitianUp) = 0
    rw [Matrix.trace_sub, Matrix.trace_mul_comm hermitianUp hermitianDown, sub_self]
  have hTraceStar :
      star (Matrix.trace (commutator * commutator * commutator)) =
      -(Matrix.trace (commutator * commutator * commutator)) := by
    have hConjTrace :
        Matrix.trace ((commutator * commutator * commutator)ᴴ) =
        star (Matrix.trace (commutator * commutator * commutator)) := by
      simp [Matrix.trace, Matrix.diag, Matrix.conjTranspose_apply]
    rw [← hConjTrace, hCubeSkew, Matrix.trace_neg]
  have hReZero : (Matrix.trace (commutator * commutator * commutator)).re = 0 := by
    have hRe := congrArg Complex.re hTraceStar
    simp only [Complex.star_def, Complex.conj_re, Complex.neg_re] at hRe
    linarith
  have hPureImag :
      Matrix.trace (commutator * commutator * commutator) =
      (jarlskogCommutatorCubeTraceImaginary hermitianUp hermitianDown : ℂ) * Complex.I := by
    apply Complex.ext
    · simp [hReZero]
    · simp [jarlskogCommutatorCubeTraceImaginary, commutator]
  exact ⟨hSkew, hCubeSkew, hTraceComm, hReZero, hPureImag⟩

private theorem trace_cube_eq_three_det_of_trace_zero
    (matrix : Matrix (Fin 3) (Fin 3) ℂ) (hTrace : Matrix.trace matrix = 0) :
    Matrix.trace (matrix * matrix * matrix) = 3 * Matrix.det matrix := by
  have hDiagSum : matrix 0 0 + matrix 1 1 + matrix 2 2 = 0 := by
    simpa [Matrix.trace, Matrix.diag, Fin.sum_univ_three] using hTrace
  have hDiagTwo : matrix 2 2 = -(matrix 0 0 + matrix 1 1) := by
    linear_combination hDiagSum
  simp only [Matrix.trace, Matrix.diag, Matrix.mul_apply, Matrix.det_fin_three, Fin.sum_univ_three]
  rw [hDiagTwo]
  ring

private theorem entrywiseComplexConjugate_ops
    (leftMatrix rightMatrix : Matrix (Fin 3) (Fin 3) ℂ) :
    entrywiseComplexConjugate (leftMatrix - rightMatrix) =
      entrywiseComplexConjugate leftMatrix - entrywiseComplexConjugate rightMatrix ∧
    entrywiseComplexConjugate (leftMatrix * rightMatrix) =
      entrywiseComplexConjugate leftMatrix * entrywiseComplexConjugate rightMatrix ∧
    entrywiseComplexConjugate (leftMatrixᴴ) = (entrywiseComplexConjugate leftMatrix)ᴴ ∧
    Matrix.trace (entrywiseComplexConjugate leftMatrix) =
      starRingEnd ℂ (Matrix.trace leftMatrix) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · ext i j
    simp [entrywiseComplexConjugate]
  · ext i j
    simp [entrywiseComplexConjugate, Matrix.mul_apply, map_sum, map_mul]
  · ext i j
    simp [entrywiseComplexConjugate, Matrix.conjTranspose_apply]
  · simp [entrywiseComplexConjugate, Matrix.trace, Matrix.diag, map_sum]

private theorem entrywiseComplexConjugate_eq_self_of_real
    (matrix : Matrix (Fin 3) (Fin 3) ℂ) (hReal : ∀ i j, (matrix i j).im = 0) :
    entrywiseComplexConjugate matrix = matrix := by
  ext i j
  apply Complex.ext
  · simp [entrywiseComplexConjugate]
  · simp [entrywiseComplexConjugate, hReal i j]

private theorem jarlskog_conjugation_sign_flip
    (yukawaUp yukawaDown : Matrix (Fin 3) (Fin 3) ℂ) :
    hermitianYukawaSquare (entrywiseComplexConjugate yukawaUp) =
      entrywiseComplexConjugate (hermitianYukawaSquare yukawaUp) ∧
    hermitianYukawaSquare (entrywiseComplexConjugate yukawaDown) =
      entrywiseComplexConjugate (hermitianYukawaSquare yukawaDown) ∧
    matrixCommutator
        (entrywiseComplexConjugate (hermitianYukawaSquare yukawaUp))
        (entrywiseComplexConjugate (hermitianYukawaSquare yukawaDown)) =
      entrywiseComplexConjugate
        (matrixCommutator (hermitianYukawaSquare yukawaUp) (hermitianYukawaSquare yukawaDown)) ∧
    jarlskogCommutatorCubeTraceImaginary
        (hermitianYukawaSquare (entrywiseComplexConjugate yukawaUp))
        (hermitianYukawaSquare (entrywiseComplexConjugate yukawaDown)) =
      -jarlskogCommutatorCubeTraceImaginary
        (hermitianYukawaSquare yukawaUp) (hermitianYukawaSquare yukawaDown) := by
  have hSquareUp :
      hermitianYukawaSquare (entrywiseComplexConjugate yukawaUp) =
      entrywiseComplexConjugate (hermitianYukawaSquare yukawaUp) := by
    unfold hermitianYukawaSquare
    rw [← (entrywiseComplexConjugate_ops yukawaUp yukawaUp).2.2.1,
      (entrywiseComplexConjugate_ops yukawaUp yukawaUpᴴ).2.1]
  have hSquareDown :
      hermitianYukawaSquare (entrywiseComplexConjugate yukawaDown) =
      entrywiseComplexConjugate (hermitianYukawaSquare yukawaDown) := by
    unfold hermitianYukawaSquare
    rw [← (entrywiseComplexConjugate_ops yukawaDown yukawaDown).2.2.1,
      (entrywiseComplexConjugate_ops yukawaDown yukawaDownᴴ).2.1]
  set hermUp := hermitianYukawaSquare yukawaUp
  set hermDown := hermitianYukawaSquare yukawaDown
  have hComm :
      matrixCommutator (entrywiseComplexConjugate hermUp) (entrywiseComplexConjugate hermDown) =
      entrywiseComplexConjugate (matrixCommutator hermUp hermDown) := by
    unfold matrixCommutator
    rw [← (entrywiseComplexConjugate_ops hermUp hermDown).2.1,
      ← (entrywiseComplexConjugate_ops hermDown hermUp).2.1,
      ← (entrywiseComplexConjugate_ops (hermUp * hermDown) (hermDown * hermUp)).1]
  set comm := matrixCommutator hermUp hermDown
  have hCube :
      entrywiseComplexConjugate comm * entrywiseComplexConjugate comm *
        entrywiseComplexConjugate comm =
      entrywiseComplexConjugate (comm * comm * comm) := by
    rw [← (entrywiseComplexConjugate_ops comm comm).2.1,
      ← (entrywiseComplexConjugate_ops (comm * comm) comm).2.1]
  have hTraceFlip :
      Matrix.trace
        (entrywiseComplexConjugate comm * entrywiseComplexConjugate comm *
          entrywiseComplexConjugate comm) =
      starRingEnd ℂ (Matrix.trace (comm * comm * comm)) := by
    rw [hCube, (entrywiseComplexConjugate_ops (comm * comm * comm) comm).2.2.2]
  refine ⟨hSquareUp, hSquareDown, hComm, ?_⟩
  dsimp only [jarlskogCommutatorCubeTraceImaginary]
  rw [hSquareUp, hSquareDown, hComm, hTraceFlip, Complex.conj_im]

private theorem jarlskog_unitary_generalized_cp_sign_flip
    (yukawaUp yukawaDown unitaryLeft unitaryUpRight unitaryDownRight : Matrix (Fin 3) (Fin 3) ℂ)
    (hLeftLeft : unitaryLeftᴴ * unitaryLeft = 1)
    (hUpRight : unitaryUpRight * unitaryUpRightᴴ = 1)
    (hDownRight : unitaryDownRight * unitaryDownRightᴴ = 1) :
    jarlskogCommutatorCubeTraceImaginary
        (hermitianYukawaSquare (unitaryLeft * entrywiseComplexConjugate yukawaUp * unitaryUpRight))
        (hermitianYukawaSquare (unitaryLeft * entrywiseComplexConjugate yukawaDown * unitaryDownRight)) =
      -jarlskogCommutatorCubeTraceImaginary
        (hermitianYukawaSquare yukawaUp) (hermitianYukawaSquare yukawaDown) := by
  have hSqUp :
      hermitianYukawaSquare (unitaryLeft * entrywiseComplexConjugate yukawaUp * unitaryUpRight) =
      unitaryLeft * hermitianYukawaSquare (entrywiseComplexConjugate yukawaUp) * unitaryLeftᴴ := by
    unfold hermitianYukawaSquare
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul]
    calc
      unitaryLeft * entrywiseComplexConjugate yukawaUp * unitaryUpRight *
          (unitaryUpRightᴴ * ((entrywiseComplexConjugate yukawaUp)ᴴ * unitaryLeftᴴ))
          = unitaryLeft * entrywiseComplexConjugate yukawaUp *
              (unitaryUpRight * unitaryUpRightᴴ) *
              (entrywiseComplexConjugate yukawaUp)ᴴ * unitaryLeftᴴ := by
            simp only [Matrix.mul_assoc]
      _ = unitaryLeft * (entrywiseComplexConjugate yukawaUp *
            (entrywiseComplexConjugate yukawaUp)ᴴ) * unitaryLeftᴴ := by
            rw [hUpRight]
            simp only [Matrix.mul_one, Matrix.mul_assoc]
  have hSqDown :
      hermitianYukawaSquare (unitaryLeft * entrywiseComplexConjugate yukawaDown * unitaryDownRight) =
      unitaryLeft * hermitianYukawaSquare (entrywiseComplexConjugate yukawaDown) * unitaryLeftᴴ := by
    unfold hermitianYukawaSquare
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul]
    calc
      unitaryLeft * entrywiseComplexConjugate yukawaDown * unitaryDownRight *
          (unitaryDownRightᴴ * ((entrywiseComplexConjugate yukawaDown)ᴴ * unitaryLeftᴴ))
          = unitaryLeft * entrywiseComplexConjugate yukawaDown *
              (unitaryDownRight * unitaryDownRightᴴ) *
              (entrywiseComplexConjugate yukawaDown)ᴴ * unitaryLeftᴴ := by
            simp only [Matrix.mul_assoc]
      _ = unitaryLeft * (entrywiseComplexConjugate yukawaDown *
            (entrywiseComplexConjugate yukawaDown)ᴴ) * unitaryLeftᴴ := by
            rw [hDownRight]
            simp only [Matrix.mul_one, Matrix.mul_assoc]
  set hermUpStar := hermitianYukawaSquare (entrywiseComplexConjugate yukawaUp)
  set hermDownStar := hermitianYukawaSquare (entrywiseComplexConjugate yukawaDown)
  set commStar := matrixCommutator hermUpStar hermDownStar
  have hCommConj :
      matrixCommutator
          (unitaryLeft * hermUpStar * unitaryLeftᴴ)
          (unitaryLeft * hermDownStar * unitaryLeftᴴ) =
      unitaryLeft * commStar * unitaryLeftᴴ := by
    unfold matrixCommutator commStar
    calc
      unitaryLeft * hermUpStar * unitaryLeftᴴ * (unitaryLeft * hermDownStar * unitaryLeftᴴ) -
          unitaryLeft * hermDownStar * unitaryLeftᴴ * (unitaryLeft * hermUpStar * unitaryLeftᴴ)
          = unitaryLeft * hermUpStar * (unitaryLeftᴴ * unitaryLeft) * hermDownStar * unitaryLeftᴴ -
              unitaryLeft * hermDownStar * (unitaryLeftᴴ * unitaryLeft) * hermUpStar * unitaryLeftᴴ := by
            simp only [Matrix.mul_assoc]
      _ = unitaryLeft * (hermUpStar * hermDownStar - hermDownStar * hermUpStar) * unitaryLeftᴴ := by
            rw [hLeftLeft]
            simp only [Matrix.mul_one, Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_assoc]
  have hCubeConj :
      (unitaryLeft * commStar * unitaryLeftᴴ) *
        (unitaryLeft * commStar * unitaryLeftᴴ) *
        (unitaryLeft * commStar * unitaryLeftᴴ) =
      unitaryLeft * (commStar * commStar * commStar) * unitaryLeftᴴ := by
    calc
      (unitaryLeft * commStar * unitaryLeftᴴ) *
          (unitaryLeft * commStar * unitaryLeftᴴ) *
          (unitaryLeft * commStar * unitaryLeftᴴ)
          = unitaryLeft * commStar * (unitaryLeftᴴ * unitaryLeft) *
              commStar * (unitaryLeftᴴ * unitaryLeft) * commStar * unitaryLeftᴴ := by
            simp only [Matrix.mul_assoc]
      _ = unitaryLeft * (commStar * commStar * commStar) * unitaryLeftᴴ := by
            rw [hLeftLeft]
            simp only [Matrix.mul_one, Matrix.mul_assoc]
  have hTraceInvar :
      Matrix.trace (unitaryLeft * (commStar * commStar * commStar) * unitaryLeftᴴ) =
      Matrix.trace (commStar * commStar * commStar) := by
    calc
      Matrix.trace (unitaryLeft * (commStar * commStar * commStar) * unitaryLeftᴴ)
          = Matrix.trace (unitaryLeft * ((commStar * commStar * commStar) * unitaryLeftᴴ)) := by
            rw [Matrix.mul_assoc]
      _ = Matrix.trace (((commStar * commStar * commStar) * unitaryLeftᴴ) * unitaryLeft) :=
            Matrix.trace_mul_comm unitaryLeft ((commStar * commStar * commStar) * unitaryLeftᴴ)
      _ = Matrix.trace ((commStar * commStar * commStar) * (unitaryLeftᴴ * unitaryLeft)) := by
            rw [Matrix.mul_assoc]
      _ = Matrix.trace (commStar * commStar * commStar) := by
            rw [hLeftLeft, Matrix.mul_one]
  have hSign := (jarlskog_conjugation_sign_flip yukawaUp yukawaDown).2.2.2
  dsimp only [jarlskogCommutatorCubeTraceImaginary] at hSign ⊢
  rw [hSqUp, hSqDown, hCommConj, hCubeConj, hTraceInvar]
  exact hSign

private theorem generalized_cp_conservation
    (yukawaUp yukawaDown unitaryLeft unitaryUpRight unitaryDownRight : Matrix (Fin 3) (Fin 3) ℂ)
    (hLeftLeft : unitaryLeftᴴ * unitaryLeft = 1)
    (hUpRight : unitaryUpRight * unitaryUpRightᴴ = 1)
    (hDownRight : unitaryDownRight * unitaryDownRightᴴ = 1)
    (hInvUp : unitaryLeft * entrywiseComplexConjugate yukawaUp * unitaryUpRight = yukawaUp)
    (hInvDown :
      unitaryLeft * entrywiseComplexConjugate yukawaDown * unitaryDownRight = yukawaDown) :
    let hermUp := hermitianYukawaSquare yukawaUp
    let hermDown := hermitianYukawaSquare yukawaDown
    let commutator := matrixCommutator hermUp hermDown
    Matrix.trace (commutator * commutator * commutator) = 0 ∧
    Matrix.det commutator = 0 ∧
    jarlskogCommutatorCubeTraceImaginary hermUp hermDown = 0 := by
  dsimp only
  set hermUp := hermitianYukawaSquare yukawaUp
  set hermDown := hermitianYukawaSquare yukawaDown
  set commutator := matrixCommutator hermUp hermDown
  have hFlip := jarlskog_unitary_generalized_cp_sign_flip
    yukawaUp yukawaDown unitaryLeft unitaryUpRight unitaryDownRight hLeftLeft hUpRight hDownRight
  rw [hInvUp, hInvDown] at hFlip
  have hJZero : jarlskogCommutatorCubeTraceImaginary hermUp hermDown = 0 := by
    linarith
  have hSkew := commutator_of_hermitian_skewHermitian hermUp hermDown
    (hermitianYukawaSquare_isHermitian yukawaUp)
    (hermitianYukawaSquare_isHermitian yukawaDown)
  have hTraceZero : Matrix.trace (commutator * commutator * commutator) = 0 := by
    rw [hSkew.2.2.2.2, hJZero, Complex.ofReal_zero, zero_mul]
  have hDetZero : Matrix.det commutator = 0 := by
    have hDetRel := trace_cube_eq_three_det_of_trace_zero commutator hSkew.2.2.1
    rw [hTraceZero] at hDetRel
    have hThreeNe : (3 : ℂ) ≠ 0 := by norm_num
    exact (mul_eq_zero.mp hDetRel.symm).resolve_left hThreeNe
  exact ⟨hTraceZero, hDetZero, hJZero⟩

private theorem real_coupling_cp_conservation
    (yukawaUp yukawaDown : Matrix (Fin 3) (Fin 3) ℂ)
    (hRealUp : ∀ i j, (yukawaUp i j).im = 0)
    (hRealDown : ∀ i j, (yukawaDown i j).im = 0) :
    let hermUp := hermitianYukawaSquare yukawaUp
    let hermDown := hermitianYukawaSquare yukawaDown
    let commutator := matrixCommutator hermUp hermDown
    hermUpᵀ = hermUp ∧
    hermDownᵀ = hermDown ∧
    commutatorᵀ = -commutator ∧
    (commutator * commutator * commutator)ᵀ = -(commutator * commutator * commutator) ∧
    (∀ i j, (commutator i j).im = 0) ∧
    Matrix.trace (commutator * commutator * commutator) = 0 ∧
    jarlskogCommutatorCubeTraceImaginary hermUp hermDown = 0 := by
  dsimp only
  have hConjUp : entrywiseComplexConjugate yukawaUp = yukawaUp :=
    entrywiseComplexConjugate_eq_self_of_real yukawaUp hRealUp
  have hConjDown : entrywiseComplexConjugate yukawaDown = yukawaDown :=
    entrywiseComplexConjugate_eq_self_of_real yukawaDown hRealDown
  have hFlip := jarlskog_conjugation_sign_flip yukawaUp yukawaDown
  have hConjHermUp :
      entrywiseComplexConjugate (hermitianYukawaSquare yukawaUp) =
      hermitianYukawaSquare yukawaUp := by
    rw [← hFlip.1, hConjUp]
  have hConjHermDown :
      entrywiseComplexConjugate (hermitianYukawaSquare yukawaDown) =
      hermitianYukawaSquare yukawaDown := by
    rw [← hFlip.2.1, hConjDown]
  have hSymmUp : (hermitianYukawaSquare yukawaUp)ᵀ = hermitianYukawaSquare yukawaUp := by
    have hHerm := hermitianYukawaSquare_isHermitian yukawaUp
    ext i j
    have h1 := congrFun (congrFun hHerm i) j
    have h2 := congrFun (congrFun hConjHermUp j) i
    simp only [Matrix.conjTranspose_apply, entrywiseComplexConjugate, Matrix.map_apply] at h1 h2
    change hermitianYukawaSquare yukawaUp j i = hermitianYukawaSquare yukawaUp i j
    rw [← h2]
    exact h1
  have hSymmDown : (hermitianYukawaSquare yukawaDown)ᵀ = hermitianYukawaSquare yukawaDown := by
    have hHerm := hermitianYukawaSquare_isHermitian yukawaDown
    ext i j
    have h1 := congrFun (congrFun hHerm i) j
    have h2 := congrFun (congrFun hConjHermDown j) i
    simp only [Matrix.conjTranspose_apply, entrywiseComplexConjugate, Matrix.map_apply] at h1 h2
    change hermitianYukawaSquare yukawaDown j i = hermitianYukawaSquare yukawaDown i j
    rw [← h2]
    exact h1
  set hermUp := hermitianYukawaSquare yukawaUp
  set hermDown := hermitianYukawaSquare yukawaDown
  set comm := matrixCommutator hermUp hermDown
  have hSkewT : commᵀ = -comm := by
    change (hermUp * hermDown - hermDown * hermUp)ᵀ = -(hermUp * hermDown - hermDown * hermUp)
    rw [Matrix.transpose_sub, Matrix.transpose_mul, Matrix.transpose_mul, hSymmUp, hSymmDown]
    abel
  have hCubeSkewT : (comm * comm * comm)ᵀ = -(comm * comm * comm) := by
    rw [Matrix.transpose_mul, Matrix.transpose_mul, hSkewT]
    simp only [Matrix.neg_mul, Matrix.mul_neg, neg_neg]
    rw [Matrix.mul_assoc]
  have hConjComm : entrywiseComplexConjugate comm = comm := by
    have hC := hFlip.2.2.1
    rw [hConjHermUp, hConjHermDown] at hC
    exact hC.symm
  have hCommReal : ∀ i j, (comm i j).im = 0 := by
    intro i j
    have hEntry := congrFun (congrFun hConjComm i) j
    simp only [entrywiseComplexConjugate, Matrix.map_apply] at hEntry
    have hIm := congrArg Complex.im hEntry
    simp only [Complex.conj_im] at hIm
    linarith
  have hGen := generalized_cp_conservation yukawaUp yukawaDown 1 1 1
    (by simp) (by simp) (by simp)
    (by simpa [Matrix.one_mul, Matrix.mul_one] using hConjUp)
    (by simpa [Matrix.one_mul, Matrix.mul_one] using hConjDown)
  exact ⟨hSymmUp, hSymmDown, hSkewT, hCubeSkewT, hCommReal, hGen.1, hGen.2.2⟩

private theorem orbifoldZetaTwelve_pow (step n : ℕ) :
    orbifoldZetaTwelve step ^ n = orbifoldZetaTwelve (n * step) := by
  unfold orbifoldZetaTwelve
  rw [← Complex.exp_nat_mul]
  congr 1
  push_cast
  ring

private theorem orbifoldZetaTwelve_star_mul_self (step : ℕ) :
    star (orbifoldZetaTwelve step) * orbifoldZetaTwelve step = 1 := by
  unfold orbifoldZetaTwelve
  change (starRingEnd ℂ) (Complex.exp _) * Complex.exp _ = 1
  rw [← Complex.exp_conj, ← Complex.exp_add, map_mul, Complex.conj_ofReal, Complex.conj_I]
  have hZero :
      ((2 * Real.pi * (step : ℝ) / 12 : ℝ) : ℂ) * -Complex.I +
        ((2 * Real.pi * (step : ℝ) / 12 : ℝ) : ℂ) * Complex.I = 0 := by
    ring
  rw [hZero, Complex.exp_zero]

private theorem orbifoldZetaTwelve_properties :
    orbifoldZetaTwelve 0 = 1 ∧
    orbifoldZetaTwelve 12 = 1 ∧
    orbifoldZetaTwelve 6 = -1 ∧
    (∀ step : ℕ,
      orbifoldZetaTwelve step ^ 12 = 1 ∧
      orbifoldZetaTwelve (step % 12) = orbifoldZetaTwelve step ∧
      star (orbifoldZetaTwelve step) = orbifoldZetaTwelve ((12 - step % 12) % 12)) := by
  have hZero : orbifoldZetaTwelve 0 = 1 := by
    unfold orbifoldZetaTwelve
    simp
  have hTwelve : orbifoldZetaTwelve 12 = 1 := by
    unfold orbifoldZetaTwelve
    have hArg : (((2 * Real.pi * ((12 : ℕ) : ℝ) / 12 : ℝ) : ℂ) * Complex.I) =
        2 * Real.pi * Complex.I := by
      push_cast
      ring
    rw [hArg]
    exact Complex.exp_two_pi_mul_I
  have hSix : orbifoldZetaTwelve 6 = -1 := by
    unfold orbifoldZetaTwelve
    have hArg : (((2 * Real.pi * ((6 : ℕ) : ℝ) / 12 : ℝ) : ℂ) * Complex.I) =
        Real.pi * Complex.I := by
      push_cast
      ring
    rw [hArg]
    exact Complex.exp_pi_mul_I
  have hAdd : ∀ a b : ℕ, orbifoldZetaTwelve (a + b) = orbifoldZetaTwelve a * orbifoldZetaTwelve b := by
    intro a b
    unfold orbifoldZetaTwelve
    rw [← Complex.exp_add]
    congr 1
    push_cast
    ring
  have hMulTwelve : ∀ q : ℕ, orbifoldZetaTwelve (12 * q) = 1 := by
    intro q
    induction q with
    | zero => simpa using hZero
    | succ m ih =>
      rw [Nat.mul_succ, hAdd, ih, hTwelve, one_mul]
  refine ⟨hZero, hTwelve, hSix, ?_⟩
  intro step
  have hPowTwelve : orbifoldZetaTwelve step ^ 12 = 1 := by
    rw [orbifoldZetaTwelve_pow, hMulTwelve]
  have hMod : orbifoldZetaTwelve (step % 12) = orbifoldZetaTwelve step := by
    have hDivMod : 12 * (step / 12) + step % 12 = step := Nat.div_add_mod step 12
    conv_rhs => rw [← hDivMod]
    rw [hAdd, hMulTwelve, one_mul]
  have hConj : star (orbifoldZetaTwelve step) = orbifoldZetaTwelve ((12 - step % 12) % 12) := by
    rw [← hMod]
    set remainder := step % 12
    have hRemLt : remainder < 12 := Nat.mod_lt step (by decide)
    by_cases hRemZero : remainder = 0
    · rw [hRemZero]
      have hModZero : (12 - 0) % 12 = 0 := by decide
      rw [hModZero, hZero]
      simp
    · have hPos : 0 < remainder := Nat.pos_of_ne_zero hRemZero
      have hSubLt : 12 - remainder < 12 := by omega
      rw [Nat.mod_eq_of_lt hSubLt]
      have hStarExp :
          star (orbifoldZetaTwelve remainder) =
          Complex.exp (-(((2 * Real.pi * (remainder : ℝ) / 12 : ℝ) : ℂ) * Complex.I)) := by
        unfold orbifoldZetaTwelve
        change (starRingEnd ℂ) (Complex.exp _) = _
        rw [← Complex.exp_conj]
        congr 1
        rw [map_mul, Complex.conj_ofReal, Complex.conj_I, mul_neg]
      rw [hStarExp]
      unfold orbifoldZetaTwelve
      have hCastSub : ((12 - remainder : ℕ) : ℝ) = 12 - (remainder : ℝ) :=
        Nat.cast_sub (le_of_lt hRemLt)
      have hSplit :
          (((2 * Real.pi * ((12 - remainder : ℕ) : ℝ) / 12 : ℝ) : ℂ) * Complex.I) =
          (2 * Real.pi * Complex.I) +
            (-(((2 * Real.pi * (remainder : ℝ) / 12 : ℝ) : ℂ) * Complex.I)) := by
        rw [hCastSub]
        push_cast
        ring
      rw [hSplit, Complex.exp_add, Complex.exp_two_pi_mul_I, one_mul]
  exact ⟨hPowTwelve, hMod, hConj⟩

private theorem entrywiseComplexConjugate_add_smul
    (scalar : ℂ) (leftMatrix rightMatrix : Matrix (Fin 3) (Fin 3) ℂ) :
    entrywiseComplexConjugate (leftMatrix + scalar • rightMatrix) =
      entrywiseComplexConjugate leftMatrix +
        starRingEnd ℂ scalar • entrywiseComplexConjugate rightMatrix := by
  ext i j
  simp [entrywiseComplexConjugate, map_add, map_mul]

private theorem diagonal_profile_sandwich_entry
    (leftProfile rightProfile : Fin 3 → ℝ)
    (yukawa : Matrix (Fin 3) (Fin 3) ℂ) (row column : Fin 3) :
    applyDiagonalProfileSandwich leftProfile rightProfile yukawa row column =
      (leftProfile row : ℂ) * yukawa row column * (rightProfile column : ℂ) := by
  unfold applyDiagonalProfileSandwich
  rw [Matrix.mul_diagonal, Matrix.diagonal_mul]

private theorem diagonal_generalized_cp_preserved_by_real_profiles
    (uLeft uRight : Fin 3 → ℂ) (leftProfile rightProfile : Fin 3 → ℝ)
    (innerMatrix : Matrix (Fin 3) (Fin 3) ℂ)
    (hEquivariant :
      Matrix.diagonal uLeft * entrywiseComplexConjugate innerMatrix * Matrix.diagonal uRight =
        innerMatrix) :
    Matrix.diagonal uLeft *
        entrywiseComplexConjugate
          (applyDiagonalProfileSandwich leftProfile rightProfile innerMatrix) *
        Matrix.diagonal uRight =
      applyDiagonalProfileSandwich leftProfile rightProfile innerMatrix := by
  ext i j
  have hEntry := congrFun (congrFun hEquivariant i) j
  simp only [Matrix.mul_diagonal, Matrix.diagonal_mul, entrywiseComplexConjugate,
    Matrix.map_apply, diagonal_profile_sandwich_entry, map_mul, Complex.conj_ofReal] at hEntry ⊢
  calc
    uLeft i * ((leftProfile i : ℂ) * (starRingEnd ℂ) (innerMatrix i j) * (rightProfile j : ℂ)) *
        uRight j
        = (leftProfile i : ℂ) * (uLeft i * (starRingEnd ℂ) (innerMatrix i j) * uRight j) *
            (rightProfile j : ℂ) := by
          ring
    _ = (leftProfile i : ℂ) * innerMatrix i j * (rightProfile j : ℂ) := by
          rw [hEntry]

private theorem diagonal_unitary_of_norm_one
    (phaseVector : Fin 3 → ℂ) (hNorm : ∀ i, star (phaseVector i) * phaseVector i = 1) :
    (Matrix.diagonal phaseVector)ᴴ * Matrix.diagonal phaseVector = 1 ∧
    Matrix.diagonal phaseVector * (Matrix.diagonal phaseVector)ᴴ = 1 := by
  constructor
  · ext i j
    simp only [Matrix.mul_diagonal, Matrix.conjTranspose_apply, Matrix.diagonal_apply,
      Matrix.one_apply]
    by_cases hij : i = j
    · subst hij
      simpa [Complex.star_def] using hNorm i
    · have hji : j ≠ i := fun h => hij h.symm
      simp [hij, hji]
  · ext i j
    simp only [Matrix.diagonal_mul, Matrix.conjTranspose_apply, Matrix.diagonal_apply,
      Matrix.one_apply]
    by_cases hij : i = j
    · subst hij
      simpa [Complex.star_def, mul_comm] using hNorm i
    · have hji : j ≠ i := fun h => hij h.symm
      simp [hij, hji]

private theorem tauOmegaGeneralizedCpMatrix_properties :
    tauOmegaGeneralizedCpMatrixᴴ * tauOmegaGeneralizedCpMatrix = 1 ∧
    tauOmegaGeneralizedCpMatrix * tauOmegaGeneralizedCpMatrixᴴ = 1 ∧
    orbifoldZetaTwelve 4 ^ 3 = 1 ∧
    orbifoldZetaTwelve 8 = orbifoldZetaTwelve 4 ^ 2 ∧
    star (orbifoldZetaTwelve 4) = orbifoldZetaTwelve 8 := by
  have hNorm : ∀ i : Fin 3,
      star (tauOmegaGeneralizedCpVector i) * tauOmegaGeneralizedCpVector i = 1 := by
    intro i
    rcases i with ⟨_ | _ | _ | k, hk⟩
    · change star (1 : ℂ) * 1 = 1
      simp
    · exact orbifoldZetaTwelve_star_mul_self 4
    · exact orbifoldZetaTwelve_star_mul_self 8
    · omega
  have hUnitary := diagonal_unitary_of_norm_one tauOmegaGeneralizedCpVector hNorm
  have hCube : orbifoldZetaTwelve 4 ^ 3 = 1 := by
    rw [orbifoldZetaTwelve_pow]
    exact orbifoldZetaTwelve_properties.2.1
  have hSquare : orbifoldZetaTwelve 8 = orbifoldZetaTwelve 4 ^ 2 := by
    rw [orbifoldZetaTwelve_pow]
  have hStar : star (orbifoldZetaTwelve 4) = orbifoldZetaTwelve 8 := by
    simpa using (orbifoldZetaTwelve_properties.2.2.2 4).2.2
  exact ⟨hUnitary.1, hUnitary.2, hCube, hSquare, hStar⟩

private theorem orbifoldZetaTwelve_twist_matrix_conjugation_flip
    (symUp antiUp symDown antiDown
      unitaryLeft unitaryUpRight unitaryDownRight : Matrix (Fin 3) (Fin 3) ℂ)
    (couplingUp couplingDown : ℝ) (stepUp stepDown : ℕ)
    (hLeftLeft : unitaryLeftᴴ * unitaryLeft = 1)
    (hUpRight : unitaryUpRight * unitaryUpRightᴴ = 1)
    (hDownRight : unitaryDownRight * unitaryDownRightᴴ = 1)
    (hSymUp : unitaryLeft * entrywiseComplexConjugate symUp * unitaryUpRight = symUp)
    (hAntiUp : unitaryLeft * entrywiseComplexConjugate antiUp * unitaryUpRight = antiUp)
    (hSymDown : unitaryLeft * entrywiseComplexConjugate symDown * unitaryDownRight = symDown)
    (hAntiDown : unitaryLeft * entrywiseComplexConjugate antiDown * unitaryDownRight = antiDown) :
    let yukawaUp := symUp + ((couplingUp : ℂ) * orbifoldZetaTwelve stepUp) • antiUp
    let yukawaDown := symDown + ((couplingDown : ℂ) * orbifoldZetaTwelve stepDown) • antiDown
    let yukawaUpConj :=
      symUp + ((couplingUp : ℂ) * orbifoldZetaTwelve ((12 - stepUp % 12) % 12)) • antiUp
    let yukawaDownConj :=
      symDown + ((couplingDown : ℂ) * orbifoldZetaTwelve ((12 - stepDown % 12) % 12)) • antiDown
    jarlskogCommutatorCubeTraceImaginary
        (hermitianYukawaSquare yukawaUpConj) (hermitianYukawaSquare yukawaDownConj) =
      -jarlskogCommutatorCubeTraceImaginary
        (hermitianYukawaSquare yukawaUp) (hermitianYukawaSquare yukawaDown) ∧
    (stepUp % 6 = 0 → stepDown % 6 = 0 →
      jarlskogCommutatorCubeTraceImaginary
        (hermitianYukawaSquare yukawaUp) (hermitianYukawaSquare yukawaDown) = 0) := by
  dsimp only
  have hStarUp : star (orbifoldZetaTwelve stepUp) = orbifoldZetaTwelve ((12 - stepUp % 12) % 12) :=
    (orbifoldZetaTwelve_properties.2.2.2 stepUp).2.2
  have hStarDown :
      star (orbifoldZetaTwelve stepDown) = orbifoldZetaTwelve ((12 - stepDown % 12) % 12) :=
    (orbifoldZetaTwelve_properties.2.2.2 stepDown).2.2
  have hEqUp :
      symUp + ((couplingUp : ℂ) * orbifoldZetaTwelve ((12 - stepUp % 12) % 12)) • antiUp =
      unitaryLeft *
        entrywiseComplexConjugate
          (symUp + ((couplingUp : ℂ) * orbifoldZetaTwelve stepUp) • antiUp) *
        unitaryUpRight := by
    rw [entrywiseComplexConjugate_add_smul, map_mul, Complex.conj_ofReal]
    change _ = unitaryLeft *
      (entrywiseComplexConjugate symUp +
        ((couplingUp : ℂ) * star (orbifoldZetaTwelve stepUp)) •
          entrywiseComplexConjugate antiUp) *
      unitaryUpRight
    rw [hStarUp, Matrix.mul_add, Matrix.add_mul, Matrix.mul_smul, Matrix.smul_mul, hSymUp, hAntiUp]
  have hEqDown :
      symDown + ((couplingDown : ℂ) * orbifoldZetaTwelve ((12 - stepDown % 12) % 12)) • antiDown =
      unitaryLeft *
        entrywiseComplexConjugate
          (symDown + ((couplingDown : ℂ) * orbifoldZetaTwelve stepDown) • antiDown) *
        unitaryDownRight := by
    rw [entrywiseComplexConjugate_add_smul, map_mul, Complex.conj_ofReal]
    change _ = unitaryLeft *
      (entrywiseComplexConjugate symDown +
        ((couplingDown : ℂ) * star (orbifoldZetaTwelve stepDown)) •
          entrywiseComplexConjugate antiDown) *
      unitaryDownRight
    rw [hStarDown, Matrix.mul_add, Matrix.add_mul, Matrix.mul_smul, Matrix.smul_mul,
      hSymDown, hAntiDown]
  have hFlip :
      jarlskogCommutatorCubeTraceImaginary
          (hermitianYukawaSquare
            (symUp + ((couplingUp : ℂ) * orbifoldZetaTwelve ((12 - stepUp % 12) % 12)) • antiUp))
          (hermitianYukawaSquare
            (symDown +
              ((couplingDown : ℂ) * orbifoldZetaTwelve ((12 - stepDown % 12) % 12)) • antiDown)) =
        -jarlskogCommutatorCubeTraceImaginary
          (hermitianYukawaSquare
            (symUp + ((couplingUp : ℂ) * orbifoldZetaTwelve stepUp) • antiUp))
          (hermitianYukawaSquare
            (symDown + ((couplingDown : ℂ) * orbifoldZetaTwelve stepDown) • antiDown)) := by
    rw [hEqUp, hEqDown]
    exact jarlskog_unitary_generalized_cp_sign_flip _ _
      unitaryLeft unitaryUpRight unitaryDownRight hLeftLeft hUpRight hDownRight
  refine ⟨hFlip, ?_⟩
  intro hSixUp hSixDown
  have hFixedStep : ∀ step : ℕ, step % 6 = 0 →
      orbifoldZetaTwelve ((12 - step % 12) % 12) = orbifoldZetaTwelve step := by
    intro step hDivSix
    have hModEq : (12 - step % 12) % 12 = step % 12 := by omega
    rw [hModEq]
    exact (orbifoldZetaTwelve_properties.2.2.2 step).2.1
  rw [hFixedStep stepUp hSixUp, hFixedStep stepDown hSixDown] at hFlip
  linarith

private theorem real_profile_quartic_plaquette_phase_invariance
    (leftProfile rightProfile : Fin 3 → ℝ)
    (yukawa : Matrix (Fin 3) (Fin 3) ℂ)
    (hLeftPos : ∀ i, 0 < leftProfile i) (hRightPos : ∀ j, 0 < rightProfile j)
    (rowOne columnOne rowTwo columnTwo : Fin 3) :
    let rescaled := applyDiagonalProfileSandwich leftProfile rightProfile yukawa
    let positiveFactor :=
      leftProfile rowOne ^ 2 * leftProfile rowTwo ^ 2 *
        rightProfile columnOne ^ 2 * rightProfile columnTwo ^ 2
    quarticYukawaPlaquette rescaled rowOne columnOne rowTwo columnTwo =
      (positiveFactor : ℂ) * quarticYukawaPlaquette yukawa rowOne columnOne rowTwo columnTwo ∧
    0 < positiveFactor ∧
    Complex.arg (quarticYukawaPlaquette rescaled rowOne columnOne rowTwo columnTwo) =
      Complex.arg (quarticYukawaPlaquette yukawa rowOne columnOne rowTwo columnTwo) ∧
    (quarticYukawaPlaquette rescaled rowOne columnOne rowTwo columnTwo ≠ 0 ↔
      quarticYukawaPlaquette yukawa rowOne columnOne rowTwo columnTwo ≠ 0) := by
  dsimp only
  set positiveFactor :=
    leftProfile rowOne ^ 2 * leftProfile rowTwo ^ 2 *
      rightProfile columnOne ^ 2 * rightProfile columnTwo ^ 2
  have hPos : 0 < positiveFactor := by
    have hL1 := hLeftPos rowOne
    have hL2 := hLeftPos rowTwo
    have hR1 := hRightPos columnOne
    have hR2 := hRightPos columnTwo
    positivity
  have hScale :
      quarticYukawaPlaquette (applyDiagonalProfileSandwich leftProfile rightProfile yukawa)
          rowOne columnOne rowTwo columnTwo =
        (positiveFactor : ℂ) * quarticYukawaPlaquette yukawa rowOne columnOne rowTwo columnTwo := by
    unfold quarticYukawaPlaquette
    simp only [diagonal_profile_sandwich_entry, star_mul', Complex.star_def, Complex.conj_ofReal]
    push_cast [positiveFactor]
    ring
  have hPosComplexNe : (positiveFactor : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr (ne_of_gt hPos)
  have hArg :
      Complex.arg (quarticYukawaPlaquette (applyDiagonalProfileSandwich leftProfile rightProfile yukawa)
          rowOne columnOne rowTwo columnTwo) =
        Complex.arg (quarticYukawaPlaquette yukawa rowOne columnOne rowTwo columnTwo) := by
    rw [hScale]
    exact Complex.arg_real_mul (quarticYukawaPlaquette yukawa rowOne columnOne rowTwo columnTwo) hPos
  have hNeZeroIff :
      quarticYukawaPlaquette (applyDiagonalProfileSandwich leftProfile rightProfile yukawa)
          rowOne columnOne rowTwo columnTwo ≠ 0 ↔
        quarticYukawaPlaquette yukawa rowOne columnOne rowTwo columnTwo ≠ 0 := by
    rw [hScale, mul_ne_zero_iff]
    exact ⟨fun h => h.2, fun h => ⟨hPosComplexNe, h⟩⟩
  exact ⟨hScale, hPos, hArg, hNeZeroIff⟩

private theorem real_profile_cross_sector_plaquette_phase_invariance
    (profileQuark profileUp profileDown : Fin 3 → ℝ)
    (yukawaUp yukawaDown : Matrix (Fin 3) (Fin 3) ℂ)
    (hQuarkPos : ∀ i, 0 < profileQuark i)
    (hUpPos : ∀ j, 0 < profileUp j)
    (hDownPos : ∀ j, 0 < profileDown j)
    (rowOne columnUp rowTwo columnDown : Fin 3) :
    let rescaledUp := applyDiagonalProfileSandwich profileQuark profileUp yukawaUp
    let rescaledDown := applyDiagonalProfileSandwich profileQuark profileDown yukawaDown
    let positiveFactor :=
      profileQuark rowOne ^ 2 * profileQuark rowTwo ^ 2 *
        profileUp columnUp ^ 2 * profileDown columnDown ^ 2
    crossSectorQuarticPlaquette rescaledUp rescaledDown rowOne columnUp rowTwo columnDown =
      (positiveFactor : ℂ) *
        crossSectorQuarticPlaquette yukawaUp yukawaDown rowOne columnUp rowTwo columnDown ∧
    0 < positiveFactor ∧
    Complex.arg
        (crossSectorQuarticPlaquette rescaledUp rescaledDown rowOne columnUp rowTwo columnDown) =
      Complex.arg
        (crossSectorQuarticPlaquette yukawaUp yukawaDown rowOne columnUp rowTwo columnDown) ∧
    (crossSectorQuarticPlaquette rescaledUp rescaledDown rowOne columnUp rowTwo columnDown ≠ 0 ↔
      crossSectorQuarticPlaquette yukawaUp yukawaDown rowOne columnUp rowTwo columnDown ≠ 0) := by
  dsimp only
  set positiveFactor :=
    profileQuark rowOne ^ 2 * profileQuark rowTwo ^ 2 *
      profileUp columnUp ^ 2 * profileDown columnDown ^ 2
  have hPos : 0 < positiveFactor := by
    have hQ1 := hQuarkPos rowOne
    have hQ2 := hQuarkPos rowTwo
    have hU := hUpPos columnUp
    have hD := hDownPos columnDown
    positivity
  have hScale :
      crossSectorQuarticPlaquette
          (applyDiagonalProfileSandwich profileQuark profileUp yukawaUp)
          (applyDiagonalProfileSandwich profileQuark profileDown yukawaDown)
          rowOne columnUp rowTwo columnDown =
        (positiveFactor : ℂ) *
          crossSectorQuarticPlaquette yukawaUp yukawaDown rowOne columnUp rowTwo columnDown := by
    unfold crossSectorQuarticPlaquette
    simp only [diagonal_profile_sandwich_entry, star_mul', Complex.star_def, Complex.conj_ofReal]
    push_cast [positiveFactor]
    ring
  have hPosComplexNe : (positiveFactor : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr (ne_of_gt hPos)
  have hArg :
      Complex.arg
          (crossSectorQuarticPlaquette
            (applyDiagonalProfileSandwich profileQuark profileUp yukawaUp)
            (applyDiagonalProfileSandwich profileQuark profileDown yukawaDown)
            rowOne columnUp rowTwo columnDown) =
        Complex.arg
          (crossSectorQuarticPlaquette yukawaUp yukawaDown rowOne columnUp rowTwo columnDown) := by
    rw [hScale]
    exact Complex.arg_real_mul
      (crossSectorQuarticPlaquette yukawaUp yukawaDown rowOne columnUp rowTwo columnDown) hPos
  have hNeZeroIff :
      crossSectorQuarticPlaquette
          (applyDiagonalProfileSandwich profileQuark profileUp yukawaUp)
          (applyDiagonalProfileSandwich profileQuark profileDown yukawaDown)
          rowOne columnUp rowTwo columnDown ≠ 0 ↔
        crossSectorQuarticPlaquette yukawaUp yukawaDown rowOne columnUp rowTwo columnDown ≠ 0 := by
    rw [hScale, mul_ne_zero_iff]
    exact ⟨fun h => h.2, fun h => ⟨hPosComplexNe, h⟩⟩
  exact ⟨hScale, hPos, hArg, hNeZeroIff⟩

/--
Headline Theorem 3: `ℤ_{12}` orbifold CP conjugation, generalized CP equivariance
`U_L M^* U_R = M`, Jarlskog commutator-cube sign flip, and real positive diagonal profile
phase-invariance obstruction.

Scope: Proves in the `Y^{LR}` index convention (`Y^{LR} = (Y^{RL})ᵀ`, where rows are indexed by
the shared left-handed quark doublet `Q_L`, columns by right-handed singlets `u^c` and `d^c`,
Hermitian squares `H_u = Y_u * Y_uᴴ`, `H_d = Y_d * Y_dᴴ`, commutator `C = H_u * H_d - H_d * H_u`,
and `jarlskogCommutatorCubeTraceImaginary H_u H_d = (Matrix.trace (C * C * C)).im`):
(1) exact skew-Hermiticity `Cᴴ = -C`, `(C * C * C)ᴴ = -(C * C * C)`, traceless Newton identity
    `Matrix.trace (C * C * C) = 3 * Matrix.det C`, vanishing real part
    `(Matrix.trace (C * C * C)).re = 0`, and pure imaginary factorization
    `Matrix.trace (C * C * C) = (jarlskogCommutatorCubeTraceImaginary H_u H_d : ℂ) * Complex.I`,
(2) exact generalized-CP conservation (`U_Lᴴ * U_L = 1`, `U_{uR} * U_{uR}ᴴ = 1`,
    `U_{dR} * U_{dR}ᴴ = 1`, `U_L * Y_u^* * U_{uR} = Y_u`, `U_L * Y_d^* * U_{dR} = Y_d` implies
    `Tr(C^3) = 0`, `det C = 0`, and `J = 0`), its entrywise-real specialization `U = 1`, plus the
    proof that ANY diagonal unitary `U = Matrix.diagonal u` (explicitly instantiated at the
    `τ = ω` modular transformation `U = diag(1, ω, ω²)`, `ω = ζ_{12}^4`, with `Uᴴ * U = 1` and
    `U * Uᴴ = 1`) preserves `U * M^* * U = M` and `J = 0` under `applyDiagonalProfileSandwich`
    for arbitrary real profiles `leftProfile, rightProfile : Fin 3 → ℝ`,
(3) exact `ℤ_{12}` orbifold phase algebra (`ζ_{12}^0 = 1`, `ζ_{12}^{12} = 1`, `ζ_{12}^6 = -1`,
    `(ζ_{12}^k)^{12} = 1`, `ζ_{12}^{k % 12} = ζ_{12}^k`,
    `star (ζ_{12}^k) = ζ_{12}^{(12 - k % 12) % 12}`), universal entrywise and unitary
    generalized-CP conjugation sign flip `J ↦ -J`, and the generalized-CP `ℤ_{12}` twist-phase
    matrix conjugation theorem (`U_L sym^* U_R = sym`, `U_L anti^* U_R = anti`) proving BOTH
    `k ↦ (12 - k % 12) % 12` flips `J ↦ -J` AND `stepUp % 6 = 0 ∧ stepDown % 6 = 0 ⇒ J = 0`,
(4) exact real positive diagonal profile phase-invariance obstruction: under arbitrary strictly
    positive real profiles `(a_Q, a_u, a_d)` (representing any real `Z_r` BKT or real `WL7`
    mixing profile), every single-sector and cross-sector quartic Yukawa plaquette scales by a
    strictly positive real prefactor, preserves `Complex.arg` identically, and preserves
    non-vanishing (`plaquette rescaled ≠ 0 ↔ plaquette yukawa ≠ 0`).

Does not prove: Constancy of physical `δ_CKM` under real positive diagonal profiles: while every
elementary quartic Yukawa plaquette phase `Complex.arg` and vanishing locus is strictly invariant
under real positive diagonal profiles, physical `δ_CKM` can still shift slightly via real magnitude
re-weighting of mass-basis eigenvectors (consistent with the companion numerical lab's shift
`1.2295 → 1.2481 rad` in `B_5`). Also does not prove numerical Jacobi SVD or Takagi factorization,
exhaustive 36-class quark or 216-class lepton `ℤ_{12}` twist-phase scans, PDG `δ_CKM` / `J_CP^q` /
`δ_PMNS` numerical pulls, or modulus departure `|τ - ω|` dynamical stabilization.
-/
theorem thm_z12_orbifold_cp_conjugation_jarlskog_flip_and_real_profile_phase_invariance :
    -- (1) Purely imaginary commutator cube and trace-determinant identity for all Y_u, Y_d
    (∀ yukawaUp yukawaDown : Matrix (Fin 3) (Fin 3) ℂ,
      let hermUp := hermitianYukawaSquare yukawaUp
      let hermDown := hermitianYukawaSquare yukawaDown
      let commutator := matrixCommutator hermUp hermDown
      hermUpᴴ = hermUp ∧
      hermDownᴴ = hermDown ∧
      commutatorᴴ = -commutator ∧
      (commutator * commutator * commutator)ᴴ = -(commutator * commutator * commutator) ∧
      Matrix.trace commutator = 0 ∧
      Matrix.trace (commutator * commutator * commutator) = 3 * Matrix.det commutator ∧
      (Matrix.trace (commutator * commutator * commutator)).re = 0 ∧
      Matrix.trace (commutator * commutator * commutator) =
        (jarlskogCommutatorCubeTraceImaginary hermUp hermDown : ℂ) * Complex.I) ∧
    -- (2) Generalized-CP conservation, entrywise-real specialization, and diagonal real-profile invariance
    ((∀ yukawaUp yukawaDown unitaryLeft unitaryUpRight unitaryDownRight : Matrix (Fin 3) (Fin 3) ℂ,
        unitaryLeftᴴ * unitaryLeft = 1 →
        unitaryUpRight * unitaryUpRightᴴ = 1 →
        unitaryDownRight * unitaryDownRightᴴ = 1 →
        unitaryLeft * entrywiseComplexConjugate yukawaUp * unitaryUpRight = yukawaUp →
        unitaryLeft * entrywiseComplexConjugate yukawaDown * unitaryDownRight = yukawaDown →
        let hermUp := hermitianYukawaSquare yukawaUp
        let hermDown := hermitianYukawaSquare yukawaDown
        let commutator := matrixCommutator hermUp hermDown
        Matrix.trace (commutator * commutator * commutator) = 0 ∧
        Matrix.det commutator = 0 ∧
        jarlskogCommutatorCubeTraceImaginary hermUp hermDown = 0) ∧
     (∀ yukawaUp yukawaDown : Matrix (Fin 3) (Fin 3) ℂ,
        (∀ i j, (yukawaUp i j).im = 0) →
        (∀ i j, (yukawaDown i j).im = 0) →
        let hermUp := hermitianYukawaSquare yukawaUp
        let hermDown := hermitianYukawaSquare yukawaDown
        let commutator := matrixCommutator hermUp hermDown
        hermUpᵀ = hermUp ∧
        hermDownᵀ = hermDown ∧
        commutatorᵀ = -commutator ∧
        (commutator * commutator * commutator)ᵀ = -(commutator * commutator * commutator) ∧
        (∀ i j, (commutator i j).im = 0) ∧
        Matrix.trace (commutator * commutator * commutator) = 0 ∧
        jarlskogCommutatorCubeTraceImaginary hermUp hermDown = 0) ∧
     (∀ phaseVector : Fin 3 → ℂ,
        let unitaryDiag := Matrix.diagonal phaseVector
        unitaryDiagᴴ * unitaryDiag = 1 →
        unitaryDiag * unitaryDiagᴴ = 1 →
        (∀ innerMatrix : Matrix (Fin 3) (Fin 3) ℂ, ∀ leftProfile rightProfile : Fin 3 → ℝ,
          unitaryDiag * entrywiseComplexConjugate innerMatrix * unitaryDiag = innerMatrix →
          unitaryDiag *
              entrywiseComplexConjugate
                (applyDiagonalProfileSandwich leftProfile rightProfile innerMatrix) *
              unitaryDiag =
            applyDiagonalProfileSandwich leftProfile rightProfile innerMatrix) ∧
        (∀ yukawaUp yukawaDown : Matrix (Fin 3) (Fin 3) ℂ,
          ∀ profileQuark profileUp profileDown : Fin 3 → ℝ,
          unitaryDiag * entrywiseComplexConjugate yukawaUp * unitaryDiag = yukawaUp →
          unitaryDiag * entrywiseComplexConjugate yukawaDown * unitaryDiag = yukawaDown →
          jarlskogCommutatorCubeTraceImaginary
              (hermitianYukawaSquare (applyDiagonalProfileSandwich profileQuark profileUp yukawaUp))
              (hermitianYukawaSquare
                (applyDiagonalProfileSandwich profileQuark profileDown yukawaDown)) = 0)) ∧
     (tauOmegaGeneralizedCpMatrixᴴ * tauOmegaGeneralizedCpMatrix = 1 ∧
      tauOmegaGeneralizedCpMatrix * tauOmegaGeneralizedCpMatrixᴴ = 1 ∧
      orbifoldZetaTwelve 4 ^ 3 = 1 ∧
      orbifoldZetaTwelve 8 = orbifoldZetaTwelve 4 ^ 2 ∧
      star (orbifoldZetaTwelve 4) = orbifoldZetaTwelve 8 ∧
      (∀ innerMatrix : Matrix (Fin 3) (Fin 3) ℂ, ∀ leftProfile rightProfile : Fin 3 → ℝ,
        tauOmegaGeneralizedCpMatrix * entrywiseComplexConjugate innerMatrix *
            tauOmegaGeneralizedCpMatrix = innerMatrix →
        tauOmegaGeneralizedCpMatrix *
            entrywiseComplexConjugate
              (applyDiagonalProfileSandwich leftProfile rightProfile innerMatrix) *
            tauOmegaGeneralizedCpMatrix =
          applyDiagonalProfileSandwich leftProfile rightProfile innerMatrix) ∧
      (∀ yukawaUp yukawaDown : Matrix (Fin 3) (Fin 3) ℂ,
        ∀ profileQuark profileUp profileDown : Fin 3 → ℝ,
        tauOmegaGeneralizedCpMatrix * entrywiseComplexConjugate yukawaUp *
            tauOmegaGeneralizedCpMatrix = yukawaUp →
        tauOmegaGeneralizedCpMatrix * entrywiseComplexConjugate yukawaDown *
            tauOmegaGeneralizedCpMatrix = yukawaDown →
        jarlskogCommutatorCubeTraceImaginary
            (hermitianYukawaSquare (applyDiagonalProfileSandwich profileQuark profileUp yukawaUp))
            (hermitianYukawaSquare
              (applyDiagonalProfileSandwich profileQuark profileDown yukawaDown)) = 0))) ∧
    -- (3) Exact Z_12 root conjugation and generalized-CP Jarlskog conjugation sign flip
    ((orbifoldZetaTwelve 0 = 1 ∧
      orbifoldZetaTwelve 12 = 1 ∧
      orbifoldZetaTwelve 6 = -1 ∧
      ∀ step : ℕ,
        orbifoldZetaTwelve step ^ 12 = 1 ∧
        orbifoldZetaTwelve (step % 12) = orbifoldZetaTwelve step ∧
        star (orbifoldZetaTwelve step) = orbifoldZetaTwelve ((12 - step % 12) % 12)) ∧
     (∀ yukawaUp yukawaDown : Matrix (Fin 3) (Fin 3) ℂ,
        hermitianYukawaSquare (entrywiseComplexConjugate yukawaUp) =
          entrywiseComplexConjugate (hermitianYukawaSquare yukawaUp) ∧
        hermitianYukawaSquare (entrywiseComplexConjugate yukawaDown) =
          entrywiseComplexConjugate (hermitianYukawaSquare yukawaDown) ∧
        matrixCommutator
            (entrywiseComplexConjugate (hermitianYukawaSquare yukawaUp))
            (entrywiseComplexConjugate (hermitianYukawaSquare yukawaDown)) =
          entrywiseComplexConjugate
            (matrixCommutator (hermitianYukawaSquare yukawaUp) (hermitianYukawaSquare yukawaDown)) ∧
        jarlskogCommutatorCubeTraceImaginary
            (hermitianYukawaSquare (entrywiseComplexConjugate yukawaUp))
            (hermitianYukawaSquare (entrywiseComplexConjugate yukawaDown)) =
          -jarlskogCommutatorCubeTraceImaginary
            (hermitianYukawaSquare yukawaUp) (hermitianYukawaSquare yukawaDown)) ∧
     (∀ yukawaUp yukawaDown unitaryLeft unitaryUpRight unitaryDownRight : Matrix (Fin 3) (Fin 3) ℂ,
        unitaryLeftᴴ * unitaryLeft = 1 →
        unitaryUpRight * unitaryUpRightᴴ = 1 →
        unitaryDownRight * unitaryDownRightᴴ = 1 →
        jarlskogCommutatorCubeTraceImaginary
            (hermitianYukawaSquare
              (unitaryLeft * entrywiseComplexConjugate yukawaUp * unitaryUpRight))
            (hermitianYukawaSquare
              (unitaryLeft * entrywiseComplexConjugate yukawaDown * unitaryDownRight)) =
          -jarlskogCommutatorCubeTraceImaginary
            (hermitianYukawaSquare yukawaUp) (hermitianYukawaSquare yukawaDown)) ∧
     (∀ symUp antiUp symDown antiDown
          unitaryLeft unitaryUpRight unitaryDownRight : Matrix (Fin 3) (Fin 3) ℂ,
        ∀ couplingUp couplingDown : ℝ, ∀ stepUp stepDown : ℕ,
        unitaryLeftᴴ * unitaryLeft = 1 →
        unitaryUpRight * unitaryUpRightᴴ = 1 →
        unitaryDownRight * unitaryDownRightᴴ = 1 →
        unitaryLeft * entrywiseComplexConjugate symUp * unitaryUpRight = symUp →
        unitaryLeft * entrywiseComplexConjugate antiUp * unitaryUpRight = antiUp →
        unitaryLeft * entrywiseComplexConjugate symDown * unitaryDownRight = symDown →
        unitaryLeft * entrywiseComplexConjugate antiDown * unitaryDownRight = antiDown →
        let yukawaUp := symUp + ((couplingUp : ℂ) * orbifoldZetaTwelve stepUp) • antiUp
        let yukawaDown := symDown + ((couplingDown : ℂ) * orbifoldZetaTwelve stepDown) • antiDown
        let yukawaUpConj :=
          symUp + ((couplingUp : ℂ) * orbifoldZetaTwelve ((12 - stepUp % 12) % 12)) • antiUp
        let yukawaDownConj :=
          symDown + ((couplingDown : ℂ) * orbifoldZetaTwelve ((12 - stepDown % 12) % 12)) • antiDown
        jarlskogCommutatorCubeTraceImaginary
            (hermitianYukawaSquare yukawaUpConj) (hermitianYukawaSquare yukawaDownConj) =
          -jarlskogCommutatorCubeTraceImaginary
            (hermitianYukawaSquare yukawaUp) (hermitianYukawaSquare yukawaDown) ∧
        (stepUp % 6 = 0 → stepDown % 6 = 0 →
          jarlskogCommutatorCubeTraceImaginary
            (hermitianYukawaSquare yukawaUp) (hermitianYukawaSquare yukawaDown) = 0))) ∧
    -- (4) Exact real positive diagonal profile phase-invariance and non-vanishing obstruction
    (∀ profileQuark profileUp profileDown : Fin 3 → ℝ,
      ∀ yukawaUp yukawaDown : Matrix (Fin 3) (Fin 3) ℂ,
      (∀ i, 0 < profileQuark i) →
      (∀ j, 0 < profileUp j) →
      (∀ j, 0 < profileDown j) →
      ∀ rowOne columnOne rowTwo columnTwo : Fin 3,
      let rescaledUp := applyDiagonalProfileSandwich profileQuark profileUp yukawaUp
      let rescaledDown := applyDiagonalProfileSandwich profileQuark profileDown yukawaDown
      (quarticYukawaPlaquette rescaledUp rowOne columnOne rowTwo columnTwo =
          ((profileQuark rowOne ^ 2 * profileQuark rowTwo ^ 2 *
            profileUp columnOne ^ 2 * profileUp columnTwo ^ 2 : ℝ) : ℂ) *
            quarticYukawaPlaquette yukawaUp rowOne columnOne rowTwo columnTwo ∧
       0 < profileQuark rowOne ^ 2 * profileQuark rowTwo ^ 2 *
             profileUp columnOne ^ 2 * profileUp columnTwo ^ 2 ∧
       Complex.arg (quarticYukawaPlaquette rescaledUp rowOne columnOne rowTwo columnTwo) =
         Complex.arg (quarticYukawaPlaquette yukawaUp rowOne columnOne rowTwo columnTwo) ∧
       (quarticYukawaPlaquette rescaledUp rowOne columnOne rowTwo columnTwo ≠ 0 ↔
         quarticYukawaPlaquette yukawaUp rowOne columnOne rowTwo columnTwo ≠ 0)) ∧
      (quarticYukawaPlaquette rescaledDown rowOne columnOne rowTwo columnTwo =
          ((profileQuark rowOne ^ 2 * profileQuark rowTwo ^ 2 *
            profileDown columnOne ^ 2 * profileDown columnTwo ^ 2 : ℝ) : ℂ) *
            quarticYukawaPlaquette yukawaDown rowOne columnOne rowTwo columnTwo ∧
       0 < profileQuark rowOne ^ 2 * profileQuark rowTwo ^ 2 *
             profileDown columnOne ^ 2 * profileDown columnTwo ^ 2 ∧
       Complex.arg (quarticYukawaPlaquette rescaledDown rowOne columnOne rowTwo columnTwo) =
         Complex.arg (quarticYukawaPlaquette yukawaDown rowOne columnOne rowTwo columnTwo) ∧
       (quarticYukawaPlaquette rescaledDown rowOne columnOne rowTwo columnTwo ≠ 0 ↔
         quarticYukawaPlaquette yukawaDown rowOne columnOne rowTwo columnTwo ≠ 0)) ∧
      (crossSectorQuarticPlaquette rescaledUp rescaledDown rowOne columnOne rowTwo columnTwo =
          ((profileQuark rowOne ^ 2 * profileQuark rowTwo ^ 2 *
            profileUp columnOne ^ 2 * profileDown columnTwo ^ 2 : ℝ) : ℂ) *
            crossSectorQuarticPlaquette yukawaUp yukawaDown rowOne columnOne rowTwo columnTwo ∧
       0 < profileQuark rowOne ^ 2 * profileQuark rowTwo ^ 2 *
             profileUp columnOne ^ 2 * profileDown columnTwo ^ 2 ∧
       Complex.arg
           (crossSectorQuarticPlaquette rescaledUp rescaledDown rowOne columnOne rowTwo columnTwo) =
         Complex.arg
           (crossSectorQuarticPlaquette yukawaUp yukawaDown rowOne columnOne rowTwo columnTwo) ∧
       (crossSectorQuarticPlaquette rescaledUp rescaledDown rowOne columnOne rowTwo columnTwo ≠ 0 ↔
         crossSectorQuarticPlaquette yukawaUp yukawaDown rowOne columnOne rowTwo columnTwo ≠ 0))) := by
  refine ⟨?_, ⟨?_, ?_, ?_, ?_⟩, ⟨orbifoldZetaTwelve_properties, ?_, ?_, ?_⟩, ?_⟩
  · intro yukawaUp yukawaDown
    dsimp only
    have hUp := hermitianYukawaSquare_isHermitian yukawaUp
    have hDown := hermitianYukawaSquare_isHermitian yukawaDown
    have hSkew := commutator_of_hermitian_skewHermitian
      (hermitianYukawaSquare yukawaUp) (hermitianYukawaSquare yukawaDown) hUp hDown
    have hDet := trace_cube_eq_three_det_of_trace_zero _ hSkew.2.2.1
    exact ⟨hUp, hDown, hSkew.1, hSkew.2.1, hSkew.2.2.1, hDet, hSkew.2.2.2.1, hSkew.2.2.2.2⟩
  · intro yukawaUp yukawaDown unitaryLeft unitaryUpRight unitaryDownRight
      hLL hUR hDR hInvUp hInvDown
    exact generalized_cp_conservation yukawaUp yukawaDown
      unitaryLeft unitaryUpRight unitaryDownRight hLL hUR hDR hInvUp hInvDown
  · intro yukawaUp yukawaDown hRealUp hRealDown
    exact real_coupling_cp_conservation yukawaUp yukawaDown hRealUp hRealDown
  · intro phaseVector
    dsimp only
    intro hLeft hRight
    refine ⟨?_, ?_⟩
    · intro innerMatrix leftProfile rightProfile hEq
      exact diagonal_generalized_cp_preserved_by_real_profiles
        phaseVector phaseVector leftProfile rightProfile innerMatrix hEq
    · intro yukawaUp yukawaDown profileQuark profileUp profileDown hInvUp hInvDown
      have hUpDressed := diagonal_generalized_cp_preserved_by_real_profiles
        phaseVector phaseVector profileQuark profileUp yukawaUp hInvUp
      have hDownDressed := diagonal_generalized_cp_preserved_by_real_profiles
        phaseVector phaseVector profileQuark profileDown yukawaDown hInvDown
      exact (generalized_cp_conservation
        (applyDiagonalProfileSandwich profileQuark profileUp yukawaUp)
        (applyDiagonalProfileSandwich profileQuark profileDown yukawaDown)
        (Matrix.diagonal phaseVector) (Matrix.diagonal phaseVector) (Matrix.diagonal phaseVector)
        hLeft hRight hRight hUpDressed hDownDressed).2.2
  · have hTau := tauOmegaGeneralizedCpMatrix_properties
    refine ⟨hTau.1, hTau.2.1, hTau.2.2.1, hTau.2.2.2.1, hTau.2.2.2.2, ?_, ?_⟩
    · intro innerMatrix leftProfile rightProfile hEq
      exact diagonal_generalized_cp_preserved_by_real_profiles
        tauOmegaGeneralizedCpVector tauOmegaGeneralizedCpVector
        leftProfile rightProfile innerMatrix hEq
    · intro yukawaUp yukawaDown profileQuark profileUp profileDown hInvUp hInvDown
      have hUpDressed := diagonal_generalized_cp_preserved_by_real_profiles
        tauOmegaGeneralizedCpVector tauOmegaGeneralizedCpVector
        profileQuark profileUp yukawaUp hInvUp
      have hDownDressed := diagonal_generalized_cp_preserved_by_real_profiles
        tauOmegaGeneralizedCpVector tauOmegaGeneralizedCpVector
        profileQuark profileDown yukawaDown hInvDown
      exact (generalized_cp_conservation
        (applyDiagonalProfileSandwich profileQuark profileUp yukawaUp)
        (applyDiagonalProfileSandwich profileQuark profileDown yukawaDown)
        tauOmegaGeneralizedCpMatrix tauOmegaGeneralizedCpMatrix tauOmegaGeneralizedCpMatrix
        hTau.1 hTau.2.1 hTau.2.1 hUpDressed hDownDressed).2.2
  · intro yukawaUp yukawaDown
    exact jarlskog_conjugation_sign_flip yukawaUp yukawaDown
  · intro yukawaUp yukawaDown unitaryLeft unitaryUpRight unitaryDownRight hLL hUR hDR
    exact jarlskog_unitary_generalized_cp_sign_flip
      yukawaUp yukawaDown unitaryLeft unitaryUpRight unitaryDownRight hLL hUR hDR
  · intro symUp antiUp symDown antiDown unitaryLeft unitaryUpRight unitaryDownRight
      couplingUp couplingDown stepUp stepDown hLL hUR hDR hSU hAU hSD hAD
    exact orbifoldZetaTwelve_twist_matrix_conjugation_flip
      symUp antiUp symDown antiDown unitaryLeft unitaryUpRight unitaryDownRight
      couplingUp couplingDown stepUp stepDown hLL hUR hDR hSU hAU hSD hAD
  · intro profileQuark profileUp profileDown yukawaUp yukawaDown hQPos hUPos hDPos
      rowOne columnOne rowTwo columnTwo
    exact ⟨real_profile_quartic_plaquette_phase_invariance
        profileQuark profileUp yukawaUp hQPos hUPos rowOne columnOne rowTwo columnTwo,
      real_profile_quartic_plaquette_phase_invariance
        profileQuark profileDown yukawaDown hQPos hDPos rowOne columnOne rowTwo columnTwo,
      real_profile_cross_sector_plaquette_phase_invariance
        profileQuark profileUp profileDown yukawaUp yukawaDown hQPos hUPos hDPos
        rowOne columnOne rowTwo columnTwo⟩

end RadiativeBraneKineticWL7SU6AndZ12DiscreteCPPhases
end Vibe

end
end
