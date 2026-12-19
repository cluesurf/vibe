module

public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.PolarDeSitter3434CausalSetAndDTheoryQutrit
public import Vibe.QuarkDoubleCover2TModuliStabilizationAndGoldbergerWiseCusp
public import Vibe.SpectralActionNoGoAndDualCuspModularFlavor
public import Vibe.WarpedSpectralActionBipartitePolarAndSeesawFlavor
public import Work.ModularFlavorGamma3Spin10TwoLoopCouplingsAndSelfDualD4

import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Global Minkowski `j = ±864i` Modular Vacuum, Three-Boundary CP Wall, Sequestered BPST Quintessence Decay, WGC Clockwork Bounds, and Non-Abelian `D₄` Quantum-Link Scaling

Scope: Three constructive, custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) exact global Minkowski `SL(2, ℤ)` potential minimum at `j = ±864i` (`u = ±i/2`), elevation of
`u ∈ {0, 1}`, and the three-boundary (`Re = 0, ±1/2`, `|τ| = 1`) generalized-CP Jarlskog wall for
`2T` (`diagAutomorphy3 kQD kQ3 u * block3S`, `block3T`) and `A₄` (`rho3S`, `rho3T`, `rho3TInv`);
(2) algebraic trace-constraint shift immunity and sign dichotomy for single-`σ` vs two-4-form
sequestering, effective 1D/volume-envelope `iTot T / T` future-decay survival (`> 99%` of `V₀`),
and `M₉₆` BPST prefactor shift plus leading `q^{K-1}` WGC clockwork (`K = 7` at `q = 3`; `K = 10` at
`q = 2`, shifted to `K = 9` by Kaplan-Rattazzi `N₀`) vs `N`-flation (`N > 80,000`);
(3) `SU(2)` `SO(5)` `4`-state spinor algebra and zero electric gap (`E_L² + E_R² = (3/4) I₄`),
universal `c_B`-invariant Legendre scaling for arbitrary gapped finite quantum-link representations
with finite critical response `M_R > 0` (excluding zero-gap links), `ΔD = 5` `g₅² ∈ (1.39, 1.40)`
containment below `1.425` and above KS rotor limits, consistent pure-YM (`N_f = 0, b₀ = 11`) `L₅ = 5`
scale `ξ / a ∈ (10¹⁰, 10¹¹)` vs fixed-`g₅²` `L₅ = 10` (`α₄⁻¹ = 90.26`) `> 10¹⁹` and `L₅ = 10` wall
`g₅²(10, 45.13) > 2.616`.

Does not prove: Boundary CP-invariance relations `U H* Uᴴ = H` or classical `j(i) = 1728, j(ω) = 0`
from `q`-series modular forms (taken as hypotheses), `q`-series `j(τ_M) = +864i` or 14-obs fits
(`1.52%–4.39%` RMS, `Δ_BG` on `m_u / m_c`, 17-obs real-`r` wall), Kaloper-Padilla variational field
equations or FRW `a(t)³`-weighted 4-volume RK4 integration (`w₀, w_a, Ω_φ(1100)`), sharpened or
sublattice WGC validity of clockwork `f_eff`, `N_f = 6` (`b₀ = 7`) fermionic QCD running needed for
`M_GUT / Λ_QCD` at `L₅ = 5, α_GUT⁻¹ = 45.13`, sparse-Lanczos `125/175/256/400/625`-state cluster
diagonalization, or full non-perturbative 5D lattice Monte Carlo on `D₄ × [0, L₅]`.

Headline theorems:
1. `Vibe.SingleModulusGlobalMinimaSequesteringAndNonAbelianD4.thm_smgn_global_minkowski_j864i_vacuum_and_unit_circle_cp_wall`
2. `Vibe.SingleModulusGlobalMinimaSequesteringAndNonAbelianD4.thm_smgn_sequestering_shift_immunity_future_decay_and_wgc_clockwork`
3. `Vibe.SingleModulusGlobalMinimaSequesteringAndNonAbelianD4.thm_smgn_nonabelian_so5_zero_gap_legendre_scaling_and_d4_gut_window`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace SingleModulusGlobalMinimaSequesteringAndNonAbelianD4

open scoped BigOperators Matrix ComplexConjugate
open Vibe.PolarDeSitter3434CausalSetAndDTheoryQutrit
  (dTheoryTwoLoopLogXi)
open Vibe.QuarkDoubleCover2TModuliStabilizationAndGoldbergerWiseCusp
  (InOpenFundDom mobiusS mobiusT cpReflect0
    jarlskogRawTrace bpstInstantonAction reducedPlanckMassGeV
    rho2T diagAutomorphy3 block3S rho3TInv
    thm_qmgw_double_cover_2t_sl23_and_boundary_cp_vanishing_wall)
open Vibe.SpectralActionNoGoAndDualCuspModularFlavor
  (observedPlanckMassGeV)
open Vibe.WarpedSpectralActionBipartitePolarAndSeesawFlavor
  (continuumWaveSpeedSq dLatticePrimitiveVol dLatticeElectricNorm dLatticeMagneticNorm)
open Work.ModularFlavorGamma3Spin10TwoLoopCouplingsAndSelfDualD4
  (rho3S rho3T)

/-! ## Section 1: Global Minkowski `j = ±864i` Modular Vacuum and Complete Three-Boundary CP Wall -/

/-- Canonical `N = 1` stabilizer F-term modular potential
    `V(y, |η|², u) = |1 + 4 u²|² / (y³ |η|¹²)` for `W = S (1 + 4 u²) / η⁶` and
    `K = -3 ln(2 Im τ) + |S|²` evaluated at `S = 0`, where `y = 2 Im τ > 0`, `etaNormSq = |η(τ)|² > 0`,
    and `u = j(τ) / 1728`. -/
def minkowskiModularPot (y etaNormSq : ℝ) (u : ℂ) : ℝ :=
  Complex.normSq (1 + 4 * u ^ 2) / (y ^ 3 * etaNormSq ^ 6)

/-- Inverse `SL(2, ℤ)` Möbius translation `T⁻¹ : τ ↦ τ - 1`. -/
def mobiusTInv (τ : ℂ) : ℂ :=
  τ - 1

/-- Closed `SL(2, ℤ)` fundamental domain `ℱ = {z ∈ ℂ | Im(z) > 0, -1/2 ≤ Re(z) ≤ 1/2, |z|² ≥ 1}`. -/
def InClosedFundDom (z : ℂ) : Prop :=
  0 < z.im ∧ -((1 : ℝ) / 2) ≤ z.re ∧ z.re ≤ (1 : ℝ) / 2 ∧ 1 ≤ Complex.normSq z

/-- Left-handed `3 × 3` unitary block `T`-generator `rho2T rep ⊕ 1` acting on the `2T`
    representation `2_rep ⊕ 1` (`rep ∈ {0, 1, 2}`). -/
def block3T (rep : Fin 3) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun i j =>
    match i, j with
    | 0, 0 => rho2T rep 0 0
    | 0, 1 => rho2T rep 0 1
    | 1, 0 => rho2T rep 1 0
    | 1, 1 => rho2T rep 1 1
    | 2, 2 => 1
    | _, _ => 0

private lemma poly_1_add_4_sq_factor (u : ℂ) :
    1 + 4 * u ^ 2 = 4 * (u - Complex.I / 2) * (u + Complex.I / 2) := by
  have hI2 : Complex.I ^ 2 = -1 := Complex.I_sq
  linear_combination hI2

private lemma minkowski_modular_pot_properties :
    (∀ y etaNormSq : ℝ, 0 < y → 0 < etaNormSq →
      (∀ u : ℂ, 0 ≤ minkowskiModularPot y etaNormSq u) ∧
      (∀ u : ℂ, minkowskiModularPot y etaNormSq u = 0 ↔
        u = Complex.I / 2 ∨ u = -(Complex.I / 2)) ∧
      (∀ j : ℂ, minkowskiModularPot y etaNormSq (j / 1728) = 0 ↔
        j = 864 * Complex.I ∨ j = -(864 * Complex.I)) ∧
      (∀ u : ℂ, u ≠ Complex.I / 2 → u ≠ -(Complex.I / 2) →
        0 < minkowskiModularPot y etaNormSq u) ∧
      (Complex.normSq (1 + 4 * (1 : ℂ) ^ 2) = 25 ∧
       minkowskiModularPot y etaNormSq 1 = 25 / (y ^ 3 * etaNormSq ^ 6) ∧
       0 < minkowskiModularPot y etaNormSq 1) ∧
      (Complex.normSq (1 + 4 * (0 : ℂ) ^ 2) = 1 ∧
       minkowskiModularPot y etaNormSq 0 = 1 / (y ^ 3 * etaNormSq ^ 6) ∧
       0 < minkowskiModularPot y etaNormSq 0) ∧
      (∀ u : ℂ, minkowskiModularPot y etaNormSq (star u) = minkowskiModularPot y etaNormSq u) ∧
      (∀ r : ℝ, 0 < r → ∀ u : ℂ,
        minkowskiModularPot (y / r ^ 2) (r * etaNormSq) u = minkowskiModularPot y etaNormSq u)) ∧
    (star (Complex.I / 2) = -(Complex.I / 2) ∧
     (Complex.I / 2 : ℂ) ≠ -(Complex.I / 2)) := by
  have hPair : star (Complex.I / 2) = -(Complex.I / 2) ∧
      (Complex.I / 2 : ℂ) ≠ -(Complex.I / 2) := by
    constructor
    · simp; ring
    · intro hEq
      have hIm := congrArg Complex.im hEq
      simp at hIm
      linarith
  refine ⟨?_, hPair⟩
  intro y etaNormSq hy heta
  have hDenPos : 0 < y ^ 3 * etaNormSq ^ 6 := by positivity
  have hDenNe : y ^ 3 * etaNormSq ^ 6 ≠ 0 := ne_of_gt hDenPos
  have hNonneg : ∀ u : ℂ, 0 ≤ minkowskiModularPot y etaNormSq u := fun u => by
    unfold minkowskiModularPot
    exact div_nonneg (Complex.normSq_nonneg _) (le_of_lt hDenPos)
  have hZeroIff : ∀ u : ℂ, minkowskiModularPot y etaNormSq u = 0 ↔
      u = Complex.I / 2 ∨ u = -(Complex.I / 2) := by
    intro u
    unfold minkowskiModularPot
    rw [div_eq_zero_iff]
    constructor
    · intro h
      rcases h with hNum | hDen
      · have hZ : 1 + 4 * u ^ 2 = 0 := Complex.normSq_eq_zero.mp hNum
        rw [poly_1_add_4_sq_factor] at hZ
        rcases mul_eq_zero.mp hZ with h4 | hPlus
        · rcases mul_eq_zero.mp h4 with h40 | hMinus
          · norm_num at h40
          · left; exact sub_eq_zero.mp hMinus
        · right; exact eq_neg_of_add_eq_zero_left hPlus
      · exact absurd hDen hDenNe
    · intro h
      left
      rw [Complex.normSq_eq_zero, poly_1_add_4_sq_factor]
      rcases h with rfl | rfl <;> ring
  have hZeroJ : ∀ j : ℂ, minkowskiModularPot y etaNormSq (j / 1728) = 0 ↔
      j = 864 * Complex.I ∨ j = -(864 * Complex.I) := by
    intro j
    rw [hZeroIff (j / 1728)]
    constructor
    · rintro (h | h)
      · left
        have h1 := (div_eq_iff (by norm_num : (1728 : ℂ) ≠ 0)).mp h
        linear_combination h1
      · right
        have h1 := (div_eq_iff (by norm_num : (1728 : ℂ) ≠ 0)).mp h
        linear_combination h1
    · rintro (rfl | rfl)
      · left; ring
      · right; ring
  have hPosAway : ∀ u : ℂ, u ≠ Complex.I / 2 → u ≠ -(Complex.I / 2) →
      0 < minkowskiModularPot y etaNormSq u := by
    intro u h1 h2
    have hNn := hNonneg u
    have hNe : minkowskiModularPot y etaNormSq u ≠ 0 := by
      intro h0
      rcases (hZeroIff u).mp h0 with rfl | rfl
      · exact h1 rfl
      · exact h2 rfl
    exact lt_of_le_of_ne hNn hNe.symm
  have hAtI : Complex.normSq (1 + 4 * (1 : ℂ) ^ 2) = 25 ∧
      minkowskiModularPot y etaNormSq 1 = 25 / (y ^ 3 * etaNormSq ^ 6) ∧
      0 < minkowskiModularPot y etaNormSq 1 := by
    have hN : Complex.normSq (1 + 4 * (1 : ℂ) ^ 2) = 25 := by
      have h5 : (1 : ℂ) + 4 * (1 : ℂ) ^ 2 = ((5 : ℝ) : ℂ) := by norm_num
      rw [h5, Complex.normSq_ofReal]
      norm_num
    refine ⟨hN, ?_, ?_⟩
    · unfold minkowskiModularPot; rw [hN]
    · unfold minkowskiModularPot; rw [hN]; positivity
  have hAtOmega : Complex.normSq (1 + 4 * (0 : ℂ) ^ 2) = 1 ∧
      minkowskiModularPot y etaNormSq 0 = 1 / (y ^ 3 * etaNormSq ^ 6) ∧
      0 < minkowskiModularPot y etaNormSq 0 := by
    have hN : Complex.normSq (1 + 4 * (0 : ℂ) ^ 2) = 1 := by
      have h1 : (1 : ℂ) + 4 * (0 : ℂ) ^ 2 = ((1 : ℝ) : ℂ) := by norm_num
      rw [h1, Complex.normSq_ofReal]
      norm_num
    refine ⟨hN, ?_, ?_⟩
    · unfold minkowskiModularPot; rw [hN]
    · unfold minkowskiModularPot; rw [hN]; positivity
  have hCP : ∀ u : ℂ, minkowskiModularPot y etaNormSq (star u) = minkowskiModularPot y etaNormSq u := by
    intro u
    unfold minkowskiModularPot
    have hConj : 1 + 4 * (star u) ^ 2 = star (1 + 4 * u ^ 2) := by
      simp [star_pow]
    rw [hConj, Complex.star_def, Complex.normSq_conj]
  have hWeightInv : ∀ r : ℝ, 0 < r → ∀ u : ℂ,
      minkowskiModularPot (y / r ^ 2) (r * etaNormSq) u = minkowskiModularPot y etaNormSq u := by
    intro r hr u
    unfold minkowskiModularPot
    have hrNe : r ≠ 0 := ne_of_gt hr
    have hDenEq : (y / r ^ 2) ^ 3 * (r * etaNormSq) ^ 6 = y ^ 3 * etaNormSq ^ 6 := by
      field_simp [hrNe]
    rw [hDenEq]
  exact ⟨hNonneg, hZeroIff, hZeroJ, hPosAway, hAtI, hAtOmega, hCP, hWeightInv⟩

private lemma rho3S_and_block3T_unitary :
    rho3Sᴴ * rho3S = 1 ∧
    rho3S * rho3Sᴴ = 1 ∧
    block3Sᴴ * block3S = 1 ∧
    block3S * block3Sᴴ = 1 ∧
    (∀ (kQD kQ3 : ℤ) (u : ℂ), Complex.normSq u = 1 →
      (diagAutomorphy3 kQD kQ3 u * block3S)ᴴ * (diagAutomorphy3 kQD kQ3 u * block3S) = 1 ∧
      (diagAutomorphy3 kQD kQ3 u * block3S) * (diagAutomorphy3 kQD kQ3 u * block3S)ᴴ = 1) ∧
    (∀ kQD kQ3 : ℤ, diagAutomorphy3 kQD kQ3 1 * block3S = block3S) ∧
    rho3Tᴴ * rho3T = 1 ∧
    rho3T * rho3Tᴴ = 1 ∧
    rho3TInvᴴ * rho3TInv = 1 ∧
    rho3TInv * rho3TInvᴴ = 1 ∧
    (∀ rep : Fin 3,
      (block3T rep)ᴴ * block3T rep = 1 ∧
      block3T rep * (block3T rep)ᴴ = 1) := by
  have hQ := thm_qmgw_double_cover_2t_sl23_and_boundary_cp_vanishing_wall
  have hRho3SDag : rho3Sᴴ = rho3S := by
    ext i j
    fin_cases i <;> fin_cases j <;> simp [rho3S, Matrix.conjTranspose_apply]
  have hRho3SSq : rho3S * rho3S = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [rho3S, Matrix.mul_apply, Fin.sum_univ_three] <;> norm_num
  have hRho3SL : rho3Sᴴ * rho3S = 1 := by rw [hRho3SDag]; exact hRho3SSq
  have hRho3SR : rho3S * rho3Sᴴ = 1 := by rw [hRho3SDag]; exact hRho3SSq
  rcases hQ.2.2 with
    ⟨_, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, _, hDiagUnit, _, hBlock3SL, hBlock3SR, _, _⟩
  have hDiagBlock3SUnit : ∀ (kQD kQ3 : ℤ) (u : ℂ), Complex.normSq u = 1 →
      (diagAutomorphy3 kQD kQ3 u * block3S)ᴴ * (diagAutomorphy3 kQD kQ3 u * block3S) = 1 ∧
      (diagAutomorphy3 kQD kQ3 u * block3S) * (diagAutomorphy3 kQD kQ3 u * block3S)ᴴ = 1 := by
    intro kQD kQ3 u hu
    have ⟨hDL, hDR⟩ := hDiagUnit kQD kQ3 u hu
    constructor
    · calc
        (diagAutomorphy3 kQD kQ3 u * block3S)ᴴ * (diagAutomorphy3 kQD kQ3 u * block3S)
            = block3Sᴴ * ((diagAutomorphy3 kQD kQ3 u)ᴴ * diagAutomorphy3 kQD kQ3 u) * block3S := by
                rw [Matrix.conjTranspose_mul]; simp only [Matrix.mul_assoc]
        _ = block3Sᴴ * 1 * block3S := by rw [hDL]
        _ = 1 := by rw [Matrix.mul_one, hBlock3SL]
    · calc
        (diagAutomorphy3 kQD kQ3 u * block3S) * (diagAutomorphy3 kQD kQ3 u * block3S)ᴴ
            = diagAutomorphy3 kQD kQ3 u * (block3S * block3Sᴴ) * (diagAutomorphy3 kQD kQ3 u)ᴴ := by
                rw [Matrix.conjTranspose_mul]; simp only [Matrix.mul_assoc]
        _ = diagAutomorphy3 kQD kQ3 u * 1 * (diagAutomorphy3 kQD kQ3 u)ᴴ := by rw [hBlock3SR]
        _ = 1 := by rw [Matrix.mul_one, hDR]
  have hDiagOneBlock3S : ∀ kQD kQ3 : ℤ, diagAutomorphy3 kQD kQ3 1 * block3S = block3S := by
    intro kQD kQ3
    have hId : diagAutomorphy3 kQD kQ3 1 = 1 := by
      unfold diagAutomorphy3
      ext i j
      fin_cases i <;> fin_cases j <;> simp
    rw [hId, Matrix.one_mul]
  have hRho3TInvL : rho3TInvᴴ * rho3TInv = 1 := hQ.2.1.2.2.2.2.1
  have hRho3TInvR : rho3TInv * rho3TInvᴴ = 1 := hQ.2.1.2.2.2.2.2.1
  have hRho3TInvDag : rho3TInvᴴ = rho3T := by
    unfold rho3TInv
    exact Matrix.conjTranspose_conjTranspose rho3T
  have hRho3TL : rho3Tᴴ * rho3T = 1 := by
    change rho3TInv * rho3T = 1
    exact hQ.2.1.2.2.1
  have hRho3TR : rho3T * rho3Tᴴ = 1 := by
    change rho3T * rho3TInv = 1
    exact hQ.2.1.2.2.2.1
  have hBlock3TUnit : ∀ rep : Fin 3,
      (block3T rep)ᴴ * block3T rep = 1 ∧ block3T rep * (block3T rep)ᴴ = 1 := by
    intro rep
    have h2L : (rho2T rep)ᴴ * rho2T rep = 1 := (hQ.1.2.2.2.2.2.2.1 rep).2.2.1
    have h2R : rho2T rep * (rho2T rep)ᴴ = 1 := (hQ.1.2.2.2.2.2.2.1 rep).2.2.2.1
    constructor
    · ext i j
      fin_cases i <;> fin_cases j <;> simp [block3T, Matrix.mul_apply, Fin.sum_univ_three]
      · simpa [Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun h2L 0) 0
      · simpa [Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun h2L 0) 1
      · simpa [Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun h2L 1) 0
      · simpa [Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun h2L 1) 1
    · ext i j
      fin_cases i <;> fin_cases j <;> simp [block3T, Matrix.mul_apply, Fin.sum_univ_three]
      · simpa [Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun h2R 0) 0
      · simpa [Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun h2R 0) 1
      · simpa [Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun h2R 1) 0
      · simpa [Matrix.mul_apply, Fin.sum_univ_two] using congrFun (congrFun h2R 1) 1
  exact ⟨hRho3SL, hRho3SR, hBlock3SL, hBlock3SR, hDiagBlock3SUnit, hDiagOneBlock3S,
    hRho3TL, hRho3TR, hRho3TInvL, hRho3TInvR, hBlock3TUnit⟩

private lemma three_boundary_cp_loci_and_jarlskog_wall :
    ((∀ τ : ℂ, mobiusT (mobiusTInv τ) = τ ∧ mobiusTInv (mobiusT τ) = τ) ∧
     (∀ τ : ℂ, Complex.normSq τ = 1 → mobiusS (cpReflect0 τ) = τ) ∧
     (∀ τ : ℂ, τ ≠ 0 → (mobiusS (cpReflect0 τ) = τ ↔ Complex.normSq τ = 1)) ∧
     (∀ τ : ℂ, cpReflect0 τ = τ ↔ τ.re = 0) ∧
     (∀ τ : ℂ, mobiusT (cpReflect0 τ) = τ ↔ 2 * τ.re = 1) ∧
     (∀ τ : ℂ, mobiusTInv (cpReflect0 τ) = τ ↔ 2 * τ.re = -1)) ∧
    -- Unit-circle |τ| = 1 Jarlskog vanishing for BOTH 2T (general non-scalar diagAutomorphy3 * block3S
    -- and bare block3S at u = 1) and A_4 (rho3S), plus vertical boundaries Re = ±1/2 and Re = 0
    ((∀ (kQD kQ3 : ℤ) (u : ℂ), Complex.normSq u = 1 →
        ∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
          Huᴴ = Hu → Hdᴴ = Hd →
          let U := diagAutomorphy3 kQD kQ3 u * block3S
          U * Hu.map star * Uᴴ = Hu →
          U * Hd.map star * Uᴴ = Hd →
          jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0) ∧
     (∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
        Huᴴ = Hu → Hdᴴ = Hd →
        block3S * Hu.map star * block3Sᴴ = Hu →
        block3S * Hd.map star * block3Sᴴ = Hd →
        jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0) ∧
     (∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
        Huᴴ = Hu → Hdᴴ = Hd →
        rho3S * Hu.map star * rho3Sᴴ = Hu →
        rho3S * Hd.map star * rho3Sᴴ = Hd →
        jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0) ∧
     (∀ rep : Fin 3, ∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
        Huᴴ = Hu → Hdᴴ = Hd →
        block3T rep * Hu.map star * (block3T rep)ᴴ = Hu →
        block3T rep * Hd.map star * (block3T rep)ᴴ = Hd →
        jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0) ∧
     (∀ rep : Fin 3, ∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
        Huᴴ = Hu → Hdᴴ = Hd →
        (block3T rep)ᴴ * Hu.map star * block3T rep = Hu →
        (block3T rep)ᴴ * Hd.map star * block3T rep = Hd →
        jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0) ∧
     (∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
        Huᴴ = Hu → Hdᴴ = Hd →
        rho3T * Hu.map star * rho3Tᴴ = Hu →
        rho3T * Hd.map star * rho3Tᴴ = Hd →
        jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0) ∧
     (∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
        Huᴴ = Hu → Hdᴴ = Hd →
        rho3TInv * Hu.map star * rho3TInvᴴ = Hu →
        rho3TInv * Hd.map star * rho3TInvᴴ = Hd →
        jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0) ∧
     (∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
        Huᴴ = Hu → Hdᴴ = Hd →
        Hu.map star = Hu → Hd.map star = Hd →
        jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0)) ∧
    -- Contrapositive: any CP-violating Hermitian pair respecting the three boundary CP symmetries
    -- forces a closed-fundamental-domain modulus strictly into the open interior with Re(τ) ≠ 0
    (∀ (τ : ℂ) (Hu Hd U_Tp U_Tm U_S : Matrix (Fin 3) (Fin 3) ℂ),
      InClosedFundDom τ →
      Huᴴ = Hu → Hdᴴ = Hd →
      U_Tpᴴ * U_Tp = 1 → U_Tp * U_Tpᴴ = 1 →
      U_Tmᴴ * U_Tm = 1 → U_Tm * U_Tmᴴ = 1 →
      U_Sᴴ * U_S = 1 → U_S * U_Sᴴ = 1 →
      (cpReflect0 τ = τ → Hu.map star = Hu ∧ Hd.map star = Hd) →
      (mobiusT (cpReflect0 τ) = τ →
        U_Tp * Hu.map star * U_Tpᴴ = Hu ∧ U_Tp * Hd.map star * U_Tpᴴ = Hd) →
      (mobiusTInv (cpReflect0 τ) = τ →
        U_Tm * Hu.map star * U_Tmᴴ = Hu ∧ U_Tm * Hd.map star * U_Tmᴴ = Hd) →
      (mobiusS (cpReflect0 τ) = τ →
        U_S * Hu.map star * U_Sᴴ = Hu ∧ U_S * Hd.map star * U_Sᴴ = Hd) →
      jarlskogRawTrace Hu Hd ≠ 0 →
      InOpenFundDom τ ∧ τ.re ≠ 0) := by
  have hTInv : ∀ τ : ℂ, mobiusT (mobiusTInv τ) = τ ∧ mobiusTInv (mobiusT τ) = τ := fun τ => by
    unfold mobiusT mobiusTInv; constructor <;> ring
  have hMulStar : ∀ τ : ℂ, τ * star τ = (Complex.normSq τ : ℂ) := fun τ => by
    rw [Complex.star_def, Complex.mul_conj]
  have hSUnitIff : ∀ τ : ℂ, τ ≠ 0 → (mobiusS (cpReflect0 τ) = τ ↔ Complex.normSq τ = 1) := by
    intro τ hNe
    have hStarNe : star τ ≠ 0 := by
      intro h0
      apply hNe
      have := congrArg star h0
      simpa using this
    have hEq : mobiusS (cpReflect0 τ) = 1 / star τ := by
      unfold mobiusS cpReflect0
      rw [neg_div_neg_eq]
    rw [hEq, div_eq_iff hStarNe]
    have hSwap : (1 : ℂ) = τ * star τ ↔ (Complex.normSq τ : ℂ) = 1 := by
      rw [hMulStar τ, eq_comm]
    rw [hSwap]
    constructor
    · intro h; exact Complex.ofReal_injective (by simpa using h)
    · intro h; rw [h]; simp
  have hSUnit : ∀ τ : ℂ, Complex.normSq τ = 1 → mobiusS (cpReflect0 τ) = τ := by
    intro τ hN
    have hNe : τ ≠ 0 := fun h0 => by rw [h0, map_zero] at hN; norm_num at hN
    exact (hSUnitIff τ hNe).mpr hN
  have hCP0 : ∀ τ : ℂ, cpReflect0 τ = τ ↔ τ.re = 0 := by
    intro τ
    constructor
    · intro h; have hr := congrArg Complex.re h; simp [cpReflect0] at hr; linarith
    · intro h; apply Complex.ext <;> simp [cpReflect0, h]
  have hCPT : ∀ τ : ℂ, mobiusT (cpReflect0 τ) = τ ↔ 2 * τ.re = 1 := by
    intro τ
    constructor
    · intro h; have hr := congrArg Complex.re h; simp [mobiusT, cpReflect0] at hr; linarith
    · intro h
      apply Complex.ext
      · simp [mobiusT, cpReflect0]; linarith
      · simp [mobiusT, cpReflect0]
  have hCPTInv : ∀ τ : ℂ, mobiusTInv (cpReflect0 τ) = τ ↔ 2 * τ.re = -1 := by
    intro τ
    constructor
    · intro h; have hr := congrArg Complex.re h; simp [mobiusTInv, cpReflect0] at hr; linarith
    · intro h
      apply Complex.ext
      · simp [mobiusTInv, cpReflect0]; linarith
      · simp [mobiusTInv, cpReflect0]
  have hUniv := thm_qmgw_double_cover_2t_sl23_and_boundary_cp_vanishing_wall.2.1.1
  rcases rho3S_and_block3T_unitary with
    ⟨hRho3SL, hRho3SR, hBlock3SL, hBlock3SR, hDiagBlock3SUnit, _, hRho3TL, hRho3TR,
      hRho3TInvL, hRho3TInvR, hBlock3TUnit⟩
  have hCall : ∀ (U Hu Hd : Matrix (Fin 3) (Fin 3) ℂ),
      Huᴴ = Hu → Hdᴴ = Hd →
      Uᴴ * U = 1 → U * Uᴴ = 1 →
      U * Hu.map star * Uᴴ = Hu →
      U * Hd.map star * Uᴴ = Hd →
      jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0 := by
    intro U Hu Hd hHu hHd hUL hUR hCPu hCPd
    have hRes := hUniv (Fin 3) Hu Hd U hHu hHd hUL hUR hCPu hCPd
    exact ⟨hRes.2.2.2.2.2.1, hRes.2.2.2.2.2.2⟩
  have hJDiagBlock3S : ∀ (kQD kQ3 : ℤ) (u : ℂ), Complex.normSq u = 1 →
      ∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
        Huᴴ = Hu → Hdᴴ = Hd →
        let U := diagAutomorphy3 kQD kQ3 u * block3S
        U * Hu.map star * Uᴴ = Hu →
        U * Hd.map star * Uᴴ = Hd →
        jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0 := by
    intro kQD kQ3 u hu Hu Hd hHu hHd U hCPu hCPd
    have ⟨hUL, hUR⟩ := hDiagBlock3SUnit kQD kQ3 u hu
    exact hCall U Hu Hd hHu hHd hUL hUR hCPu hCPd
  have hJBlock3S : ∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
      Huᴴ = Hu → Hdᴴ = Hd →
      block3S * Hu.map star * block3Sᴴ = Hu →
      block3S * Hd.map star * block3Sᴴ = Hd →
      jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0 :=
    fun Hu Hd hHu hHd => hCall block3S Hu Hd hHu hHd hBlock3SL hBlock3SR
  have hJRho3S : ∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
      Huᴴ = Hu → Hdᴴ = Hd →
      rho3S * Hu.map star * rho3Sᴴ = Hu →
      rho3S * Hd.map star * rho3Sᴴ = Hd →
      jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0 :=
    fun Hu Hd hHu hHd => hCall rho3S Hu Hd hHu hHd hRho3SL hRho3SR
  have hJBlock3T : ∀ rep : Fin 3, ∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
      Huᴴ = Hu → Hdᴴ = Hd →
      block3T rep * Hu.map star * (block3T rep)ᴴ = Hu →
      block3T rep * Hd.map star * (block3T rep)ᴴ = Hd →
      jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0 :=
    fun rep Hu Hd hHu hHd =>
      hCall (block3T rep) Hu Hd hHu hHd (hBlock3TUnit rep).1 (hBlock3TUnit rep).2
  have hJBlock3TDag : ∀ rep : Fin 3, ∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
      Huᴴ = Hu → Hdᴴ = Hd →
      (block3T rep)ᴴ * Hu.map star * block3T rep = Hu →
      (block3T rep)ᴴ * Hd.map star * block3T rep = Hd →
      jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0 := by
    intro rep Hu Hd hHu hHd hCPu hCPd
    have hDL : ((block3T rep)ᴴ)ᴴ * (block3T rep)ᴴ = 1 := by
      rw [Matrix.conjTranspose_conjTranspose]; exact (hBlock3TUnit rep).2
    have hDR : (block3T rep)ᴴ * ((block3T rep)ᴴ)ᴴ = 1 := by
      rw [Matrix.conjTranspose_conjTranspose]; exact (hBlock3TUnit rep).1
    have hU' : (block3T rep)ᴴ * Hu.map star * ((block3T rep)ᴴ)ᴴ = Hu := by
      rwa [Matrix.conjTranspose_conjTranspose]
    have hD' : (block3T rep)ᴴ * Hd.map star * ((block3T rep)ᴴ)ᴴ = Hd := by
      rwa [Matrix.conjTranspose_conjTranspose]
    exact hCall (block3T rep)ᴴ Hu Hd hHu hHd hDL hDR hU' hD'
  have hJRho3T : ∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
      Huᴴ = Hu → Hdᴴ = Hd →
      rho3T * Hu.map star * rho3Tᴴ = Hu →
      rho3T * Hd.map star * rho3Tᴴ = Hd →
      jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0 :=
    fun Hu Hd hHu hHd => hCall rho3T Hu Hd hHu hHd hRho3TL hRho3TR
  have hJRho3TInv : ∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
      Huᴴ = Hu → Hdᴴ = Hd →
      rho3TInv * Hu.map star * rho3TInvᴴ = Hu →
      rho3TInv * Hd.map star * rho3TInvᴴ = Hd →
      jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0 :=
    fun Hu Hd hHu hHd => hCall rho3TInv Hu Hd hHu hHd hRho3TInvL hRho3TInvR
  have hJReal : ∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
      Huᴴ = Hu → Hdᴴ = Hd →
      Hu.map star = Hu → Hd.map star = Hd →
      jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0 :=
    fun Hu Hd hHu hHd hRu hRd =>
      hCall 1 Hu Hd hHu hHd (by simp) (by simp) (by simpa using hRu) (by simpa using hRd)
  have hForce : ∀ (τ : ℂ) (Hu Hd U_Tp U_Tm U_S : Matrix (Fin 3) (Fin 3) ℂ),
      InClosedFundDom τ →
      Huᴴ = Hu → Hdᴴ = Hd →
      U_Tpᴴ * U_Tp = 1 → U_Tp * U_Tpᴴ = 1 →
      U_Tmᴴ * U_Tm = 1 → U_Tm * U_Tmᴴ = 1 →
      U_Sᴴ * U_S = 1 → U_S * U_Sᴴ = 1 →
      (cpReflect0 τ = τ → Hu.map star = Hu ∧ Hd.map star = Hd) →
      (mobiusT (cpReflect0 τ) = τ →
        U_Tp * Hu.map star * U_Tpᴴ = Hu ∧ U_Tp * Hd.map star * U_Tpᴴ = Hd) →
      (mobiusTInv (cpReflect0 τ) = τ →
        U_Tm * Hu.map star * U_Tmᴴ = Hu ∧ U_Tm * Hd.map star * U_Tmᴴ = Hd) →
      (mobiusS (cpReflect0 τ) = τ →
        U_S * Hu.map star * U_Sᴴ = Hu ∧ U_S * Hd.map star * U_Sᴴ = Hd) →
      jarlskogRawTrace Hu Hd ≠ 0 →
      InOpenFundDom τ ∧ τ.re ≠ 0 := by
    intro τ Hu Hd U_Tp U_Tm U_S hCl hHu hHd hTpL hTpR hTmL hTmR hSL hSR
      hB0 hBTp hBTm hBS hJNe
    have hReNe0 : τ.re ≠ 0 := by
      intro h0
      have ⟨hRu, hRd⟩ := hB0 ((hCP0 τ).mpr h0)
      exact hJNe (hJReal Hu Hd hHu hHd hRu hRd).1
    have hReLtHalf : τ.re < (1 : ℝ) / 2 := by
      rcases lt_or_eq_of_le hCl.2.2.1 with hLt | hEq
      · exact hLt
      · exfalso
        have ⟨hCu, hCd⟩ := hBTp ((hCPT τ).mpr (by linarith))
        exact hJNe (hCall U_Tp Hu Hd hHu hHd hTpL hTpR hCu hCd).1
    have hReGtNegHalf : -((1 : ℝ) / 2) < τ.re := by
      rcases lt_or_eq_of_le hCl.2.1 with hLt | hEq
      · exact hLt
      · exfalso
        have ⟨hCu, hCd⟩ := hBTm ((hCPTInv τ).mpr (by linarith))
        exact hJNe (hCall U_Tm Hu Hd hHu hHd hTmL hTmR hCu hCd).1
    have hNormGt1 : 1 < Complex.normSq τ := by
      rcases lt_or_eq_of_le hCl.2.2.2 with hLt | hEq
      · exact hLt
      · exfalso
        have ⟨hCu, hCd⟩ := hBS (hSUnit τ hEq.symm)
        exact hJNe (hCall U_S Hu Hd hHu hHd hSL hSR hCu hCd).1
    exact ⟨⟨hCl.1, hReGtNegHalf, hReLtHalf, hNormGt1⟩, hReNe0⟩
  exact ⟨⟨hTInv, hSUnit, hSUnitIff, hCP0, hCPT, hCPTInv⟩,
    ⟨hJDiagBlock3S, hJBlock3S, hJRho3S, hJBlock3T, hJBlock3TDag, hJRho3T, hJRho3TInv, hJReal⟩,
    hForce⟩

/--
Scope: Formalizes the exact global Minkowski `SL(2, ℤ)` modular potential minimum at `j(τ) = ±864i`
(`u = ±i/2`) and the complete three-boundary generalized-CP Jarlskog vanishing wall:
1. Exact algebraic properties of `minkowskiModularPot y etaNormSq u = |1 + 4 u²|² / (y³ |η|¹²)`
   (`W = S (1 + 4 u²) / η⁶` at `S = 0` with `y = 2 Im τ > 0`, `etaNormSq = |η(τ)|² > 0`):
   global non-negativity, exact global-zero biconditional `u = ±i/2` (equivalently `j = 1728 u = ±864i`),
   strict positivity everywhere else, strict elevation at `u = 1` (`|1 + 4 · 1²|² = 25 > 0`, classical
   `τ = i`) and `u = 0` (`|1 + 4 · 0²|² = 1 > 0`, classical `τ = ω`), exact CP-conjugate invariance
   `V(star u) = V(u)` with distinct pair `i/2 ≠ -i/2`, and exact `S`-weight cancellation
   `V(y / r², r |η|², u) = V(y, |η|², u)`;
2. Complete three-boundary generalized-CP fixed-locus characterizations (`Re(τ) = 0`, `Re(τ) = +1/2`,
   `Re(τ) = -1/2`, and the unit circle `|τ|² = 1` where `mobiusS (cpReflect0 τ) = τ`), unitarity of
   `rho3S`, `block3S`, the full `2T` automorphy-dressed unit-circle generator
   `diagAutomorphy3 kQD kQ3 u * block3S` for all `kQD, kQ3 : ℤ` and `Complex.normSq u = 1` (covering
   odd `kQD - kQ3` such as `(-1, 0)` where the automorphy phase is non-scalar, and specializing to
   bare `block3S` at `u = 1`), `rho3T`, `rho3TInv`, and `block3T rep` (`rep ∈ {0, 1, 2}`),
   instantiation of the universal generalized-CP Jarlskog vanishing theorem on ALL THREE boundaries
   for BOTH `2T` (`2 ⊕ 1`) and `A₄` (`3`), and the contrapositive theorem forcing any real-coupling
   CP-violating closed fundamental-domain modulus strictly into `InOpenFundDom τ ∧ τ.re ≠ 0`.

Does not prove:
- That specific `q`-series modular forms with real superpotential couplings satisfy the boundary
  CP-invariance relations `U * H.map star * Uᴴ = H` on `Re = 0, ±1/2, |τ| = 1`, or the classical
  identities `j(i) = 1728` and `j(ω) = 0` (both are taken as hypotheses/inputs);
- Analytic `q`-series evaluation of Dedekind `η(τ)` and Klein `j(τ)` locating `τ_M ≈ -0.342195 + 1.126048i`
  where `j(τ_M) = +864i`, or numerical 2D SUGRA minimization of `H = (j - 1728)^{1/2} j^{1/3} (1 + 6 u²)`;
- Numerical 14-observable joint single-`16_L` fits (`1.52%–4.39%` RMS, `χ²/DoF`), Barbieri-Giudice
  fine-tuning `Δ_BG` on `m_u / m_c`, or resolution of the 17-observable shared `10_H ⊕ 126_H` real-`r`
  Yukawa wall.
-/
theorem thm_smgn_global_minkowski_j864i_vacuum_and_unit_circle_cp_wall :
    -- (1) Exact global Minkowski SL(2, Z) modular potential minimum at j = +-864i (u = +-i/2)
    ((∀ y etaNormSq : ℝ, 0 < y → 0 < etaNormSq →
        (∀ u : ℂ, 0 ≤ minkowskiModularPot y etaNormSq u) ∧
        (∀ u : ℂ, minkowskiModularPot y etaNormSq u = 0 ↔
          u = Complex.I / 2 ∨ u = -(Complex.I / 2)) ∧
        (∀ j : ℂ, minkowskiModularPot y etaNormSq (j / 1728) = 0 ↔
          j = 864 * Complex.I ∨ j = -(864 * Complex.I)) ∧
        (∀ u : ℂ, u ≠ Complex.I / 2 → u ≠ -(Complex.I / 2) →
          0 < minkowskiModularPot y etaNormSq u) ∧
        (Complex.normSq (1 + 4 * (1 : ℂ) ^ 2) = 25 ∧
         minkowskiModularPot y etaNormSq 1 = 25 / (y ^ 3 * etaNormSq ^ 6) ∧
         0 < minkowskiModularPot y etaNormSq 1) ∧
        (Complex.normSq (1 + 4 * (0 : ℂ) ^ 2) = 1 ∧
         minkowskiModularPot y etaNormSq 0 = 1 / (y ^ 3 * etaNormSq ^ 6) ∧
         0 < minkowskiModularPot y etaNormSq 0) ∧
        (∀ u : ℂ, minkowskiModularPot y etaNormSq (star u) = minkowskiModularPot y etaNormSq u) ∧
        (∀ r : ℝ, 0 < r → ∀ u : ℂ,
          minkowskiModularPot (y / r ^ 2) (r * etaNormSq) u = minkowskiModularPot y etaNormSq u)) ∧
      (star (Complex.I / 2) = -(Complex.I / 2) ∧
       (Complex.I / 2 : ℂ) ≠ -(Complex.I / 2))) ∧
    -- (2) Complete three-boundary generalized-CP fixed loci, unitarity, Jarlskog vanishing, and interior forcing
    ((rho3Sᴴ * rho3S = 1 ∧
      rho3S * rho3Sᴴ = 1 ∧
      block3Sᴴ * block3S = 1 ∧
      block3S * block3Sᴴ = 1 ∧
      (∀ (kQD kQ3 : ℤ) (u : ℂ), Complex.normSq u = 1 →
        (diagAutomorphy3 kQD kQ3 u * block3S)ᴴ * (diagAutomorphy3 kQD kQ3 u * block3S) = 1 ∧
        (diagAutomorphy3 kQD kQ3 u * block3S) * (diagAutomorphy3 kQD kQ3 u * block3S)ᴴ = 1) ∧
      (∀ kQD kQ3 : ℤ, diagAutomorphy3 kQD kQ3 1 * block3S = block3S) ∧
      rho3Tᴴ * rho3T = 1 ∧
      rho3T * rho3Tᴴ = 1 ∧
      rho3TInvᴴ * rho3TInv = 1 ∧
      rho3TInv * rho3TInvᴴ = 1 ∧
      (∀ rep : Fin 3,
        (block3T rep)ᴴ * block3T rep = 1 ∧
        block3T rep * (block3T rep)ᴴ = 1)) ∧
     ((∀ τ : ℂ, mobiusT (mobiusTInv τ) = τ ∧ mobiusTInv (mobiusT τ) = τ) ∧
      (∀ τ : ℂ, Complex.normSq τ = 1 → mobiusS (cpReflect0 τ) = τ) ∧
      (∀ τ : ℂ, τ ≠ 0 → (mobiusS (cpReflect0 τ) = τ ↔ Complex.normSq τ = 1)) ∧
      (∀ τ : ℂ, cpReflect0 τ = τ ↔ τ.re = 0) ∧
      (∀ τ : ℂ, mobiusT (cpReflect0 τ) = τ ↔ 2 * τ.re = 1) ∧
      (∀ τ : ℂ, mobiusTInv (cpReflect0 τ) = τ ↔ 2 * τ.re = -1)) ∧
     ((∀ (kQD kQ3 : ℤ) (u : ℂ), Complex.normSq u = 1 →
         ∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
           Huᴴ = Hu → Hdᴴ = Hd →
           let U := diagAutomorphy3 kQD kQ3 u * block3S
           U * Hu.map star * Uᴴ = Hu →
           U * Hd.map star * Uᴴ = Hd →
           jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0) ∧
      (∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
         Huᴴ = Hu → Hdᴴ = Hd →
         block3S * Hu.map star * block3Sᴴ = Hu →
         block3S * Hd.map star * block3Sᴴ = Hd →
         jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0) ∧
      (∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
         Huᴴ = Hu → Hdᴴ = Hd →
         rho3S * Hu.map star * rho3Sᴴ = Hu →
         rho3S * Hd.map star * rho3Sᴴ = Hd →
         jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0) ∧
      (∀ rep : Fin 3, ∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
         Huᴴ = Hu → Hdᴴ = Hd →
         block3T rep * Hu.map star * (block3T rep)ᴴ = Hu →
         block3T rep * Hd.map star * (block3T rep)ᴴ = Hd →
         jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0) ∧
      (∀ rep : Fin 3, ∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
         Huᴴ = Hu → Hdᴴ = Hd →
         (block3T rep)ᴴ * Hu.map star * block3T rep = Hu →
         (block3T rep)ᴴ * Hd.map star * block3T rep = Hd →
         jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0) ∧
      (∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
         Huᴴ = Hu → Hdᴴ = Hd →
         rho3T * Hu.map star * rho3Tᴴ = Hu →
         rho3T * Hd.map star * rho3Tᴴ = Hd →
         jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0) ∧
      (∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
         Huᴴ = Hu → Hdᴴ = Hd →
         rho3TInv * Hu.map star * rho3TInvᴴ = Hu →
         rho3TInv * Hd.map star * rho3TInvᴴ = Hd →
         jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0) ∧
      (∀ Hu Hd : Matrix (Fin 3) (Fin 3) ℂ,
         Huᴴ = Hu → Hdᴴ = Hd →
         Hu.map star = Hu → Hd.map star = Hd →
         jarlskogRawTrace Hu Hd = 0 ∧ (jarlskogRawTrace Hu Hd).im = 0)) ∧
     (∀ (τ : ℂ) (Hu Hd U_Tp U_Tm U_S : Matrix (Fin 3) (Fin 3) ℂ),
       InClosedFundDom τ →
       Huᴴ = Hu → Hdᴴ = Hd →
       U_Tpᴴ * U_Tp = 1 → U_Tp * U_Tpᴴ = 1 →
       U_Tmᴴ * U_Tm = 1 → U_Tm * U_Tmᴴ = 1 →
       U_Sᴴ * U_S = 1 → U_S * U_Sᴴ = 1 →
       (cpReflect0 τ = τ → Hu.map star = Hu ∧ Hd.map star = Hd) →
       (mobiusT (cpReflect0 τ) = τ →
         U_Tp * Hu.map star * U_Tpᴴ = Hu ∧ U_Tp * Hd.map star * U_Tpᴴ = Hd) →
       (mobiusTInv (cpReflect0 τ) = τ →
         U_Tm * Hu.map star * U_Tmᴴ = Hu ∧ U_Tm * Hd.map star * U_Tmᴴ = Hd) →
       (mobiusS (cpReflect0 τ) = τ →
         U_S * Hu.map star * U_Sᴴ = Hu ∧ U_S * Hd.map star * U_Sᴴ = Hd) →
       jarlskogRawTrace Hu Hd ≠ 0 →
       InOpenFundDom τ ∧ τ.re ≠ 0)) :=
  ⟨minkowski_modular_pot_properties,
    ⟨rho3S_and_block3T_unitary,
      three_boundary_cp_loci_and_jarlskog_wall.1,
      three_boundary_cp_loci_and_jarlskog_wall.2.1,
      three_boundary_cp_loci_and_jarlskog_wall.2.2⟩⟩

/-! ## Section 2: Sequestering Shift Immunity, Future-Decay Survival, and BPST WGC Clockwork Bounds -/

/-- Minimal single-`σ` global Kaloper-Padilla sequestering residual
    `ρ_{Λ,eff} = (ρ_vac + C) - (ρ_vac + C + ⟨ρ_m⟩ / 4)`. -/
def singleSigmaSequesteredRho (rhoVac C avgMatter : ℝ) : ℝ :=
  (rhoVac + C) - (rhoVac + C + avgMatter / 4)

/-- Local two-4-form Kaloper-Padilla sequestering residual
    `ρ_{Λ,eff} = (ρ_vac + C) - (ρ_vac + C - ΔΛ_flux + ⟨ρ_m⟩ / 4)`. -/
def twoFourFormSequesteredRho (rhoVac C deltaFlux avgMatter : ℝ) : ℝ :=
  (rhoVac + C) - (rhoVac + C - deltaFlux + avgMatter / 4)

/-- Piecewise early-plus-`t⁻²`-tail cumulative integral upper bound
    `B_early + C_tail * (1 / T_roll - 1 / T)` for `T ≥ T_roll > 0`. -/
def piecewiseTailIntegralBound (bEarly cTail tRoll T : ℝ) : ℝ :=
  bEarly + cTail * (1 / tRoll - 1 / T)

/-- Time-averaged sequestering offset upper envelope `piecewiseTailIntegralBound / T`. -/
def piecewiseTailAvgBound (bEarly cTail tRoll T : ℝ) : ℝ :=
  piecewiseTailIntegralBound bEarly cTail tRoll T / T

/-- Sequestered today effective dark-energy density for dynamical potential value `V₀ > 0`,
    arbitrary constant vacuum/radiative shifts `rhoVac + C`, and spacetime-averaged trace offset `offset`. -/
def sequesteredQuintessenceToday (v0 rhoVac C offset : ℝ) : ℝ :=
  (v0 + rhoVac + C) - (rhoVac + C + offset)

/-- Axion Weak Gravity Conjecture decay-constant ratio `f_WGC / M_{Pl,red} = 1 / S_BPST(α⁻¹)`. -/
def wgcAxionDecayRatio (alphaInv : ℝ) : ℝ :=
  1 / bpstInstantonAction alphaInv

private lemma sequestering_shift_immunity_and_sign_dichotomy :
    (∀ rhoVac C avgMatter : ℝ,
      singleSigmaSequesteredRho rhoVac C avgMatter = -avgMatter / 4) ∧
    (∀ rhoVac₁ rhoVac₂ C₁ C₂ avgMatter : ℝ,
      singleSigmaSequesteredRho rhoVac₁ C₁ avgMatter =
        singleSigmaSequesteredRho rhoVac₂ C₂ avgMatter) ∧
    (∀ rhoVac C deltaFlux avgMatter : ℝ,
      twoFourFormSequesteredRho rhoVac C deltaFlux avgMatter = deltaFlux - avgMatter / 4) ∧
    (∀ rhoVac₁ rhoVac₂ C₁ C₂ deltaFlux avgMatter : ℝ,
      twoFourFormSequesteredRho rhoVac₁ C₁ deltaFlux avgMatter =
        twoFourFormSequesteredRho rhoVac₂ C₂ deltaFlux avgMatter) ∧
    (∀ rhoVac C avgMatter : ℝ, 0 < avgMatter →
      singleSigmaSequesteredRho rhoVac C avgMatter < 0) ∧
    (∀ rhoVac C deltaFlux avgMatter : ℝ,
      0 < twoFourFormSequesteredRho rhoVac C deltaFlux avgMatter ↔ avgMatter / 4 < deltaFlux) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro rhoVac C avgMatter; unfold singleSigmaSequesteredRho; ring
  · intro rhoVac₁ rhoVac₂ C₁ C₂ avgMatter; unfold singleSigmaSequesteredRho; ring
  · intro rhoVac C deltaFlux avgMatter; unfold twoFourFormSequesteredRho; ring
  · intro rhoVac₁ rhoVac₂ C₁ C₂ deltaFlux avgMatter; unfold twoFourFormSequesteredRho; ring
  · intro rhoVac C avgMatter hM
    unfold singleSigmaSequesteredRho
    linarith
  · intro rhoVac C deltaFlux avgMatter
    unfold twoFourFormSequesteredRho
    constructor <;> intro h <;> linarith

private lemma sequestered_quintessence_future_decay_survival :
    ∀ (bEarly cTail tRoll : ℝ), 0 ≤ bEarly → 0 ≤ cTail → 0 < tRoll →
      let bTot := bEarly + cTail / tRoll
      (0 ≤ bTot) ∧
      (∀ T : ℝ, tRoll ≤ T →
        0 ≤ piecewiseTailIntegralBound bEarly cTail tRoll T ∧
        piecewiseTailIntegralBound bEarly cTail tRoll T ≤ bTot ∧
        piecewiseTailAvgBound bEarly cTail tRoll T ≤ bTot / T) ∧
      (0 < bTot → StrictAntiOn (fun T : ℝ => bTot / T) (Set.Ioi 0)) ∧
      (0 < bTot → cTail / tRoll ≤ bEarly →
        StrictAntiOn (piecewiseTailAvgBound bEarly cTail tRoll) (Set.Ici tRoll)) ∧
      (0 < bTot →
        StrictAntiOn (piecewiseTailAvgBound bEarly cTail tRoll) (Set.Ici (2 * tRoll))) ∧
      (∀ iTot : ℝ → ℝ,
        (∀ T : ℝ, tRoll ≤ T → |iTot T| ≤ piecewiseTailIntegralBound bEarly cTail tRoll T) →
        (∀ T : ℝ, tRoll ≤ T →
          |iTot T / T| ≤ piecewiseTailAvgBound bEarly cTail tRoll T ∧
          |iTot T / T| ≤ bTot / T) ∧
        (∀ ε : ℝ, 0 < ε →
          ∃ T₀ : ℝ, tRoll ≤ T₀ ∧ 0 < T₀ ∧ ∀ T : ℝ, T₀ ≤ T → |iTot T / T| < ε) ∧
        (∀ v0 rhoVac C : ℝ, 0 < v0 →
          ∀ T : ℝ, tRoll ≤ T → 100 * bTot / v0 < T →
            sequesteredQuintessenceToday v0 rhoVac C (iTot T / T) = v0 - iTot T / T ∧
            (99 / 100 : ℝ) * v0 < sequesteredQuintessenceToday v0 rhoVac C (iTot T / T))) := by
  intro bEarly cTail tRoll hb hc htRoll bTot
  have hbTotNn : 0 ≤ bTot := by dsimp only [bTot]; positivity
  have hBound : ∀ T : ℝ, tRoll ≤ T →
      0 ≤ piecewiseTailIntegralBound bEarly cTail tRoll T ∧
      piecewiseTailIntegralBound bEarly cTail tRoll T ≤ bTot ∧
      piecewiseTailAvgBound bEarly cTail tRoll T ≤ bTot / T := by
    intro T hT
    have hTPos : 0 < T := lt_of_lt_of_le htRoll hT
    have hInvLe : 1 / T ≤ 1 / tRoll := one_div_le_one_div_of_le htRoll hT
    have hDiffNn : 0 ≤ 1 / tRoll - 1 / T := sub_nonneg.mpr hInvLe
    have hIntNn : 0 ≤ piecewiseTailIntegralBound bEarly cTail tRoll T := by
      unfold piecewiseTailIntegralBound
      have hMul : 0 ≤ cTail * (1 / tRoll - 1 / T) := mul_nonneg hc hDiffNn
      linarith
    have hIntLe : piecewiseTailIntegralBound bEarly cTail tRoll T ≤ bTot := by
      unfold piecewiseTailIntegralBound
      dsimp only [bTot]
      have hTailLe : cTail * (1 / tRoll - 1 / T) ≤ cTail / tRoll := by
        have hInvPos : 0 ≤ 1 / T := by positivity
        have hSub : cTail / tRoll - cTail * (1 / tRoll - 1 / T) = cTail * (1 / T) := by ring
        have hMulNn : 0 ≤ cTail * (1 / T) := mul_nonneg hc hInvPos
        linarith
      linarith
    have hAvgLe : piecewiseTailAvgBound bEarly cTail tRoll T ≤ bTot / T := by
      unfold piecewiseTailAvgBound
      exact div_le_div_of_nonneg_right hIntLe (le_of_lt hTPos)
    exact ⟨hIntNn, hIntLe, hAvgLe⟩
  have hAntiCeil : 0 < bTot → StrictAntiOn (fun T : ℝ => bTot / T) (Set.Ioi 0) := by
    intro hbPos T₁ hT₁ T₂ hT₂ hLt
    exact div_lt_div_of_pos_left hbPos hT₁ hLt
  have hAvgDiff : ∀ T₁ T₂ : ℝ, 0 < T₁ → 0 < T₂ →
      piecewiseTailAvgBound bEarly cTail tRoll T₁ - piecewiseTailAvgBound bEarly cTail tRoll T₂ =
        (1 / T₁ - 1 / T₂) * (bTot - cTail * (1 / T₁ + 1 / T₂)) := by
    intro T₁ T₂ h1 h2
    unfold piecewiseTailAvgBound piecewiseTailIntegralBound
    dsimp only [bTot]
    have htNe : tRoll ≠ 0 := ne_of_gt htRoll
    have h1Ne : T₁ ≠ 0 := ne_of_gt h1
    have h2Ne : T₂ ≠ 0 := ne_of_gt h2
    field_simp [htNe, h1Ne, h2Ne]
    ring
  have hAntiCont : 0 < bTot → cTail / tRoll ≤ bEarly →
      StrictAntiOn (piecewiseTailAvgBound bEarly cTail tRoll) (Set.Ici tRoll) := by
    intro hbPos hCont T₁ hT₁ T₂ hT₂ hLt
    have h1Pos : 0 < T₁ := lt_of_lt_of_le htRoll hT₁
    have h2Pos : 0 < T₂ := lt_of_lt_of_le htRoll hT₂
    have h1Le : 1 / T₁ ≤ 1 / tRoll := one_div_le_one_div_of_le htRoll hT₁
    have h2Lt : 1 / T₂ < 1 / T₁ := one_div_lt_one_div_of_lt h1Pos hLt
    have hSumLt : 1 / T₁ + 1 / T₂ < 2 / tRoll := by
      have hTwo : 2 / tRoll = 1 / tRoll + 1 / tRoll := by ring
      linarith
    have hFactorPos : 0 < bTot - cTail * (1 / T₁ + 1 / T₂) := by
      rcases eq_or_lt_of_le hc with rfl | hcPos
      · simp [bTot] at hbPos ⊢; linarith
      · have hMulLt : cTail * (1 / T₁ + 1 / T₂) < cTail * (2 / tRoll) :=
          mul_lt_mul_of_pos_left hSumLt hcPos
        have hRhs : cTail * (2 / tRoll) = 2 * (cTail / tRoll) := by ring
        dsimp only [bTot]
        linarith
    have hDiffPos : 0 < piecewiseTailAvgBound bEarly cTail tRoll T₁ -
        piecewiseTailAvgBound bEarly cTail tRoll T₂ := by
      rw [hAvgDiff T₁ T₂ h1Pos h2Pos]
      exact mul_pos (sub_pos.mpr h2Lt) hFactorPos
    linarith
  have hAntiTail : 0 < bTot →
      StrictAntiOn (piecewiseTailAvgBound bEarly cTail tRoll) (Set.Ici (2 * tRoll)) := by
    intro hbPos T₁ hT₁ T₂ hT₂ hLt
    have h2tPos : 0 < 2 * tRoll := by linarith
    have h1Pos : 0 < T₁ := lt_of_lt_of_le h2tPos hT₁
    have h2Pos : 0 < T₂ := lt_of_lt_of_le h2tPos hT₂
    have h1Le : 1 / T₁ ≤ 1 / (2 * tRoll) := one_div_le_one_div_of_le h2tPos hT₁
    have h2Lt : 1 / T₂ < 1 / T₁ := one_div_lt_one_div_of_lt h1Pos hLt
    have hSumLt : 1 / T₁ + 1 / T₂ < 1 / tRoll := by
      have hHalf : 1 / (2 * tRoll) + 1 / (2 * tRoll) = 1 / tRoll := by
        have htNe : tRoll ≠ 0 := ne_of_gt htRoll
        field_simp [htNe]
        ring
      linarith
    have hFactorPos : 0 < bTot - cTail * (1 / T₁ + 1 / T₂) := by
      rcases eq_or_lt_of_le hc with rfl | hcPos
      · simp [bTot] at hbPos ⊢; linarith
      · have hMulLt : cTail * (1 / T₁ + 1 / T₂) < cTail * (1 / tRoll) :=
          mul_lt_mul_of_pos_left hSumLt hcPos
        have hEq : cTail * (1 / tRoll) = cTail / tRoll := by ring
        dsimp only [bTot]
        linarith
    have hDiffPos : 0 < piecewiseTailAvgBound bEarly cTail tRoll T₁ -
        piecewiseTailAvgBound bEarly cTail tRoll T₂ := by
      rw [hAvgDiff T₁ T₂ h1Pos h2Pos]
      exact mul_pos (sub_pos.mpr h2Lt) hFactorPos
    linarith
  refine ⟨hbTotNn, hBound, hAntiCeil, hAntiCont, hAntiTail, ?_⟩
  intro iTot hiBound
  have hAvgEst : ∀ T : ℝ, tRoll ≤ T →
      |iTot T / T| ≤ piecewiseTailAvgBound bEarly cTail tRoll T ∧
      |iTot T / T| ≤ bTot / T := by
    intro T hT
    have hTPos : 0 < T := lt_of_lt_of_le htRoll hT
    have hAbs : |iTot T / T| = |iTot T| / T := by
      rw [abs_div, abs_of_pos hTPos]
    rw [hAbs]
    have hB := hBound T hT
    have h1 : |iTot T| / T ≤ piecewiseTailAvgBound bEarly cTail tRoll T := by
      unfold piecewiseTailAvgBound
      exact div_le_div_of_nonneg_right (hiBound T hT) (le_of_lt hTPos)
    exact ⟨h1, le_trans h1 hB.2.2⟩
  have hDecay : ∀ ε : ℝ, 0 < ε →
      ∃ T₀ : ℝ, tRoll ≤ T₀ ∧ 0 < T₀ ∧ ∀ T : ℝ, T₀ ≤ T → |iTot T / T| < ε := by
    intro ε hε
    refine ⟨max tRoll (bTot / ε + 1), le_max_left _ _, lt_of_lt_of_le htRoll (le_max_left _ _), ?_⟩
    intro T hT
    have hGeRoll : tRoll ≤ T := le_trans (le_max_left _ _) hT
    have hGtRat : bTot / ε < T := by
      have h1 : bTot / ε + 1 ≤ T := le_trans (le_max_right _ _) hT
      linarith
    have hTPos : 0 < T := lt_of_lt_of_le htRoll hGeRoll
    have hEst := (hAvgEst T hGeRoll).2
    have hCeilLt : bTot / T < ε := by
      rw [div_lt_iff₀ hTPos]
      have hMul := (div_lt_iff₀ hε).mp hGtRat
      linarith
    exact lt_of_le_of_lt hEst hCeilLt
  have hSurvive : ∀ v0 rhoVac C : ℝ, 0 < v0 →
      ∀ T : ℝ, tRoll ≤ T → 100 * bTot / v0 < T →
        sequesteredQuintessenceToday v0 rhoVac C (iTot T / T) = v0 - iTot T / T ∧
        (99 / 100 : ℝ) * v0 < sequesteredQuintessenceToday v0 rhoVac C (iTot T / T) := by
    intro v0 rhoVac C hv0 T hT hBig
    have hShift : sequesteredQuintessenceToday v0 rhoVac C (iTot T / T) = v0 - iTot T / T := by
      unfold sequesteredQuintessenceToday; ring
    refine ⟨hShift, ?_⟩
    rw [hShift]
    have hTPos : 0 < T := lt_of_lt_of_le htRoll hT
    have hEst := (hAvgEst T hT).2
    have hCeilLt : bTot / T < v0 / 100 := by
      have hMul : 100 * bTot < T * v0 := (div_lt_iff₀ hv0).mp hBig
      rw [div_lt_div_iff₀ hTPos (by norm_num : (0 : ℝ) < 100)]
      linarith
    have hOffLt : iTot T / T < v0 / 100 :=
      lt_of_le_of_lt (le_trans (le_abs_self _) hEst) hCeilLt
    linarith
  exact ⟨hAvgEst, hDecay, hSurvive⟩

private lemma bpst_prefactor_shift_and_wgc_clockwork :
    (∀ R α : ℝ, 0 < R →
      R * Real.exp (-bpstInstantonAction α) =
        Real.exp (-bpstInstantonAction (α - Real.log R / (2 * Real.pi)))) ∧
    ((observedPlanckMassGeV / reducedPlanckMassGeV) ^ 4 = (8 * Real.pi) ^ 2 ∧
     (1 : ℝ) < Real.log ((8 * Real.pi) ^ 2) / (2 * Real.pi) ∧
     Real.log ((8 * Real.pi) ^ 2) / (2 * Real.pi) < (105 : ℝ) / 100) ∧
    ((283 : ℝ) < bpstInstantonAction ((4513 : ℝ) / 100) ∧
     bpstInstantonAction ((4513 : ℝ) / 100) < (284 : ℝ) ∧
     0 < wgcAxionDecayRatio ((4513 : ℝ) / 100) ∧
     wgcAxionDecayRatio ((4513 : ℝ) / 100) < (1 : ℝ) / 280) ∧
    ((3 : ℝ) ^ 5 = 243 ∧
     (3 : ℝ) ^ 6 = 729 ∧
     (3 : ℝ) ^ 5 < bpstInstantonAction ((4513 : ℝ) / 100) ∧
     bpstInstantonAction ((4513 : ℝ) / 100) < (3 : ℝ) ^ 6 ∧
     (3 : ℝ) ^ 5 * wgcAxionDecayRatio ((4513 : ℝ) / 100) < 1 ∧
     1 < (3 : ℝ) ^ 6 * wgcAxionDecayRatio ((4513 : ℝ) / 100) ∧
     (2 : ℝ) ^ 8 = 256 ∧
     (2 : ℝ) ^ 9 = 512 ∧
     (2 : ℝ) ^ 8 < bpstInstantonAction ((4513 : ℝ) / 100) ∧
     bpstInstantonAction ((4513 : ℝ) / 100) < (2 : ℝ) ^ 9 ∧
     (2 : ℝ) ^ 8 * wgcAxionDecayRatio ((4513 : ℝ) / 100) < 1 ∧
     1 < (2 : ℝ) ^ 9 * wgcAxionDecayRatio ((4513 : ℝ) / 100) ∧
     (283 : ℝ) ^ 2 = 80089 ∧
     (80000 : ℝ) < (bpstInstantonAction ((4513 : ℝ) / 100)) ^ 2 ∧
     (∀ N : ℝ, 0 ≤ N → 1 ≤ Real.sqrt N * wgcAxionDecayRatio ((4513 : ℝ) / 100) →
       (80000 : ℝ) < N)) := by
  have hPiLo : (31415 : ℝ) / 10000 < Real.pi := by linarith [Real.pi_gt_d4]
  have hPiHi : Real.pi < (31416 : ℝ) / 10000 := by linarith [Real.pi_lt_d4]
  have hPiPos : 0 < Real.pi := Real.pi_pos
  have h2PiNe : 2 * Real.pi ≠ 0 := by positivity
  have hLogShift : ∀ R α : ℝ, 0 < R →
      R * Real.exp (-bpstInstantonAction α) =
        Real.exp (-bpstInstantonAction (α - Real.log R / (2 * Real.pi))) := by
    intro R α hR
    conv_lhs => rw [← Real.exp_log hR]
    rw [← Real.exp_add]
    unfold bpstInstantonAction
    congr 1
    field_simp [h2PiNe]
    ring
  have hMPlRatio : (observedPlanckMassGeV / reducedPlanckMassGeV) ^ 4 = (8 * Real.pi) ^ 2 := by
    unfold reducedPlanckMassGeV
    have hMPlNe : observedPlanckMassGeV ≠ 0 := by unfold observedPlanckMassGeV; positivity
    have h8PiPos : (0 : ℝ) < 8 * Real.pi := by positivity
    have hSqrtNe : Real.sqrt (8 * Real.pi) ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr h8PiPos)
    have hDiv : observedPlanckMassGeV / (observedPlanckMassGeV / Real.sqrt (8 * Real.pi)) =
        Real.sqrt (8 * Real.pi) := by
      field_simp [hMPlNe, hSqrtNe]
    rw [hDiv]
    calc
      (Real.sqrt (8 * Real.pi)) ^ 4 = ((Real.sqrt (8 * Real.pi)) ^ 2) ^ 2 := by ring
      _ = (8 * Real.pi) ^ 2 := by rw [Real.sq_sqrt (le_of_lt h8PiPos)]
  have hShiftLo : (1 : ℝ) < Real.log ((8 * Real.pi) ^ 2) / (2 * Real.pi) := by
    rw [lt_div_iff₀ (by positivity : (0 : ℝ) < 2 * Real.pi)]
    have h25Lt : (25 : ℝ) < 8 * Real.pi := by linarith
    have hSqLt : (25 : ℝ) ^ 2 < (8 * Real.pi) ^ 2 :=
      pow_lt_pow_left₀ h25Lt (by norm_num) (by norm_num)
    have hLogLt : Real.log ((25 : ℝ) ^ 2) < Real.log ((8 * Real.pi) ^ 2) :=
      Real.log_lt_log (by norm_num) hSqLt
    have hLog25Sq : Real.log ((25 : ℝ) ^ 2) = 4 * Real.log 5 := by
      rw [show (25 : ℝ) ^ 2 = (5 : ℝ) ^ 4 by norm_num, Real.log_pow]
      push_cast; ring
    have h5Lo := Real.log_five_gt_d9
    linarith
  have hShiftHi : Real.log ((8 * Real.pi) ^ 2) / (2 * Real.pi) < (105 : ℝ) / 100 := by
    rw [div_lt_iff₀ (by positivity : (0 : ℝ) < 2 * Real.pi)]
    have hLt27 : 8 * Real.pi < (27 : ℝ) := by linarith
    have hSqLt : (8 * Real.pi) ^ 2 < (27 : ℝ) ^ 2 :=
      pow_lt_pow_left₀ hLt27 (by positivity) (by norm_num)
    have hLogLt : Real.log ((8 * Real.pi) ^ 2) < Real.log ((27 : ℝ) ^ 2) :=
      Real.log_lt_log (by positivity) hSqLt
    have hLog27Sq : Real.log ((27 : ℝ) ^ 2) = 6 * Real.log 3 := by
      rw [show (27 : ℝ) ^ 2 = (3 : ℝ) ^ 6 by norm_num, Real.log_pow]
      push_cast; ring
    have h3Hi := Real.log_three_lt_d9
    linarith
  set sBPST : ℝ := bpstInstantonAction ((4513 : ℝ) / 100)
  have hSlo : (283 : ℝ) < sBPST := by
    dsimp only [sBPST]; unfold bpstInstantonAction; linarith
  have hShi : sBPST < (284 : ℝ) := by
    dsimp only [sBPST]; unfold bpstInstantonAction; linarith
  have hSPos : 0 < sBPST := by linarith
  have hWgcPos : 0 < wgcAxionDecayRatio ((4513 : ℝ) / 100) := by
    unfold wgcAxionDecayRatio; exact div_pos zero_lt_one hSPos
  have hWgcLt : wgcAxionDecayRatio ((4513 : ℝ) / 100) < (1 : ℝ) / 280 := by
    unfold wgcAxionDecayRatio
    exact one_div_lt_one_div_of_lt (by norm_num) (by linarith)
  have h3_5_lt : (3 : ℝ) ^ 5 < sBPST := by linarith [show (3 : ℝ) ^ 5 = 243 by norm_num]
  have h3_6_gt : sBPST < (3 : ℝ) ^ 6 := by linarith [show (3 : ℝ) ^ 6 = 729 by norm_num]
  have h2_8_lt : (2 : ℝ) ^ 8 < sBPST := by linarith [show (2 : ℝ) ^ 8 = 256 by norm_num]
  have h2_9_gt : sBPST < (2 : ℝ) ^ 9 := by linarith [show (2 : ℝ) ^ 9 = 512 by norm_num]
  have hMulDiv : ∀ c : ℝ, c * wgcAxionDecayRatio ((4513 : ℝ) / 100) = c / sBPST := fun c => by
    unfold wgcAxionDecayRatio; rw [mul_one_div]
  have hCW3Lo : (3 : ℝ) ^ 5 * wgcAxionDecayRatio ((4513 : ℝ) / 100) < 1 := by
    rw [hMulDiv, div_lt_one hSPos]; exact h3_5_lt
  have hCW3Hi : 1 < (3 : ℝ) ^ 6 * wgcAxionDecayRatio ((4513 : ℝ) / 100) := by
    rw [hMulDiv, one_lt_div hSPos]; exact h3_6_gt
  have hCW2Lo : (2 : ℝ) ^ 8 * wgcAxionDecayRatio ((4513 : ℝ) / 100) < 1 := by
    rw [hMulDiv, div_lt_one hSPos]; exact h2_8_lt
  have hCW2Hi : 1 < (2 : ℝ) ^ 9 * wgcAxionDecayRatio ((4513 : ℝ) / 100) := by
    rw [hMulDiv, one_lt_div hSPos]; exact h2_9_gt
  have hSqGt80000 : (80000 : ℝ) < sBPST ^ 2 := by nlinarith
  have hNflation : ∀ N : ℝ, 0 ≤ N →
      1 ≤ Real.sqrt N * wgcAxionDecayRatio ((4513 : ℝ) / 100) → (80000 : ℝ) < N := by
    intro N hN hGe
    rw [hMulDiv, one_le_div hSPos] at hGe
    have hSq : sBPST ^ 2 ≤ (Real.sqrt N) ^ 2 := by nlinarith
    rw [Real.sq_sqrt hN] at hSq
    linarith
  exact ⟨hLogShift, ⟨hMPlRatio, hShiftLo, hShiftHi⟩,
    ⟨hSlo, hShi, hWgcPos, hWgcLt⟩,
    ⟨by norm_num, by norm_num, h3_5_lt, h3_6_gt, hCW3Lo, hCW3Hi,
      by norm_num, by norm_num, h2_8_lt, h2_9_gt, hCW2Lo, hCW2Hi,
      by norm_num, hSqGt80000, hNflation⟩⟩

/--
Scope: Formalizes exact algebraic vacuum-energy sequestering trace-constraint shift immunity, the
minimal single-`σ` versus two-4-form sign dichotomy, an effective 1D/volume-envelope future-decay
survival theorem for sequestered dynamical quintessence, and exact `M₉₆` BPST prefactor-to-coupling
and leading `q^{K-1}` WGC clockwork alignment bounds:
1. Exact algebraic trace-constraint constant-shift immunity (taking the Kaloper-Padilla variational
   field equations as input) of both `singleSigmaSequesteredRho` (`= -avgMatter / 4`, strictly
   negative for every `avgMatter > 0`, closing minimal single-`σ` sequestering against cosmic
   acceleration) and `twoFourFormSequesteredRho` (`= deltaFlux - avgMatter / 4`, strictly positive
   iff `avgMatter / 4 < deltaFlux`), completely independent of arbitrary UV/EW/QCD constant shifts
   `rhoVac + C`;
2. Constructive future-decay survival theorem modeling the spacetime average via an effective
   1D/volume envelope `iTot T / T` obeying the piecewise post-roll `t⁻²` bound
   `|iTot T| ≤ bEarly + cTail * (1 / tRoll - 1 / T)` (`T ≥ tRoll > 0`): monotone decay of the upper
   envelope to `0` (`∀ ε > 0, ∃ T₀, ∀ T ≥ T₀, |iTot T / T| < ε`), and for any `v0 > 0` and any
   `T > 100 * bTot / v0`, strict `> 99%` retention
   `(99 / 100) * v0 < sequesteredQuintessenceToday v0 rhoVac C (iTot T / T) = v0 - iTot T / T`
   with literal zero residual from arbitrary constant shifts `rhoVac + C`;
3. Exact BPST prefactor-to-coupling shift identity
   `R * exp(-S_BPST(α)) = exp(-S_BPST(α - ln(R) / (2π)))`, instantiated at
   `(M_{Pl,full} / M_{Pl,red})⁴ = (8π)²` (`1 < ln((8π)²) / (2π) < 1.05`), exact `M₉₆` action
   bracket `283 < S_BPST(45.13) < 284`, sub-Planckian WGC ceiling `f_WGC / M_{Pl,red} < 1 / 280`,
   exact leading `q^{K-1}` clockwork alignment thresholds (`3⁵ = 243 < S_BPST < 729 = 3⁶` ⇒ `K = 7`
   at `q = 3`; `2⁸ = 256 < S_BPST < 512 = 2⁹` ⇒ `K = 10` at `q = 2`, whereas exact Kaplan-Rattazzi
   canonical zero-mode normalization `N₀ = √((q² − q^{−2(K−1)}) / (q² − 1))` keeps `K = 7` at
   `q = 3` and shifts `q = 2` to `K = 9`), and the unaligned `N`-flation floor `N > 80,000`
   (`283² = 80,089`).

Does not prove:
- Derivation of the Kaloper-Padilla variational field equations from a spacetime action, or an
  explicit FRW `a(t)³`-weighted 4-volume integral (Part 2 models the spacetime average via the
  effective 1D/volume envelope `iTot T / T`);
- Numerical RK4 integration of the coupled Friedmann + Klein-Gordon equations (`Ω_φ(0)`, `Ω_φ(1100)`,
  `w₀, w_a`, or future turnaround trajectories up to `T = 100 t₀`);
- Validity of clockwork or Kim-Nilles-Peloso alignment under the sharpened or sublattice Weak
  Gravity Conjecture, or a microscopic zero-mode calculation selecting `M_{Pl,full}` vs `M_{Pl,red}`.
-/
theorem thm_smgn_sequestering_shift_immunity_future_decay_and_wgc_clockwork :
    -- (1) Exact constant-shift immunity and sign dichotomy in single-sigma vs two-4-form sequestering
    ((∀ rhoVac C avgMatter : ℝ,
        singleSigmaSequesteredRho rhoVac C avgMatter = -avgMatter / 4) ∧
     (∀ rhoVac₁ rhoVac₂ C₁ C₂ avgMatter : ℝ,
        singleSigmaSequesteredRho rhoVac₁ C₁ avgMatter =
          singleSigmaSequesteredRho rhoVac₂ C₂ avgMatter) ∧
     (∀ rhoVac C deltaFlux avgMatter : ℝ,
        twoFourFormSequesteredRho rhoVac C deltaFlux avgMatter = deltaFlux - avgMatter / 4) ∧
     (∀ rhoVac₁ rhoVac₂ C₁ C₂ deltaFlux avgMatter : ℝ,
        twoFourFormSequesteredRho rhoVac₁ C₁ deltaFlux avgMatter =
          twoFourFormSequesteredRho rhoVac₂ C₂ deltaFlux avgMatter) ∧
     (∀ rhoVac C avgMatter : ℝ, 0 < avgMatter →
        singleSigmaSequesteredRho rhoVac C avgMatter < 0) ∧
     (∀ rhoVac C deltaFlux avgMatter : ℝ,
        0 < twoFourFormSequesteredRho rhoVac C deltaFlux avgMatter ↔ avgMatter / 4 < deltaFlux)) ∧
    -- (2) Constructive future-decay survival theorem for sequestered dynamical quintessence
    (∀ (bEarly cTail tRoll : ℝ), 0 ≤ bEarly → 0 ≤ cTail → 0 < tRoll →
      let bTot := bEarly + cTail / tRoll
      (0 ≤ bTot) ∧
      (∀ T : ℝ, tRoll ≤ T →
        0 ≤ piecewiseTailIntegralBound bEarly cTail tRoll T ∧
        piecewiseTailIntegralBound bEarly cTail tRoll T ≤ bTot ∧
        piecewiseTailAvgBound bEarly cTail tRoll T ≤ bTot / T) ∧
      (0 < bTot → StrictAntiOn (fun T : ℝ => bTot / T) (Set.Ioi 0)) ∧
      (0 < bTot → cTail / tRoll ≤ bEarly →
        StrictAntiOn (piecewiseTailAvgBound bEarly cTail tRoll) (Set.Ici tRoll)) ∧
      (0 < bTot →
        StrictAntiOn (piecewiseTailAvgBound bEarly cTail tRoll) (Set.Ici (2 * tRoll))) ∧
      (∀ iTot : ℝ → ℝ,
        (∀ T : ℝ, tRoll ≤ T → |iTot T| ≤ piecewiseTailIntegralBound bEarly cTail tRoll T) →
        (∀ T : ℝ, tRoll ≤ T →
          |iTot T / T| ≤ piecewiseTailAvgBound bEarly cTail tRoll T ∧
          |iTot T / T| ≤ bTot / T) ∧
        (∀ ε : ℝ, 0 < ε →
          ∃ T₀ : ℝ, tRoll ≤ T₀ ∧ 0 < T₀ ∧ ∀ T : ℝ, T₀ ≤ T → |iTot T / T| < ε) ∧
        (∀ v0 rhoVac C : ℝ, 0 < v0 →
          ∀ T : ℝ, tRoll ≤ T → 100 * bTot / v0 < T →
            sequesteredQuintessenceToday v0 rhoVac C (iTot T / T) = v0 - iTot T / T ∧
            (99 / 100 : ℝ) * v0 < sequesteredQuintessenceToday v0 rhoVac C (iTot T / T)))) ∧
    -- (3) Exact M_96 BPST prefactor-to-coupling shift and WGC clockwork vs N-flation bounds
    ((∀ R α : ℝ, 0 < R →
        R * Real.exp (-bpstInstantonAction α) =
          Real.exp (-bpstInstantonAction (α - Real.log R / (2 * Real.pi)))) ∧
     ((observedPlanckMassGeV / reducedPlanckMassGeV) ^ 4 = (8 * Real.pi) ^ 2 ∧
      (1 : ℝ) < Real.log ((8 * Real.pi) ^ 2) / (2 * Real.pi) ∧
      Real.log ((8 * Real.pi) ^ 2) / (2 * Real.pi) < (105 : ℝ) / 100) ∧
     ((283 : ℝ) < bpstInstantonAction ((4513 : ℝ) / 100) ∧
      bpstInstantonAction ((4513 : ℝ) / 100) < (284 : ℝ) ∧
      0 < wgcAxionDecayRatio ((4513 : ℝ) / 100) ∧
      wgcAxionDecayRatio ((4513 : ℝ) / 100) < (1 : ℝ) / 280) ∧
     ((3 : ℝ) ^ 5 = 243 ∧
      (3 : ℝ) ^ 6 = 729 ∧
      (3 : ℝ) ^ 5 < bpstInstantonAction ((4513 : ℝ) / 100) ∧
      bpstInstantonAction ((4513 : ℝ) / 100) < (3 : ℝ) ^ 6 ∧
      (3 : ℝ) ^ 5 * wgcAxionDecayRatio ((4513 : ℝ) / 100) < 1 ∧
      1 < (3 : ℝ) ^ 6 * wgcAxionDecayRatio ((4513 : ℝ) / 100) ∧
      (2 : ℝ) ^ 8 = 256 ∧
      (2 : ℝ) ^ 9 = 512 ∧
      (2 : ℝ) ^ 8 < bpstInstantonAction ((4513 : ℝ) / 100) ∧
      bpstInstantonAction ((4513 : ℝ) / 100) < (2 : ℝ) ^ 9 ∧
      (2 : ℝ) ^ 8 * wgcAxionDecayRatio ((4513 : ℝ) / 100) < 1 ∧
      1 < (2 : ℝ) ^ 9 * wgcAxionDecayRatio ((4513 : ℝ) / 100) ∧
      (283 : ℝ) ^ 2 = 80089 ∧
      (80000 : ℝ) < (bpstInstantonAction ((4513 : ℝ) / 100)) ^ 2 ∧
      (∀ N : ℝ, 0 ≤ N → 1 ≤ Real.sqrt N * wgcAxionDecayRatio ((4513 : ℝ) / 100) →
        (80000 : ℝ) < N))) :=
  ⟨sequestering_shift_immunity_and_sign_dichotomy,
    sequestered_quintessence_future_decay_survival,
    bpst_prefactor_shift_and_wgc_clockwork⟩

/-! ## Section 3: Non-Abelian `SO(5)` `4`-State Spinor Zero Gap, Universal Legendre Scaling, and `ΔD = 5` `D₄` Window -/

/-- Totally antisymmetric 3D Levi-Civita tensor `ε_{abc} ∈ {-1, 0, +1}` for `SU(2)` structure constants. -/
def leviCivita3 (a b c : Fin 3) : ℤ :=
  match a, b, c with
  | 0, 1, 2 => 1
  | 1, 2, 0 => 1
  | 2, 0, 1 => 1
  | 0, 2, 1 => -1
  | 2, 1, 0 => -1
  | 1, 0, 2 => -1
  | _, _, _ => 0

/-- Explicit `4 × 4` Hermitian `SU(2)_L` generators `(1/2) σ_a ⊕ 0` on the `4`-state `SO(5)` spinor
    quantum link `(2, 1) ⊕ (1, 2)`. -/
def su2SpinorL : Fin 3 → Matrix (Fin 4) (Fin 4) ℂ
  | 0 => ((1 : ℂ) / 2) • !![0, 1, 0, 0; 1, 0, 0, 0; 0, 0, 0, 0; 0, 0, 0, 0]
  | 1 => ((1 : ℂ) / 2) • !![0, -Complex.I, 0, 0; Complex.I, 0, 0, 0; 0, 0, 0, 0; 0, 0, 0, 0]
  | 2 => ((1 : ℂ) / 2) • !![1, 0, 0, 0; 0, -1, 0, 0; 0, 0, 0, 0; 0, 0, 0, 0]

/-- Explicit `4 × 4` Hermitian `SU(2)_R` generators `0 ⊕ (1/2) σ_a` on the `4`-state `SO(5)` spinor
    quantum link `(2, 1) ⊕ (1, 2)`. -/
def su2SpinorR : Fin 3 → Matrix (Fin 4) (Fin 4) ℂ
  | 0 => ((1 : ℂ) / 2) • !![0, 0, 0, 0; 0, 0, 0, 0; 0, 0, 0, 1; 0, 0, 1, 0]
  | 1 => ((1 : ℂ) / 2) • !![0, 0, 0, 0; 0, 0, 0, 0; 0, 0, 0, -Complex.I; 0, 0, Complex.I, 0]
  | 2 => ((1 : ℂ) / 2) • !![0, 0, 0, 0; 0, 0, 0, 0; 0, 0, 1, 0; 0, 0, 0, -1]

/-- Universal `c_B`-invariant single-link mean-field squared continuum coupling ratio
    `(g_{cont,c}²(D_d))² / (g_c²(ℤ^d))² = (2^{4 - d} / (d - 1)²) * (m3 / m4)` across arbitrary
    gapped finite quantum-link representations with finite critical response `M_R > 0`
    (excluding zero-gap links such as the `SO(5)` `4`-state spinor of Part 1). -/
def universalDdOverZdSqRatio (d : ℕ) (m3 m4 : ℝ) : ℝ :=
  ((2 : ℝ) ^ (4 - (d : ℤ)) / ((d : ℝ) - 1) ^ 2) * (m3 / m4)

/-- 5D D-theory unified squared coupling `g₅²(L₅, α_GUT⁻¹) = 4 π L₅ / α_GUT⁻¹` matching
    `1 / g₄² = L₅ / g₅² = α_GUT⁻¹ / (4 π)`. -/
def unifiedDTheoryCoupling (layers alphaGutInv : ℝ) : ℝ :=
  4 * Real.pi * layers / alphaGutInv

private lemma su2SpinorL_support (a : Fin 3) (i j : Fin 4) (h : 2 ≤ i.val ∨ 2 ≤ j.val) :
    su2SpinorL a i j = 0 := by
  fin_cases a <;> fin_cases i <;> fin_cases j <;> simp [su2SpinorL] at h ⊢

private lemma su2SpinorR_support (b : Fin 3) (i j : Fin 4) (h : i.val < 2 ∨ j.val < 2) :
    su2SpinorR b i j = 0 := by
  fin_cases b <;> fin_cases i <;> fin_cases j <;> simp [su2SpinorR] at h ⊢

private lemma su2SpinorL_cyclic_comm :
    su2SpinorL 0 * su2SpinorL 1 - su2SpinorL 1 * su2SpinorL 0 = Complex.I • su2SpinorL 2 ∧
    su2SpinorL 1 * su2SpinorL 2 - su2SpinorL 2 * su2SpinorL 1 = Complex.I • su2SpinorL 0 ∧
    su2SpinorL 2 * su2SpinorL 0 - su2SpinorL 0 * su2SpinorL 2 = Complex.I • su2SpinorL 1 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j; fin_cases i <;> fin_cases j <;> simp [su2SpinorL] <;> ring
  · ext i j; fin_cases i <;> fin_cases j <;> simp [su2SpinorL] <;> ring
  · ext i j; fin_cases i <;> fin_cases j <;> simp [su2SpinorL]
    · linear_combination ((1 : ℂ) / 2) * Complex.I_sq
    · linear_combination -((1 : ℂ) / 2) * Complex.I_sq

private lemma su2SpinorR_cyclic_comm :
    su2SpinorR 0 * su2SpinorR 1 - su2SpinorR 1 * su2SpinorR 0 = Complex.I • su2SpinorR 2 ∧
    su2SpinorR 1 * su2SpinorR 2 - su2SpinorR 2 * su2SpinorR 1 = Complex.I • su2SpinorR 0 ∧
    su2SpinorR 2 * su2SpinorR 0 - su2SpinorR 0 * su2SpinorR 2 = Complex.I • su2SpinorR 1 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j; fin_cases i <;> fin_cases j <;> simp [su2SpinorR] <;> ring
  · ext i j; fin_cases i <;> fin_cases j <;> simp [su2SpinorR] <;> ring
  · ext i j; fin_cases i <;> fin_cases j <;> simp [su2SpinorR]
    · linear_combination ((1 : ℂ) / 2) * Complex.I_sq
    · linear_combination -((1 : ℂ) / 2) * Complex.I_sq

private lemma su2Spinor_casimirs :
    su2SpinorL 0 ^ 2 + su2SpinorL 1 ^ 2 + su2SpinorL 2 ^ 2 =
      Matrix.diagonal ![(3 : ℂ) / 4, 3 / 4, 0, 0] ∧
    su2SpinorR 0 ^ 2 + su2SpinorR 1 ^ 2 + su2SpinorR 2 ^ 2 =
      Matrix.diagonal ![0, 0, (3 : ℂ) / 4, 3 / 4] := by
  have hL0Sq : su2SpinorL 0 ^ 2 = Matrix.diagonal ![(1 : ℂ) / 4, 1 / 4, 0, 0] := by
    rw [sq]; ext i j; fin_cases i <;> fin_cases j <;> simp [su2SpinorL] <;> norm_num
  have hL1Sq : su2SpinorL 1 ^ 2 = Matrix.diagonal ![(1 : ℂ) / 4, 1 / 4, 0, 0] := by
    rw [sq]; ext i j; fin_cases i <;> fin_cases j <;> simp [su2SpinorL] <;>
      linear_combination -((1 : ℂ) / 4) * Complex.I_sq
  have hL2Sq : su2SpinorL 2 ^ 2 = Matrix.diagonal ![(1 : ℂ) / 4, 1 / 4, 0, 0] := by
    rw [sq]; ext i j; fin_cases i <;> fin_cases j <;> simp [su2SpinorL] <;> norm_num
  have hR0Sq : su2SpinorR 0 ^ 2 = Matrix.diagonal ![0, 0, (1 : ℂ) / 4, 1 / 4] := by
    rw [sq]; ext i j; fin_cases i <;> fin_cases j <;> simp [su2SpinorR] <;> norm_num
  have hR1Sq : su2SpinorR 1 ^ 2 = Matrix.diagonal ![0, 0, (1 : ℂ) / 4, 1 / 4] := by
    rw [sq]; ext i j; fin_cases i <;> fin_cases j <;> simp [su2SpinorR] <;>
      linear_combination -((1 : ℂ) / 4) * Complex.I_sq
  have hR2Sq : su2SpinorR 2 ^ 2 = Matrix.diagonal ![0, 0, (1 : ℂ) / 4, 1 / 4] := by
    rw [sq]; ext i j; fin_cases i <;> fin_cases j <;> simp [su2SpinorR] <;> norm_num
  constructor
  · rw [hL0Sq, hL1Sq, hL2Sq]
    ext i j; fin_cases i <;> fin_cases j <;> simp <;> norm_num
  · rw [hR0Sq, hR1Sq, hR2Sq]
    ext i j; fin_cases i <;> fin_cases j <;> simp <;> norm_num

private lemma su2_spinor_so5_algebra_and_zero_gap :
    (∀ a : Fin 3, (su2SpinorL a)ᴴ = su2SpinorL a ∧ (su2SpinorR a)ᴴ = su2SpinorR a) ∧
    (∀ a b : Fin 3,
      su2SpinorL a * su2SpinorL b - su2SpinorL b * su2SpinorL a =
        ∑ c : Fin 3, (Complex.I * (leviCivita3 a b c : ℂ)) • su2SpinorL c) ∧
    (∀ a b : Fin 3,
      su2SpinorR a * su2SpinorR b - su2SpinorR b * su2SpinorR a =
        ∑ c : Fin 3, (Complex.I * (leviCivita3 a b c : ℂ)) • su2SpinorR c) ∧
    (∀ a b : Fin 3,
      su2SpinorL a * su2SpinorR b = 0 ∧
      su2SpinorR b * su2SpinorL a = 0 ∧
      su2SpinorL a * su2SpinorR b - su2SpinorR b * su2SpinorL a = 0) ∧
    (su2SpinorL 0 ^ 2 + su2SpinorL 1 ^ 2 + su2SpinorL 2 ^ 2 =
      Matrix.diagonal ![(3 : ℂ) / 4, 3 / 4, 0, 0]) ∧
    (su2SpinorR 0 ^ 2 + su2SpinorR 1 ^ 2 + su2SpinorR 2 ^ 2 =
      Matrix.diagonal ![0, 0, (3 : ℂ) / 4, 3 / 4]) ∧
    ((su2SpinorL 0 ^ 2 + su2SpinorL 1 ^ 2 + su2SpinorL 2 ^ 2) +
        (su2SpinorR 0 ^ 2 + su2SpinorR 1 ^ 2 + su2SpinorR 2 ^ 2) =
      ((3 : ℂ) / 4) • (1 : Matrix (Fin 4) (Fin 4) ℂ)) ∧
    (∀ gSq : ℂ,
      (gSq / 2) • ((su2SpinorL 0 ^ 2 + su2SpinorL 1 ^ 2 + su2SpinorL 2 ^ 2) +
          (su2SpinorR 0 ^ 2 + su2SpinorR 1 ^ 2 + su2SpinorR 2 ^ 2)) =
        (3 * gSq / 8) • (1 : Matrix (Fin 4) (Fin 4) ℂ)) := by
  have hHerm : ∀ a : Fin 3, (su2SpinorL a)ᴴ = su2SpinorL a ∧ (su2SpinorR a)ᴴ = su2SpinorR a := by
    intro a
    constructor
    · fin_cases a <;> ext i j <;> fin_cases i <;> fin_cases j <;>
        simp [su2SpinorL, Matrix.conjTranspose_apply]
    · fin_cases a <;> ext i j <;> fin_cases i <;> fin_cases j <;>
        simp [su2SpinorR, Matrix.conjTranspose_apply]
  have hCommFromCyclic : ∀ (J : Fin 3 → Matrix (Fin 4) (Fin 4) ℂ),
      J 0 * J 1 - J 1 * J 0 = Complex.I • J 2 →
      J 1 * J 2 - J 2 * J 1 = Complex.I • J 0 →
      J 2 * J 0 - J 0 * J 2 = Complex.I • J 1 →
      ∀ a b : Fin 3,
        J a * J b - J b * J a = ∑ c : Fin 3, (Complex.I * (leviCivita3 a b c : ℂ)) • J c := by
    intro J h01 h12 h20 a b
    match a, b with
    | 0, 0 => simp [leviCivita3]
    | 0, 1 => simpa [Fin.sum_univ_three, leviCivita3] using h01
    | 0, 2 =>
      simp only [Fin.sum_univ_three, leviCivita3, Int.cast_zero, Int.cast_neg, Int.cast_one,
        mul_zero, mul_neg, mul_one, zero_smul, neg_smul, zero_add, add_zero]
      rw [← neg_sub, h20]
    | 1, 0 =>
      simp only [Fin.sum_univ_three, leviCivita3, Int.cast_zero, Int.cast_neg, Int.cast_one,
        mul_zero, mul_neg, mul_one, zero_smul, neg_smul, zero_add, add_zero]
      rw [← neg_sub, h01]
    | 1, 1 => simp [leviCivita3]
    | 1, 2 => simpa [Fin.sum_univ_three, leviCivita3] using h12
    | 2, 0 => simpa [Fin.sum_univ_three, leviCivita3] using h20
    | 2, 1 =>
      simp only [Fin.sum_univ_three, leviCivita3, Int.cast_zero, Int.cast_neg, Int.cast_one,
        mul_zero, mul_neg, mul_one, zero_smul, neg_smul, add_zero]
      rw [← neg_sub, h12]
    | 2, 2 => simp [leviCivita3]
  have hCommL := hCommFromCyclic su2SpinorL
    su2SpinorL_cyclic_comm.1 su2SpinorL_cyclic_comm.2.1 su2SpinorL_cyclic_comm.2.2
  have hCommR := hCommFromCyclic su2SpinorR
    su2SpinorR_cyclic_comm.1 su2SpinorR_cyclic_comm.2.1 su2SpinorR_cyclic_comm.2.2
  have hLR : ∀ a b : Fin 3,
      su2SpinorL a * su2SpinorR b = 0 ∧
      su2SpinorR b * su2SpinorL a = 0 ∧
      su2SpinorL a * su2SpinorR b - su2SpinorR b * su2SpinorL a = 0 := by
    intro a b
    have h1 : su2SpinorL a * su2SpinorR b = 0 := by
      ext i j
      simp only [Matrix.mul_apply, Matrix.zero_apply]
      refine Finset.sum_eq_zero fun k _ => ?_
      by_cases hk : k.val < 2
      · rw [su2SpinorR_support b k j (Or.inl hk), mul_zero]
      · rw [su2SpinorL_support a i k (Or.inr (by omega)), zero_mul]
    have h2 : su2SpinorR b * su2SpinorL a = 0 := by
      ext i j
      simp only [Matrix.mul_apply, Matrix.zero_apply]
      refine Finset.sum_eq_zero fun k _ => ?_
      by_cases hk : k.val < 2
      · rw [su2SpinorR_support b i k (Or.inr hk), zero_mul]
      · rw [su2SpinorL_support a k j (Or.inl (by omega)), mul_zero]
    exact ⟨h1, h2, by rw [h1, h2, sub_self]⟩
  have hCasL := su2Spinor_casimirs.1
  have hCasR := su2Spinor_casimirs.2
  have hZeroGap : (su2SpinorL 0 ^ 2 + su2SpinorL 1 ^ 2 + su2SpinorL 2 ^ 2) +
      (su2SpinorR 0 ^ 2 + su2SpinorR 1 ^ 2 + su2SpinorR 2 ^ 2) =
      ((3 : ℂ) / 4) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
    rw [hCasL, hCasR]
    ext i j; fin_cases i <;> fin_cases j <;> simp
  have hHam : ∀ gSq : ℂ,
      (gSq / 2) • ((su2SpinorL 0 ^ 2 + su2SpinorL 1 ^ 2 + su2SpinorL 2 ^ 2) +
          (su2SpinorR 0 ^ 2 + su2SpinorR 1 ^ 2 + su2SpinorR 2 ^ 2)) =
        (3 * gSq / 8) • (1 : Matrix (Fin 4) (Fin 4) ℂ) := by
    intro gSq
    rw [hZeroGap, smul_smul]
    congr 1
    ring
  exact ⟨hHerm, hCommL, hCommR, hLR, hCasL, hCasR, hZeroGap, hHam⟩

private lemma universal_single_link_legendre_scaling :
    -- (1) Exact c_B cancellation for ANY representation response factor mR > 0 and ANY lattice norms
    (∀ cE cB eNorm bNorm v0 nPlaq mR gLatSq : ℝ,
      0 < cE → 0 < cB → 0 < eNorm → 0 < bNorm →
      continuumWaveSpeedSq cE cB eNorm bNorm = 1 →
      gLatSq ^ 2 = (cB / cE) * nPlaq * mR →
      let gContSq := (v0 / (cB * bNorm)) * gLatSq
      gContSq ^ 2 = (v0 ^ 2 / (eNorm * bNorm)) * nPlaq * mR) ∧
    -- (2) Exact D_d vs Z^d ratio for all d >= 3 and arbitrary (m3, m4) > 0
    (∀ (d : ℕ), 3 ≤ d → ∀ cE cB m3 m4 gLatDd gLatZd : ℝ,
      0 < cE → 0 < cB → 0 < m3 → 0 < m4 →
      continuumWaveSpeedSq cE cB (dLatticeElectricNorm d) (dLatticeMagneticNorm d) = 1 →
      gLatDd ^ 2 = (cB / cE) * (4 * ((d : ℝ) - 2)) * m3 →
      gLatZd ^ 2 = (2 * ((d : ℝ) - 1)) * m4 →
      let gContDd := (dLatticePrimitiveVol d / (cB * dLatticeMagneticNorm d)) * gLatDd
      gContDd ^ 2 = ((2 : ℝ) ^ (5 - (d : ℤ)) / ((d : ℝ) - 1)) * m3 ∧
      gContDd ^ 2 / gLatZd ^ 2 = universalDdOverZdSqRatio d m3 m4) ∧
    -- (3) Exact d = 4 (D_4 vs Z^4) geometric prefactor 1/9 and strict shrink criterion m3 < 9 * m4
    (∀ m3 m4 : ℝ, 0 < m3 → 0 < m4 →
      universalDdOverZdSqRatio 4 m3 m4 = ((1 : ℝ) / 9) * (m3 / m4) ∧
      (universalDdOverZdSqRatio 4 m3 m4 < 1 ↔ m3 < 9 * m4) ∧
      (m3 ≤ 3 * m4 → universalDdOverZdSqRatio 4 m3 m4 ≤ (1 : ℝ) / 3 ∧
        universalDdOverZdSqRatio 4 m3 m4 < 1) ∧
      universalDdOverZdSqRatio 3 m3 m4 = ((1 : ℝ) / 2) * (m3 / m4) ∧
      (universalDdOverZdSqRatio 3 m3 m4 < 1 ↔ m3 < 2 * m4)) := by
  have hCancel : ∀ cE cB eNorm bNorm v0 nPlaq mR gLatSq : ℝ,
      0 < cE → 0 < cB → 0 < eNorm → 0 < bNorm →
      continuumWaveSpeedSq cE cB eNorm bNorm = 1 →
      gLatSq ^ 2 = (cB / cE) * nPlaq * mR →
      let gContSq := (v0 / (cB * bNorm)) * gLatSq
      gContSq ^ 2 = (v0 ^ 2 / (eNorm * bNorm)) * nPlaq * mR := by
    intro cE cB eNorm bNorm v0 nPlaq mR gLatSq hcE hcB he hb hWave hBal gContSq
    have hcENe : cE ≠ 0 := ne_of_gt hcE
    have hcBNe : cB ≠ 0 := ne_of_gt hcB
    have heNe : eNorm ≠ 0 := ne_of_gt he
    have hbNe : bNorm ≠ 0 := ne_of_gt hb
    have hProd : cE * cB * bNorm = eNorm := by
      unfold continuumWaveSpeedSq at hWave
      rw [div_div_eq_mul_div, div_eq_one_iff_eq heNe] at hWave
      linarith
    dsimp only [gContSq]
    rw [mul_pow, hBal]
    field_simp [hcENe, hcBNe, heNe, hbNe]
    linear_combination -(v0 ^ 2 * nPlaq * mR) * hProd
  have hDdZd : ∀ (d : ℕ), 3 ≤ d → ∀ cE cB m3 m4 gLatDd gLatZd : ℝ,
      0 < cE → 0 < cB → 0 < m3 → 0 < m4 →
      continuumWaveSpeedSq cE cB (dLatticeElectricNorm d) (dLatticeMagneticNorm d) = 1 →
      gLatDd ^ 2 = (cB / cE) * (4 * ((d : ℝ) - 2)) * m3 →
      gLatZd ^ 2 = (2 * ((d : ℝ) - 1)) * m4 →
      let gContDd := (dLatticePrimitiveVol d / (cB * dLatticeMagneticNorm d)) * gLatDd
      gContDd ^ 2 = ((2 : ℝ) ^ (5 - (d : ℤ)) / ((d : ℝ) - 1)) * m3 ∧
      gContDd ^ 2 / gLatZd ^ 2 = universalDdOverZdSqRatio d m3 m4 := by
    intro d hd cE cB m3 m4 gLatDd gLatZd hcE hcB hm3 hm4 hWave hBalDd hBalZd gContDd
    have hdR : (3 : ℝ) ≤ (d : ℝ) := by exact_mod_cast hd
    have hd1Pos : (0 : ℝ) < (d : ℝ) - 1 := by linarith
    have hd2Pos : (0 : ℝ) < (d : ℝ) - 2 := by linarith
    have hePos : 0 < dLatticeElectricNorm d := by unfold dLatticeElectricNorm; linarith
    have hbPos : 0 < dLatticeMagneticNorm d := by unfold dLatticeMagneticNorm; linarith
    have hStep := hCancel cE cB (dLatticeElectricNorm d) (dLatticeMagneticNorm d)
      (dLatticePrimitiveVol d) (4 * ((d : ℝ) - 2)) m3 gLatDd hcE hcB hePos hbPos hWave hBalDd
    have hVolSq : (dLatticePrimitiveVol d) ^ 2 = (2 : ℝ) ^ (2 - (d : ℤ)) := by
      unfold dLatticePrimitiveVol
      rw [← Real.rpow_natCast ((2 : ℝ) ^ (1 - (d : ℝ) / 2)) 2,
        ← Real.rpow_mul (by norm_num : (0 : ℝ) ≤ 2)]
      have hExp : (1 - (d : ℝ) / 2) * (2 : ℕ) = ((2 - (d : ℤ) : ℤ) : ℝ) := by push_cast; ring
      rw [hExp, Real.rpow_intCast]
    have hPow5 : (2 : ℝ) ^ (2 - (d : ℤ)) * 8 = (2 : ℝ) ^ (5 - (d : ℤ)) := by
      have h8 : (8 : ℝ) = (2 : ℝ) ^ (3 : ℤ) := by norm_num
      rw [h8, ← zpow_add₀ (by norm_num : (2 : ℝ) ≠ 0)]
      congr 1; omega
    have hPow4 : (2 : ℝ) ^ (5 - (d : ℤ)) = 2 * (2 : ℝ) ^ (4 - (d : ℤ)) := by
      calc
        (2 : ℝ) ^ (5 - (d : ℤ)) = (2 : ℝ) ^ ((1 : ℤ) + (4 - (d : ℤ))) := by congr 1; omega
        _ = (2 : ℝ) ^ (1 : ℤ) * (2 : ℝ) ^ (4 - (d : ℤ)) := zpow_add₀ (by norm_num) 1 (4 - (d : ℤ))
        _ = 2 * (2 : ℝ) ^ (4 - (d : ℤ)) := by norm_num
    have hDdEq : gContDd ^ 2 = ((2 : ℝ) ^ (5 - (d : ℤ)) / ((d : ℝ) - 1)) * m3 := by
      dsimp only [gContDd] at hStep ⊢
      rw [hStep, hVolSq]
      unfold dLatticeElectricNorm dLatticeMagneticNorm
      have hd1Ne : (d : ℝ) - 1 ≠ 0 := ne_of_gt hd1Pos
      have hd2Ne : (d : ℝ) - 2 ≠ 0 := ne_of_gt hd2Pos
      rw [← hPow5]
      field_simp [hd1Ne, hd2Ne]
      ring
    have hRatio : gContDd ^ 2 / gLatZd ^ 2 = universalDdOverZdSqRatio d m3 m4 := by
      rw [hDdEq, hBalZd, hPow4]
      unfold universalDdOverZdSqRatio
      have hd1Ne : (d : ℝ) - 1 ≠ 0 := ne_of_gt hd1Pos
      have hm4Ne : m4 ≠ 0 := ne_of_gt hm4
      field_simp [hd1Ne, hm4Ne]
    exact ⟨hDdEq, hRatio⟩
  have hD4D3 : ∀ m3 m4 : ℝ, 0 < m3 → 0 < m4 →
      universalDdOverZdSqRatio 4 m3 m4 = ((1 : ℝ) / 9) * (m3 / m4) ∧
      (universalDdOverZdSqRatio 4 m3 m4 < 1 ↔ m3 < 9 * m4) ∧
      (m3 ≤ 3 * m4 → universalDdOverZdSqRatio 4 m3 m4 ≤ (1 : ℝ) / 3 ∧
        universalDdOverZdSqRatio 4 m3 m4 < 1) ∧
      universalDdOverZdSqRatio 3 m3 m4 = ((1 : ℝ) / 2) * (m3 / m4) ∧
      (universalDdOverZdSqRatio 3 m3 m4 < 1 ↔ m3 < 2 * m4) := by
    intro m3 m4 _ hm4
    have h4Eq : universalDdOverZdSqRatio 4 m3 m4 = ((1 : ℝ) / 9) * (m3 / m4) := by
      unfold universalDdOverZdSqRatio
      norm_num
    have h3Eq : universalDdOverZdSqRatio 3 m3 m4 = ((1 : ℝ) / 2) * (m3 / m4) := by
      unfold universalDdOverZdSqRatio
      norm_num
    have h4Iff : universalDdOverZdSqRatio 4 m3 m4 < 1 ↔ m3 < 9 * m4 := by
      rw [h4Eq, show ((1 : ℝ) / 9) * (m3 / m4) = m3 / (9 * m4) by ring,
        div_lt_one (by positivity)]
    have h4Le : m3 ≤ 3 * m4 → universalDdOverZdSqRatio 4 m3 m4 ≤ (1 : ℝ) / 3 ∧
        universalDdOverZdSqRatio 4 m3 m4 < 1 := by
      intro hLe
      rw [h4Eq]
      have hRat : m3 / m4 ≤ 3 := (div_le_iff₀ hm4).mpr hLe
      exact ⟨by linarith, by linarith⟩
    have h3Iff : universalDdOverZdSqRatio 3 m3 m4 < 1 ↔ m3 < 2 * m4 := by
      rw [h3Eq, show ((1 : ℝ) / 2) * (m3 / m4) = m3 / (2 * m4) by ring,
        div_lt_one (by positivity)]
    exact ⟨h4Eq, h4Iff, h4Le, h3Eq, h3Iff⟩
  exact ⟨hCancel, hDdZd, hD4D3⟩

private lemma d4_delta5_gut_window_and_two_loop_l5_10 :
    ((139 : ℝ) / 100 < unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) ∧
     unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) < (140 : ℝ) / 100 ∧
     -- Strictly below reported B^2-matched D_4 finite-state cluster/single-link thresholds (1.425..2.616)
     unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) < (1425 : ℝ) / 1000 ∧
     unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) < (1721 : ℝ) / 1000 ∧
     unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) < (1924 : ℝ) / 1000 ∧
     unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) < (2449 : ℝ) / 1000 ∧
     unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) < (2616 : ℝ) / 1000 ∧
     -- Strictly above Kogut-Susskind rotor limits (SU(3) 0.606, SU(2) 1.166)
     (606 : ℝ) / 1000 < unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) ∧
     (1166 : ℝ) / 1000 < unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) ∧
     -- Honest Delta_D = 16 strong-coupling wall (4.45 < g_5^2 < 4.46, above 2.616)
     (445 : ℝ) / 100 < unifiedDTheoryCoupling 16 ((4513 : ℝ) / 100) ∧
     unifiedDTheoryCoupling 16 ((4513 : ℝ) / 100) < (446 : ℝ) / 100 ∧
     (2616 : ℝ) / 1000 < unifiedDTheoryCoupling 16 ((4513 : ℝ) / 100) ∧
     -- Honest L_5 = 10 at fixed alpha_GUT^-1 = 45.13 wall (g_5^2 ~ 2.785 > 2.616)
     (2616 : ℝ) / 1000 < unifiedDTheoryCoupling 10 ((4513 : ℝ) / 100)) ∧
    -- Pure-YM (N_f = 0, b_0 = 11) 2-loop scaling: consistent L_5 = 5 gives xi/a in (10^10, 10^11),
    -- while fixed-g_5^2 L_5 = 10 (alpha_4^-1 = 90.26) exceeds 10^19
    ((10 : ℝ) ^ 10 < Real.exp (dTheoryTwoLoopLogXi 3 (unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100)) 5) ∧
     Real.exp (dTheoryTwoLoopLogXi 3 (unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100)) 5) < (10 : ℝ) ^ 11 ∧
     (10 : ℝ) ^ 19 < Real.exp (dTheoryTwoLoopLogXi 3 ((14 : ℝ) / 10) 10) ∧
     (10 : ℝ) ^ 19 < Real.exp (dTheoryTwoLoopLogXi 3 (unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100)) 10)) := by
  have hPiLo : (31415 : ℝ) / 10000 < Real.pi := by linarith [Real.pi_gt_d4]
  have hPiHi : Real.pi < (31416 : ℝ) / 10000 := by linarith [Real.pi_lt_d4]
  have hPiSqLo : ((31415 : ℝ) / 10000) ^ 2 < Real.pi ^ 2 := by nlinarith
  have hPiSqHi : Real.pi ^ 2 < ((31416 : ℝ) / 10000) ^ 2 := by nlinarith
  set g5 := unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100)
  have hg5Lo : (139 : ℝ) / 100 < g5 := by
    dsimp only [g5]; unfold unifiedDTheoryCoupling
    rw [lt_div_iff₀ (by norm_num : (0 : ℝ) < (4513 : ℝ) / 100)]
    linarith
  have hg5Hi : g5 < (140 : ℝ) / 100 := by
    dsimp only [g5]; unfold unifiedDTheoryCoupling
    rw [div_lt_iff₀ (by norm_num : (0 : ℝ) < (4513 : ℝ) / 100)]
    linarith
  have hg16Lo : (445 : ℝ) / 100 < unifiedDTheoryCoupling 16 ((4513 : ℝ) / 100) := by
    unfold unifiedDTheoryCoupling
    rw [lt_div_iff₀ (by norm_num : (0 : ℝ) < (4513 : ℝ) / 100)]
    linarith
  have hg16Hi : unifiedDTheoryCoupling 16 ((4513 : ℝ) / 100) < (446 : ℝ) / 100 := by
    unfold unifiedDTheoryCoupling
    rw [div_lt_iff₀ (by norm_num : (0 : ℝ) < (4513 : ℝ) / 100)]
    linarith
  have hg10Gt : (2616 : ℝ) / 1000 < unifiedDTheoryCoupling 10 ((4513 : ℝ) / 100) := by
    unfold unifiedDTheoryCoupling
    rw [lt_div_iff₀ (by norm_num : (0 : ℝ) < (4513 : ℝ) / 100)]
    linarith
  have hExp1 : (2718 : ℝ) / 1000 < Real.exp 1 := by
    have h9 := Real.exp_one_gt_d9
    linarith
  have hExp1Hi : Real.exp 1 < (2719 : ℝ) / 1000 := by
    have h9 := Real.exp_one_lt_d9
    linarith
  have hExp3Hi : Real.exp 3 < (50 : ℝ) := by
    have hPow : ((2719 : ℝ) / 1000) ^ 3 < (50 : ℝ) := by norm_num
    have hMono : (Real.exp 1) ^ 3 < ((2719 : ℝ) / 1000) ^ 3 :=
      pow_lt_pow_left₀ hExp1Hi (le_of_lt (Real.exp_pos 1)) (by norm_num)
    have hEq : (Real.exp 1) ^ 3 = Real.exp 3 := by
      rw [← Real.exp_nat_mul]; norm_num
    linarith
  have hExpNeg3Gt : (1 : ℝ) / 50 < Real.exp (-3) := by
    rw [Real.exp_neg, lt_inv_comm₀ (by norm_num : (0 : ℝ) < 1 / 50) (Real.exp_pos 3)]
    norm_num
    exact hExp3Hi
  have hExp4Lo : (54 : ℝ) < Real.exp 4 := by
    have hPow : (54 : ℝ) < ((2718 : ℝ) / 1000) ^ 4 := by norm_num
    have hMono : ((2718 : ℝ) / 1000) ^ 4 < (Real.exp 1) ^ 4 :=
      pow_lt_pow_left₀ hExp1 (by norm_num) (by norm_num)
    have hEq : (Real.exp 1) ^ 4 = Real.exp 4 := by
      rw [← Real.exp_nat_mul]; norm_num
    linarith
  have hExpNeg4Lt : Real.exp (-4) < (1 : ℝ) / 54 := by
    rw [Real.exp_neg, inv_lt_comm₀ (Real.exp_pos 4) (by norm_num : (0 : ℝ) < 1 / 54)]
    norm_num
    exact hExp4Lo
  have hExp5 : (110 : ℝ) < Real.exp 5 := by
    have hPow : (110 : ℝ) < ((2718 : ℝ) / 1000) ^ 5 := by norm_num
    have hMono : ((2718 : ℝ) / 1000) ^ 5 < (Real.exp 1) ^ 5 :=
      pow_lt_pow_left₀ hExp1 (by norm_num) (by norm_num)
    have hEq : (Real.exp 1) ^ 5 = Real.exp 5 := by
      rw [← Real.exp_nat_mul]; norm_num
    linarith
  have hExpNeg5 : Real.exp (-5) < (1 : ℝ) / 110 := by
    rw [Real.exp_neg, inv_lt_comm₀ (Real.exp_pos 5) (by norm_num : (0 : ℝ) < 1 / 110)]
    norm_num
    exact hExp5
  have hExp24Gt : (10 : ℝ) ^ 10 < Real.exp 24 := by
    have hPowGt : (10 : ℝ) ^ 10 < ((2718 : ℝ) / 1000) ^ 24 := by norm_num
    have hMono : ((2718 : ℝ) / 1000) ^ 24 < (Real.exp 1) ^ 24 :=
      pow_lt_pow_left₀ hExp1 (by norm_num) (by norm_num)
    have hEq : (Real.exp 1) ^ 24 = Real.exp 24 := by
      rw [← Real.exp_nat_mul]; norm_num
    linarith
  have hExp25Lt : Real.exp 25 < (10 : ℝ) ^ 11 := by
    have hPowLt : ((2719 : ℝ) / 1000) ^ 25 < (10 : ℝ) ^ 11 := by norm_num
    have hMono : (Real.exp 1) ^ 25 < ((2719 : ℝ) / 1000) ^ 25 :=
      pow_lt_pow_left₀ hExp1Hi (le_of_lt (Real.exp_pos 1)) (by norm_num)
    have hEq : (Real.exp 1) ^ 25 = Real.exp 25 := by
      rw [← Real.exp_nat_mul]; norm_num
    linarith
  have hExp44 : (10 : ℝ) ^ 19 < Real.exp 44 := by
    have hPowGt : (10 : ℝ) ^ 19 < ((2718 : ℝ) / 1000) ^ 44 := by norm_num
    have hMono : ((2718 : ℝ) / 1000) ^ 44 < (Real.exp 1) ^ 44 :=
      pow_lt_pow_left₀ hExp1 (by norm_num) (by norm_num)
    have hEq : (Real.exp 1) ^ 44 = Real.exp 44 := by
      rw [← Real.exp_nat_mul]; norm_num
    linarith
  have hL5_5_bracket :
      (10 : ℝ) ^ 10 < Real.exp (dTheoryTwoLoopLogXi 3 g5 5) ∧
      Real.exp (dTheoryTwoLoopLogXi 3 g5 5) < (10 : ℝ) ^ 11 := by
    have hPiNe : Real.pi ≠ 0 := ne_of_gt Real.pi_pos
    have hOneLoopEq : (24 * Real.pi ^ 2 * 5) / (11 * 3 * g5) =
        (2 * Real.pi * ((4513 : ℝ) / 100)) / 11 := by
      dsimp only [g5]; unfold unifiedDTheoryCoupling
      field_simp [hPiNe]
      ring
    have hArgEq : (11 * (3 : ℝ) * g5) / (48 * Real.pi ^ 2 * 5) =
        11 / (4 * Real.pi * ((4513 : ℝ) / 100)) := by
      dsimp only [g5]; unfold unifiedDTheoryCoupling
      field_simp [hPiNe]
      ring
    have hOneLo : (2577 : ℝ) / 100 < (2 * Real.pi * ((4513 : ℝ) / 100)) / 11 := by linarith
    have hOneHi : (2 * Real.pi * ((4513 : ℝ) / 100)) / 11 < (2578 : ℝ) / 100 := by linarith
    have hArgPos : 0 < 11 / (4 * Real.pi * ((4513 : ℝ) / 100)) := by positivity
    have hArgLo : Real.exp (-4) < 11 / (4 * Real.pi * ((4513 : ℝ) / 100)) := by
      have h54 : (1 : ℝ) / 54 < 11 / (4 * Real.pi * ((4513 : ℝ) / 100)) := by
        rw [div_lt_div_iff₀ (by norm_num) (by positivity)]
        linarith
      linarith
    have hArgHi : 11 / (4 * Real.pi * ((4513 : ℝ) / 100)) < Real.exp (-3) := by
      have h50 : 11 / (4 * Real.pi * ((4513 : ℝ) / 100)) < (1 : ℝ) / 50 := by
        rw [div_lt_div_iff₀ (by positivity) (by norm_num)]
        linarith
      linarith
    have hLogLo : (-4 : ℝ) < Real.log (11 / (4 * Real.pi * ((4513 : ℝ) / 100))) := by
      have hL := Real.log_lt_log (Real.exp_pos (-4)) hArgLo
      rwa [Real.log_exp] at hL
    have hLogHi : Real.log (11 / (4 * Real.pi * ((4513 : ℝ) / 100))) < (-3 : ℝ) := by
      have hL := Real.log_lt_log hArgPos hArgHi
      rwa [Real.log_exp] at hL
    have hXiLo : (24 : ℝ) < dTheoryTwoLoopLogXi 3 g5 5 := by
      unfold dTheoryTwoLoopLogXi
      rw [hOneLoopEq, hArgEq]
      nlinarith
    have hXiHi : dTheoryTwoLoopLogXi 3 g5 5 < (25 : ℝ) := by
      unfold dTheoryTwoLoopLogXi
      rw [hOneLoopEq, hArgEq]
      nlinarith
    exact ⟨lt_trans hExp24Gt (Real.exp_lt_exp.mpr hXiLo),
      lt_trans (Real.exp_lt_exp.mpr hXiHi) hExp25Lt⟩
  have hTwoLoopBand : ∀ e5Sq : ℝ, (139 : ℝ) / 100 ≤ e5Sq → e5Sq ≤ (14 : ℝ) / 10 →
      (10 : ℝ) ^ 19 < Real.exp (dTheoryTwoLoopLogXi 3 e5Sq 10) := by
    intro e5Sq hLo hHi
    have hePos : 0 < e5Sq := by linarith
    have hOneLoop : (51 : ℝ) < (24 * Real.pi ^ 2 * 10) / (11 * 3 * e5Sq) := by
      rw [lt_div_iff₀ (by positivity)]
      nlinarith
    have hArgGt : Real.exp (-5) < (11 * (3 : ℝ) * e5Sq) / (48 * Real.pi ^ 2 * 10) := by
      have h110 : (1 : ℝ) / 110 < (11 * (3 : ℝ) * e5Sq) / (48 * Real.pi ^ 2 * 10) := by
        rw [div_lt_div_iff₀ (by norm_num) (by positivity)]
        nlinarith
      linarith
    have hLogGt : (-5 : ℝ) < Real.log ((11 * (3 : ℝ) * e5Sq) / (48 * Real.pi ^ 2 * 10)) := by
      have hL := Real.log_lt_log (Real.exp_pos (-5)) hArgGt
      rwa [Real.log_exp] at hL
    have hTotal : (44 : ℝ) < dTheoryTwoLoopLogXi 3 e5Sq 10 := by
      unfold dTheoryTwoLoopLogXi
      nlinarith
    exact lt_trans hExp44 (Real.exp_lt_exp.mpr hTotal)
  exact ⟨⟨hg5Lo, hg5Hi, by linarith, by linarith, by linarith, by linarith, by linarith,
      by linarith, by linarith, hg16Lo, hg16Hi, by linarith, hg10Gt⟩,
    ⟨hL5_5_bracket.1, hL5_5_bracket.2,
      hTwoLoopBand ((14 : ℝ) / 10) (by norm_num) (le_refl _),
      hTwoLoopBand g5 (le_of_lt hg5Lo) (by linarith)⟩⟩

/--
Scope: Formalizes the exact `SU(2)` `SO(5)` `4`-state spinor quantum-link zero-gap algebra, the
universal `c_B`-invariant single-link Legendre scaling ratio across arbitrary gapped finite
quantum-link representations with finite critical response `M_R > 0`, and physical `ΔD = 5` unified
coupling containment contrasted with pure-YM (`N_f = 0, b₀ = 11`) `L₅ = 5` vs `L₅ = 10` scaling:
1. Explicit `4 × 4` Hermitian `SU(2)_L × SU(2)_R` generators `su2SpinorL, su2SpinorR` on the
   `4`-state `SO(5)` spinor `(2, 1) ⊕ (1, 2)`: exact commutators `[L_a, L_b] = i ε_{abc} L_c`,
   `[R_a, R_b] = i ε_{abc} R_c`, `[L_a, R_b] = 0`, exact Casimirs
   `E_L² = diag(3/4, 3/4, 0, 0)` and `E_R² = diag(0, 0, 3/4, 3/4)`, and the exact zero electric gap
   identity `E_L² + E_R² = (3/4) I₄` (making `(g² / 2)(E_L² + E_R²) = (3 g² / 8) I₄` a pure constant);
2. Universal `c_B`-invariant single-link Legendre scaling across arbitrary gapped finite quantum-link
   representations with finite critical response `M_R > 0` (excluding zero-gap links such as the
   `SO(5)` `4`-state spinor of Part 1): under `c_E * c_B = eNorm / bNorm` (`continuumWaveSpeedSq = 1`),
   `g_lat⁴ = (c_B / c_E) * n_p * M_R`, and `g_cont² = (v₀ / (c_B * bNorm)) * g_lat²`, `c_B` cancels
   identically yielding `(g_cont²(D_d))² / (g_c²(ℤ^d))² = universalDdOverZdSqRatio d m3 m4 = (2^{4 - d} / (d - 1)²) * (m3 / m4)`
   for every `d ≥ 3`; at `d = 4` (`D₄` vs `ℤ⁴`), the geometric prefactor is identically `1 / 9`,
   so `universalDdOverZdSqRatio 4 m3 m4 < 1 ↔ m3 < 9 * m4` (and `≤ 1 / 3` whenever `m3 ≤ 3 * m4`);
3. Exact `ΔD = 5` unified coupling bracket `1.39 < unifiedDTheoryCoupling 5 (4513 / 100) < 1.40`,
   strictly below the reported `B²`-matched `D₄` thresholds (`1.425, 1.721, 1.924, 2.449, 2.616`),
   strictly above the Kogut-Susskind rotor limits (`0.606` for `SU(3)`, `1.166` for `SU(2)`),
   contrasted against BOTH the `ΔD = 16` wall (`4.45 < g₅² < 4.46`) AND the `L₅ = 10` fixed-`α_GUT⁻¹`
   wall (`unifiedDTheoryCoupling 10 (4513 / 100) > 2.616`, exiting all five `B²`-matched `D₄`
   thresholds); plus the exact pure-YM (`N_f = 0, b₀ = 11`) 2-loop `SU(3)` contrast showing that
   consistent `L₅ = 5` at `g₅² ≈ 1.392` (`α_GUT⁻¹ = 45.13`) gives `ξ / a ∈ (10¹⁰, 10¹¹)` (`≈ 3 × 10¹⁰`),
   whereas `10¹⁹ < exp(dTheoryTwoLoopLogXi 3 g₅² 10)` is a fixed-`g₅²` pure-YM benchmark at `L₅ = 10`
   (`α₄⁻¹ = 90.26`), NOT simultaneously matched to `L₅ = 5, α_GUT⁻¹ = 45.13`.

Does not prove:
- Reaching the full `M_GUT / Λ_QCD` scale from `α_GUT⁻¹ = 45.13` at `L₅ = 5` (which requires `N_f = 6`
  fermionic QCD running with `b₀ = 7`, not doubling `L₅` from `5` to `10` in pure-YM `N_f = 0, b₀ = 11`);
- Sparse-Lanczos diagonalization of `64/125/175/256/400/625`-state multi-link clusters, explicit
  `175`-state `SU(6)` Casimir projector `P₁₇₅`, or numerical `B²`-matched cluster thresholds
  (`2.616, 1.924, 2.449, 1.425, 1.721`) and Kogut-Susskind rotor limits (`1.166, 0.606`);
- Full non-perturbative 5D lattice Monte Carlo on `D₄ × [0, L₅]` pinning the exact critical coupling
  beyond cluster mean-field theory, or a dynamical resolution of the `ΔD = 16` (`g₅² ≈ 4.455`) wall.
-/
theorem thm_smgn_nonabelian_so5_zero_gap_legendre_scaling_and_d4_gut_window :
    -- (1) Exact SU(2) SO(5) 4-state spinor quantum-link algebra and exact zero electric gap
    ((∀ a : Fin 3, (su2SpinorL a)ᴴ = su2SpinorL a ∧ (su2SpinorR a)ᴴ = su2SpinorR a) ∧
     (∀ a b : Fin 3,
        su2SpinorL a * su2SpinorL b - su2SpinorL b * su2SpinorL a =
          ∑ c : Fin 3, (Complex.I * (leviCivita3 a b c : ℂ)) • su2SpinorL c) ∧
     (∀ a b : Fin 3,
        su2SpinorR a * su2SpinorR b - su2SpinorR b * su2SpinorR a =
          ∑ c : Fin 3, (Complex.I * (leviCivita3 a b c : ℂ)) • su2SpinorR c) ∧
     (∀ a b : Fin 3,
        su2SpinorL a * su2SpinorR b = 0 ∧
        su2SpinorR b * su2SpinorL a = 0 ∧
        su2SpinorL a * su2SpinorR b - su2SpinorR b * su2SpinorL a = 0) ∧
     (su2SpinorL 0 ^ 2 + su2SpinorL 1 ^ 2 + su2SpinorL 2 ^ 2 =
        Matrix.diagonal ![(3 : ℂ) / 4, 3 / 4, 0, 0]) ∧
     (su2SpinorR 0 ^ 2 + su2SpinorR 1 ^ 2 + su2SpinorR 2 ^ 2 =
        Matrix.diagonal ![0, 0, (3 : ℂ) / 4, 3 / 4]) ∧
     ((su2SpinorL 0 ^ 2 + su2SpinorL 1 ^ 2 + su2SpinorL 2 ^ 2) +
          (su2SpinorR 0 ^ 2 + su2SpinorR 1 ^ 2 + su2SpinorR 2 ^ 2) =
        ((3 : ℂ) / 4) • (1 : Matrix (Fin 4) (Fin 4) ℂ)) ∧
     (∀ gSq : ℂ,
        (gSq / 2) • ((su2SpinorL 0 ^ 2 + su2SpinorL 1 ^ 2 + su2SpinorL 2 ^ 2) +
            (su2SpinorR 0 ^ 2 + su2SpinorR 1 ^ 2 + su2SpinorR 2 ^ 2)) =
          (3 * gSq / 8) • (1 : Matrix (Fin 4) (Fin 4) ℂ))) ∧
    -- (2) Exact universal c_B-invariant single-link Legendre scaling across gapped finite links (M_R > 0)
    ((∀ cE cB eNorm bNorm v0 nPlaq mR gLatSq : ℝ,
        0 < cE → 0 < cB → 0 < eNorm → 0 < bNorm →
        continuumWaveSpeedSq cE cB eNorm bNorm = 1 →
        gLatSq ^ 2 = (cB / cE) * nPlaq * mR →
        let gContSq := (v0 / (cB * bNorm)) * gLatSq
        gContSq ^ 2 = (v0 ^ 2 / (eNorm * bNorm)) * nPlaq * mR) ∧
     (∀ (d : ℕ), 3 ≤ d → ∀ cE cB m3 m4 gLatDd gLatZd : ℝ,
        0 < cE → 0 < cB → 0 < m3 → 0 < m4 →
        continuumWaveSpeedSq cE cB (dLatticeElectricNorm d) (dLatticeMagneticNorm d) = 1 →
        gLatDd ^ 2 = (cB / cE) * (4 * ((d : ℝ) - 2)) * m3 →
        gLatZd ^ 2 = (2 * ((d : ℝ) - 1)) * m4 →
        let gContDd := (dLatticePrimitiveVol d / (cB * dLatticeMagneticNorm d)) * gLatDd
        gContDd ^ 2 = ((2 : ℝ) ^ (5 - (d : ℤ)) / ((d : ℝ) - 1)) * m3 ∧
        gContDd ^ 2 / gLatZd ^ 2 = universalDdOverZdSqRatio d m3 m4) ∧
     (∀ m3 m4 : ℝ, 0 < m3 → 0 < m4 →
        universalDdOverZdSqRatio 4 m3 m4 = ((1 : ℝ) / 9) * (m3 / m4) ∧
        (universalDdOverZdSqRatio 4 m3 m4 < 1 ↔ m3 < 9 * m4) ∧
        (m3 ≤ 3 * m4 → universalDdOverZdSqRatio 4 m3 m4 ≤ (1 : ℝ) / 3 ∧
          universalDdOverZdSqRatio 4 m3 m4 < 1) ∧
        universalDdOverZdSqRatio 3 m3 m4 = ((1 : ℝ) / 2) * (m3 / m4) ∧
        (universalDdOverZdSqRatio 3 m3 m4 < 1 ↔ m3 < 2 * m4))) ∧
    -- (3) Exact Delta_D = 5 unified coupling containment, KS rotor & L_5 = 10/16 walls, and pure-YM L_5 = 5 vs L_5 = 10
    (((139 : ℝ) / 100 < unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) ∧
      unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) < (140 : ℝ) / 100 ∧
      unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) < (1425 : ℝ) / 1000 ∧
      unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) < (1721 : ℝ) / 1000 ∧
      unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) < (1924 : ℝ) / 1000 ∧
      unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) < (2449 : ℝ) / 1000 ∧
      unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) < (2616 : ℝ) / 1000 ∧
      (606 : ℝ) / 1000 < unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) ∧
      (1166 : ℝ) / 1000 < unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100) ∧
      (445 : ℝ) / 100 < unifiedDTheoryCoupling 16 ((4513 : ℝ) / 100) ∧
      unifiedDTheoryCoupling 16 ((4513 : ℝ) / 100) < (446 : ℝ) / 100 ∧
      (2616 : ℝ) / 1000 < unifiedDTheoryCoupling 16 ((4513 : ℝ) / 100) ∧
      (2616 : ℝ) / 1000 < unifiedDTheoryCoupling 10 ((4513 : ℝ) / 100)) ∧
     ((10 : ℝ) ^ 10 < Real.exp (dTheoryTwoLoopLogXi 3 (unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100)) 5) ∧
      Real.exp (dTheoryTwoLoopLogXi 3 (unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100)) 5) < (10 : ℝ) ^ 11 ∧
      (10 : ℝ) ^ 19 < Real.exp (dTheoryTwoLoopLogXi 3 ((14 : ℝ) / 10) 10) ∧
      (10 : ℝ) ^ 19 < Real.exp (dTheoryTwoLoopLogXi 3 (unifiedDTheoryCoupling 5 ((4513 : ℝ) / 100)) 10))) :=
  ⟨su2_spinor_so5_algebra_and_zero_gap,
    universal_single_link_legendre_scaling,
    d4_delta5_gut_window_and_two_loop_l5_10⟩

end SingleModulusGlobalMinimaSequesteringAndNonAbelianD4
end Vibe

end
