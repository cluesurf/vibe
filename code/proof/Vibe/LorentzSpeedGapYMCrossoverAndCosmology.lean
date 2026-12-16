module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Rat.Defs
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Work.Base.D4Roots
public import Work.Base.LinearAlgebra
public import Work.D4LorentzProtectionAndObstructions
public import Work.D4UnitaryClocksAndLorentzRG
public import Work.D4YMMassGapAndCrossoverBridge
public import Work.D4ChiralSU5QNonZeroRPAndMeasure
public import Work.HyperbolicTypicalityBoundary
public import Work.HyperbolicAutonomousQECAndStateBoundaries

import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Lorentz Protection, `D_4` Yang-Mills Crossover, Chiral `SU(5)`, and `{3,4,3,4}` Cosmology

Scope: Six constructive bridge theorems unifying six untouched `Work.*` modules onto Vibe Theory's
Key 1 (`Physics is the husk, experience is the bulk`), Key 6 (flat `D_4` stand-in vs curved
`{3,4,3,4}` honeycomb), and Key 8 (posited Born rule) architecture:
(1) `VR-02`: `D_4` cellular QED Ward & `W(F_4)` protection, `O(k^3 a) = 0`, null-cone QCA vs `O_h`
    quartic anisotropy, soft-SUSY Euler zero vs Leibniz/single-`Q`, Banks-Zaks, `A_4`/`2T` unitary
    clocks vs static bias, `D_4` Hessian ball vs `ℤ^4` pinch, and 1-loop RG slow-running wall.
(2) `FP-03`: `D_4` Orbit I/II RP dichotomy, `1.688x` Kotecký-Preiss, Hurwitz `(1+i)` Weyl shifts,
    fractional-`r` Tomboulis/Jensen breakdown, Balaban `5x` coercivity, and Hankel obstruction.
(3) `FP-04`: `D_4` no-link-reflection & ghost pole, Hadamard quotient & Shamir `H_T`, 5D Link-RP vs
    Möbius/`Spin(7)` Yukawa, `SU(2)` real structure & `ℤ_2` Witten `SU(5)`, polar trivialization,
    and Cartan mixed-plane obstruction.
(4) `FP-12`: Weinberg scaling no-go vs 4D unimodular trace-free cancellation, `Λ_int`, sequestering.
(5) `FP-13`: `{3,4,3,4}` `λ_geo = 3+2√2`, trace `37`, `ω_log ∈ (3.564, 3.565)`, and `> 17/18` sink.
(6) `FP-07` / `Key 6` / `Key 8`: `18^D` typicality, envariance, single-shot no-go, Born separation.

Does not prove: All-loop radiative Lorentz invariance without `W(F_4)` or boost-clock protection
(`VR-02`), continuum 4D Yang-Mills mass gap (`FP-03`), non-perturbative finite-spacing chiral
`SU(5)` `Q ≠ 0` measure integrability, sign-problem absence, or infinite-volume `Spin(7)` gap
(`FP-04`), zero-input `Λ_int` or DESI `w_0`-`w_a` (`FP-12`), Key 6 curved `{3,4,3,4}` continuum
bridge beyond one dock over one beat, or derivation of Born actualization / `AxiomE` (`Key 8`).
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace LorentzSpeedGapYMCrossoverAndCosmology

open scoped Matrix BigOperators
open Work.Base.D4
open Work.D4LorentzProtectionAndObstructions
open Work.D4UnitaryClocksAndLorentzRG
open Work.HyperbolicTypicalityBoundary
open Work.HyperbolicAutonomousQECAndStateBoundaries

/-! ## Section 1: `VR-02` `D_4` Lorentz Ward Protection, Unitary Clocks, and RG Slow-Running Wall -/

/-- Exact antipodal cancellation of odd cubic momentum moments on the 24-root `D_4` stencil:
    `∑_{r ∈ Φ(D_4)} (r · p)^3 = 0` for every 4-momentum `p : Fin 4 → ℝ`, eliminating dimension-5
    linear `O(k^3 a)` Lorentz-invariance violation identically at tree level. -/
private theorem d4_antipodal_cubic_moment_zero (p : Fin 4 → ℝ) :
    (∑ r : Fin 24, (∑ μ : Fin 4, (root24 r μ : ℝ) * p μ) ^ 3) = 0 := by
  have hExpand :
      (∑ r : Fin 24, (∑ μ : Fin 4, (root24 r μ : ℝ) * p μ) ^ 3) =
        ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4,
          (((∑ r : Fin 24, root24 r μ * root24 r ν * root24 r ρ : ℤ) : ℝ)) *
            (p μ * p ν * p ρ) := by
    have hCube : ∀ r : Fin 24,
        (∑ μ : Fin 4, (root24 r μ : ℝ) * p μ) ^ 3 =
          ∑ μ : Fin 4, ∑ ν : Fin 4, ∑ ρ : Fin 4,
            ((root24 r μ * root24 r ν * root24 r ρ : ℤ) : ℝ) * (p μ * p ν * p ρ) := by
      intro r
      simp only [Fin.sum_univ_four, Int.cast_mul]
      ring
    simp_rw [hCube]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun μ _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ν _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun ρ _ => ?_
    rw [← Finset.sum_mul, Int.cast_sum]
  rw [hExpand]
  refine Finset.sum_eq_zero fun μ _ => Finset.sum_eq_zero fun ν _ => Finset.sum_eq_zero fun ρ _ => ?_
  rw [root24_moment3 μ ν ρ]
  simp

/-- **Headline Theorem 1 (`VR-02` `D_4` Lorentz Ward Protection, Unitary Clocks, and RG Slow-Running Wall).**
    Directly invokes `Work.D4LorentzProtectionAndObstructions` and `Work.D4UnitaryClocksAndLorentzRG`:
    (1) Exact cellular QED Ward identities (`d_1 d_0 = 0`, 8 spatial / 24 mixed triangles, exact
        vector and scalar vertex Ward identities, `W(F_4)` all-order protection `|Δc_e - Δc_γ| = 0`)
        and exact antipodal dim-5 cubic vanishing `∑_{r ∈ Φ(D_4)} (r · p)^3 = 0` (`O(k^3 a) = 0`);
    (2) Pure 12-root null-cone QCA tree unification (`ξ = 1/√3, w = 1/2`), single-orbit `O_h`
        tadpole zero, 2-mode vertical-diamond `24 β_C` gap, and `3 : 1` quartic anisotropy (`2 ≠ 2/3`);
    (3) Soft-SUSY Euler-divergence antiderivative/IBP identity and scalar law (`< 10^{-31}`),
        anisotropic lattice Leibniz failure, single-`Q` speed-splitting witness, and Banks-Zaks
        chiral-wall ceiling (`< 2/3 < 15/19`);
    (4) Counter-free `A_4` and `2T` unitary orientation-register clocks (`O(1/T)` Cesàro annihilation
        of traceless degree-2 and `2T` degree-4 anisotropies, `A_4` degree-4 cubic residual `2/5`,
        and explicit `O(1)` static-bias floor `biasedClock2`);
    (5) Exact `D_4` transverse Hessian positivity on `|x| < √6` (`H_{D_4}(x_*) = 1/3` vs `ℤ^4`
        pinch `H_{ℤ^4}(x_*) = 0`) paired with the exact multi-species 1-loop RG exponents and
        Logarithmic Slow-Running Wall (`> 7/10` pure QED, `> 1/4` SM-enhanced QED, `> 1/900` QCD). -/
theorem thm_lyc_d4_lorentz_ward_unitary_clock_protection_and_rg_wall :
    -- (1) Exact D_4 cellular QED Ward (d_1 d_0 = 0, counts, vertex Ward) + W(F_4) + dim-5 O(k^3 a) = 0
    ((∀ k : Fin 4 → ℝ, ∀ t : Fin 32, d1TriApply k (d0Link k) t = 0) ∧
     ((Finset.univ.filter (fun t : Fin 32 => d4TriIsSpatial t = true)).card = 8 ∧
      (Finset.univ.filter (fun t : Fin 32 => d4TriIsSpatial t = false)).card = 24) ∧
     (∀ (rPhys : Fin 12 → Fin 4 → ℝ) (w ρ : Fin 12 → ℝ) (m : ℝ) (q1 q2 : Fin 4 → ℝ),
       (∀ μ : Fin 4,
         (∑ r : Fin 12, kHat posRoot q1 q2 r * vertexVec posRoot rPhys w q1 q2 r μ) =
           diracK posRoot rPhys w q1 μ - diracK posRoot rPhys w q2 μ) ∧
       (∑ r : Fin 12, kHat posRoot q1 q2 r * vertexScl posRoot ρ q1 q2 r) =
         diracM posRoot ρ m q1 - diracM posRoot ρ m q2) ∧
     (∀ (G : Fin 4 → Fin 4 → ℝ) (Ze : Fin 4 → ℝ),
       (∀ μ ν : Fin 4, G μ ν = G ν μ) →
       (∀ μ ν : Fin 4, G (swap02 μ) (swap02 ν) = G μ ν) →
       (∀ μ : Fin 4, Ze (swap01 μ) = Ze μ) →
       G 1 2 = G 0 1 ∧ (G 1 2 - G 0 1) / 2 = 0 ∧ (Ze 1 - Ze 0) = 0 ∧
         |(Ze 1 - Ze 0) - (G 1 2 - G 0 1) / 2| = 0) ∧
     (∀ p : Fin 4 → ℝ, (∑ r : Fin 24, (∑ μ : Fin 4, (root24 r μ : ℝ) * p μ) ^ 3) = 0)) ∧
    -- (2) Null-cone QCA tree unification, O_h tadpole zero, vertical-diamond 24 β_C gap, & 3:1 anisotropy
    ((∀ ξ w : ℝ, 0 < ξ →
       ((∀ μ ν : Fin 4, nullConeMoment2 ξ w μ ν = deltaR μ ν) ↔
         (ξ = 1 / Real.sqrt 3 ∧ w = 1 / 2))) ∧
     ((∀ a : Fin 6, ∀ μ : Fin 4, ohActionOnRoot a (nullConeRoot 0) μ = nullConeRoot a μ) ∧
       ∀ (ξ w D0 : ℝ), ξ ^ 2 = 1 / 3 →
         let σ0 := -(1 / 2) * ∑ a : Fin 6, D0 * w * nullConePhys ξ a 0 ^ 2
         let σ1 := -(1 / 2) * ∑ a : Fin 6, D0 * w * nullConePhys ξ a 1 ^ 2
         σ1 - σ0 = 0) ∧
     (∀ βC : ℝ,
       verticalDiamondZeroForm βC nullConeRedundant1 =
         (24 * βC) * (∑ a : Fin 6, nullConeRedundant1 a ^ 2) ∧
       verticalDiamondZeroForm βC nullConeRedundant2 =
         (24 * βC) * (∑ a : Fin 6, nullConeRedundant2 a ^ 2)) ∧
     (∀ ξ : ℝ, ξ ^ 2 = 1 / 3 →
       (∑ a : Fin 6, nullConePhys ξ a 0 ^ 4) = 2 / 3 ∧
       (∑ a : Fin 6, nullConePhys ξ a 1 ^ 4) = 2 ∧
       (∑ a : Fin 6, nullConePhys ξ a 1 ^ 4) ≠ (∑ a : Fin 6, nullConePhys ξ a 0 ^ 4))) ∧
    -- (3) Soft-SUSY Euler-divergence identity & scalar law, Leibniz/single-Q obstructions, Banks-Zaks
    ((∀ (M : ℝ), 0 < M →
       (∀ u : ℝ, 0 < u →
         HasDerivAt (eulerAntideriv M) (1 / (u * (u + M ^ 2) ^ 2)) u ∧
         0 ≤ -eulerAntideriv M u ∧ -eulerAntideriv M u ≤ 1 / (2 * u ^ 2)) ∧
       (∀ (g g' : ℝ → ℝ) (t : ℝ), 0 < g t → HasDerivAt g (g' t) t →
         HasDerivAt (fun x => x * eulerAntideriv M (g x))
           (eulerAntideriv M (g t) + t * g' t / (g t * (g t + M ^ 2) ^ 2)) t)) ∧
     (∀ (ySq κ0 κs : ℝ), 0 < ySq → ySq ≤ 1 / 10 → 0 < κ0 - κs → κ0 - κs ≤ 1 →
       0 < gnpScalarIR ySq κ0 κs (10 ^ (-16 : ℤ)) ∧
       gnpScalarIR ySq κ0 κs (10 ^ (-16 : ℤ)) < (10 : ℝ) ^ (-31 : ℤ)) ∧
     (∀ ξ : ℝ, ξ ≠ 0 →
       let q1 : Fin 4 → ℝ := ![Real.pi / 2, 0, 0, 0]
       let qSum : Fin 4 → ℝ := fun μ => q1 μ + q1 μ
       d4DiracK ξ qSum 0 = 0 ∧
       d4DiracK ξ q1 0 + d4DiracK ξ q1 0 = 2 / ξ ∧
       d4DiracK ξ qSum 0 ≠ d4DiracK ξ q1 0 + d4DiracK ξ q1 0) ∧
     (∃ c : SingleQCouplings, 0 < c.zE ∧ 0 < c.zB ∧ 0 < c.z0 ∧ 0 < c.zS ∧
       singleQSpeedSqB0 c ≠ singleQSpeedSqA c ∧ singleQSpeedSqPsi c ≠ singleQSpeedSqA c) ∧
     (∀ nc nf a : ℝ, 2 ≤ nc → 0 < a → 13 / 4 ≤ nf / nc → gammaMass2L nc nf a ≤ 1 →
       gammaNS2L nc nf a < 2 / 3 ∧ (2 / 3 : ℝ) < 15 / 19)) ∧
    -- (4) A_4 and 2T counter-free unitary clocks: O(1/T) cancellation, degree-4 control, & O(1) bias floor
    ((a4CayleyUnitaryᴴ * a4CayleyUnitary = 1 ∧ t2CayleyUnitaryᴴ * t2CayleyUnitary = 1) ∧
     (∀ (M : Matrix (Fin 3) (Fin 3) ℝ), M 0 0 + M 1 1 + M 2 2 = 0 →
       ∀ (k : Fin 3 → ℝ) (T : ℕ), 0 < T →
         (∑ g : Fin 12, a4StressObs M k g) = 0 ∧
         normSqC (cesaroAvgC a4CayleyUnitary T (a4StressObs M k)) ≤
           2 * normSqC (a4StressObs M k) / (T : ℝ) ^ 2) ∧
     (∀ (M : Matrix (Fin 4) (Fin 4) ℝ), M 0 0 + M 1 1 + M 2 2 + M 3 3 = 0 →
       ∀ (k : Fin 4 → ℝ) (T : ℕ), 0 < T →
         (∑ i : Fin 24, t2StressObs M k i) = 0 ∧
         (∑ i : Fin 24, t2QuarticAnisoObs k i) = 0 ∧
         normSqC (cesaroAvgC t2CayleyUnitary T (t2StressObs M k)) ≤
           2 * normSqC (t2StressObs M k) / (T : ℝ) ^ 2 ∧
         normSqC (cesaroAvgC t2CayleyUnitary T (t2QuarticAnisoObs k)) ≤
           2 * normSqC (t2QuarticAnisoObs k) / (T : ℝ) ^ 2) ∧
     ((1 / 12 : ℝ) * ∑ g : Fin 12,
       (((a4Rot3 g 0 0 : ℝ) ^ 4 + (a4Rot3 g 1 0 : ℝ) ^ 4 + (a4Rot3 g 2 0 : ℝ) ^ 4) -
         (3 / 5 : ℝ)) = 2 / 5) ∧
     (∀ (ε : ℝ) (T : ℕ), 0 < T →
       (biasedClock2 ε)ᴴ * biasedClock2 ε = 1 ∧
       normSqC (cesaroAvgC (biasedClock2 ε) T anisoObs2) ≥ (2 * ε / (1 + ε ^ 2)) ^ 2)) ∧
    -- (5) D_4 transverse Hessian ball positivity vs Z^4 pinch + multi-species RG Slow-Running Wall
    ((∀ x v : Fin 4 → ℝ,
       (∑ μ : Fin 4, v μ * x μ) = 0 →
       (∑ μ : Fin 4, x μ ^ 2) < 6 →
       0 < (∑ μ : Fin 4, v μ ^ 2) →
       (1 - (∑ μ : Fin 4, x μ ^ 2) / 6) * (∑ μ : Fin 4, v μ ^ 2) ≤ hessFormD4 x v ∧
       0 < hessFormD4 x v) ∧
     (hessFormZ4 pinchWavevector pinchTransverseVec = 0 ∧
      hessFormD4 pinchWavevector pinchTransverseVec = 1 / 3) ∧
     (gamma0QED 1 / (2 * (4 / 3 : ℝ)) = 3 ∧
      gamma0SUN 3 6 / (2 * (7 : ℝ)) = 68 / 63 ∧
      gamma0Yukawa = 14 / 3) ∧
     (∀ (Llog : ℝ), 0 ≤ Llog → Llog ≤ 45 →
       let αIR : ℝ := 1 / 137
       let αUVInv : ℝ := 137 - (2 / (3 * Real.pi)) * Llog
       0 < αUVInv ∧ (αIR * αUVInv) ^ (3 : ℕ) > (7 / 10 : ℝ)) ∧
     (∀ (r : ℝ), (1 / 3 : ℝ) ≤ r → r ≤ 1 → (1 / 4 : ℝ) < r ^ (5 / 4 : ℝ)) ∧
     (∀ (r : ℝ), (1 / 30 : ℝ) ≤ r → r < 1 → (1 / 900 : ℝ) < r ^ (68 / 63 : ℝ))) := by
  have hQED := thm_dlpo_d4_cellular_qed_ward_and_wf4_all_order_protection
  have hNC := thm_dlpo_null_cone_qca_unification_tadpole_zero_and_gauge_obstruction
  have hEuler := thm_dlpo_euler_divergence_soft_susy_fermion_zero_and_scalar_law
  have hLeib := thm_dlpo_anisotropic_lattice_leibniz_and_single_q_obstruction
  have hBZ := thm_dlpo_banks_zaks_chiral_wall_ceiling
  have hCes := thm_uclr_unitary_cesaro_spectral_gap_and_trichotomy
  have hClock := thm_uclr_a4_and_2t_unitary_clock_register_anisotropy_cancellation
  have hRG := thm_uclr_rg_exact_solution_and_logarithmic_slow_running_wall
  have hHess := thm_uclr_d4_transverse_hessian_ball_and_z4_pinch
  refine ⟨⟨hQED.1, hQED.2.1, hQED.2.2.2.1, hQED.2.2.2.2.1, d4_antipodal_cubic_moment_zero⟩,
    ⟨hNC.1, hNC.2.1, hNC.2.2.1.2.2.2.2, hNC.2.2.2⟩,
    ⟨fun M hM => ⟨(hEuler.1 M hM).1, (hEuler.1 M hM).2.1⟩,
      hEuler.2.2, hLeib.1, hLeib.2.1.2.2, hBZ.2.1⟩,
    ?_,
    ⟨hHess.2.2.1,
      ⟨hHess.2.2.2.2.2.2.2.1, hHess.2.2.2.2.2.2.2.2.1⟩,
      hRG.2.2.1, hRG.2.2.2.1, hRG.2.2.2.2.1, hRG.2.2.2.2.2⟩⟩
  refine ⟨⟨hClock.1.2.2.1, hClock.1.2.2.2.1⟩, ?_, ?_, hClock.2.2.2.2, ?_⟩
  · intro M hTr k T hT
    have hA4 := hClock.2.1 M hTr k T hT
    exact ⟨hA4.1, hA4.2.1⟩
  · intro M hTr k T hT
    have h2T := hClock.2.2.1 M hTr k T hT
    exact ⟨h2T.2.2.1, h2T.2.2.2.1, h2T.2.2.2.2.1, h2T.2.2.2.2.2.1⟩
  · intro ε T hT
    have hB := hCes.2.2.2.2.1 ε T hT
    exact ⟨hB.1, hB.2.1⟩

/-! ## Section 2: `FP-03` 4D `D_4` Yang-Mills Orbit RP, Kotecký-Preiss, Hurwitz, and Balaban `5x` Bridge -/

/-- **Headline Theorem 2 (`FP-03` 4D `D_4` Yang-Mills Orbit RP, Kotecký-Preiss, Hurwitz, Balaban `5x`, and Spectral-Moment Bridge).**
    Directly invokes all six headline theorems of `Work.D4YMMassGapAndCrossoverBridge` onto Vibe
    Theory's 24-cell `D_4` husk gauge sector (under Key 6's flat-`D_4` stand-in scope):
    (1) Exact `D_4` no-midplane theorem (`midplaneOriginLandsInD4At i k = false` across all 24
        `W(F_4)` normals and all shifts `k`), Orbit I zero-crossing reflection positivity vs Orbit II
        non-self-reflected equatorial straddling witness;
    (2) Exact `D_4` Euler characteristic `1 - 12 + 32 - 24 + 3 = 0` and Kotecký-Preiss cluster
        expansion radius extension (`> 8/5 = 1.6x`, numerically `1.688x` over `ℤ^4`);
    (3) `SU(2)`/`SU(3)` Hurwitz `(1 + i)` decimation positivity preservation and Weyl-curvature
        asymptotic-freedom shifts (`1/6, 1/4, 3/8, 9/16`);
    (4) Exact Tomboulis fractional-`r` infinite-divisibility breakdown (`spinOneLogCoeff n < 0`,
        explicit negative Miller character coefficients vs `r = 2` positivity) and strict Jensen
        overlap gap;
    (5) Continuous 4D 24-cell BZ Balaban fluctuation coercivity (`lapD4 ∈ [10/3, 16/3]`, condition
        number `8/5`) achieving exact `5x` compression over `ℤ^4` (`lapZ4 ∈ [2, 16]`, condition
        number `8`);
    (6) Unconditional Schur-complement gapless-atom moment-bootstrap obstruction proving finite
        Hankel cones alone cannot forbid a `λ = 1` (`m = 0`) atom. -/
theorem thm_lyc_d4_ym_orbit_rp_kp_hurwitz_and_balaban_bridge :
    -- (1) D_4 Orbit I/II RP dichotomy, no-midplane theorem, and Orbit II straddling witness
    ((∀ (i : Fin 24) (k : ℤ),
       Work.D4YMMassGapAndCrossoverBridge.midplaneOriginLandsInD4At i k = false) ∧
     (∀ i : Fin 12, ∀ a b : Fin 24,
       Work.D4YMMassGapAndCrossoverBridge.dot4Z (root24 a) (root24 b) = 1 →
       let n := Work.D4YMMassGapAndCrossoverBridge.wf4Normal ⟨i.val, by omega⟩
       let step : ℤ := if i.val < 4 then 1 else 2
       max 0 (max (Work.D4YMMassGapAndCrossoverBridge.dot4Z (root24 a) n)
                  (Work.D4YMMassGapAndCrossoverBridge.dot4Z (root24 b) n)) -
         min 0 (min (Work.D4YMMassGapAndCrossoverBridge.dot4Z (root24 a) n)
                    (Work.D4YMMassGapAndCrossoverBridge.dot4Z (root24 b) n)) ≤ step) ∧
     ((Work.D4YMMassGapAndCrossoverBridge.nonSelfReflectedSquare 0 0 +
         Work.D4YMMassGapAndCrossoverBridge.nonSelfReflectedSquare 0 1 < 0) ∧
      (0 < Work.D4YMMassGapAndCrossoverBridge.nonSelfReflectedSquare 3 0 +
         Work.D4YMMassGapAndCrossoverBridge.nonSelfReflectedSquare 3 1) ∧
      (∀ idx : Fin 4, ∃ μ : Fin 4,
         Work.D4YMMassGapAndCrossoverBridge.reflectShort 0
           (Work.D4YMMassGapAndCrossoverBridge.nonSelfReflectedSquare 0) μ ≠
         Work.D4YMMassGapAndCrossoverBridge.nonSelfReflectedSquare idx μ))) ∧
    -- (2) Kotecký-Preiss cluster radius extension (> 8/5x over Z^4) and D_4 Euler char = 0
    (((1 : ℤ) - 12 + 32 - 24 + 3 = 0) ∧
     (936 : ℝ) / 100000 < Work.D4YMMassGapAndCrossoverBridge.kpRadiusM 21 4 (636 / 1000) ∧
     (∀ r : ℝ, 0 < r → r < 1 →
       (8 / 5 : ℝ) <
         (2 * Work.D4YMMassGapAndCrossoverBridge.kpRadiusM 21 4 (636 / 1000)) /
           Work.D4YMMassGapAndCrossoverBridge.kpRadiusM 20 6 r)) ∧
    -- (3) Hurwitz (1+i) decimation cone positivity & SU(2)/SU(3) Weyl-curvature asymptotic freedom
    ((∀ (M r n k : ℕ) (u : Fin (M + 1) → ℝ),
       (∀ m, 0 ≤ u m) → u 0 = 1 →
       ((Work.D4YMMassGapAndCrossoverBridge.decimationStep M r n)^[k] u) 0 = 1 ∧
       ∀ m, 0 ≤ ((Work.D4YMMassGapAndCrossoverBridge.decimationStep M r n)^[k] u) m) ∧
     (Work.D4YMMassGapAndCrossoverBridge.weylCurvatureShift 2 2 = 1 / 6 ∧
      Work.D4YMMassGapAndCrossoverBridge.weylCurvatureShift 2 4 = 1 / 4 ∧
      Work.D4YMMassGapAndCrossoverBridge.weylCurvatureShift 3 2 = 3 / 8 ∧
      Work.D4YMMassGapAndCrossoverBridge.weylCurvatureShift 3 4 = 9 / 16)) ∧
    -- (4) Tomboulis fractional-r infinite-divisibility breakdown, integer r = 2, & strict Jensen gap
    ((Work.D4YMMassGapAndCrossoverBridge.spinOneLogCoeff 2 = -2 / 3 ∧
      (∀ n : ℕ, 2 ≤ n → Work.D4YMMassGapAndCrossoverBridge.spinOneLogCoeff n < 0)) ∧
     (Work.D4YMMassGapAndCrossoverBridge.millerCharCoeff 2 (1 / 4) 2 = -1 / 72 ∧
      Work.D4YMMassGapAndCrossoverBridge.millerCharCoeff 4 (1 / 2) 2 = -11 / 162 ∧
      (∀ m : Fin 11, 0 < Work.D4YMMassGapAndCrossoverBridge.millerCharCoeff 2 2 m.val)) ∧
     (∀ {ι : Type} [Fintype ι] (w F : ι → ℝ) (r : ℝ),
       1 < r → (∀ i, 0 < w i) → (∑ i : ι, w i) = 1 →
       (∀ i, 0 < F i) → (∃ i j : ι, F i ≠ F j) →
       0 < (1 / r) * Real.log (∑ i : ι, w i * (F i) ^ r) - Real.log (∑ i : ι, w i * F i))) ∧
    -- (5) Continuous 4D 24-cell Balaban fluctuation coercivity 5x compression over Z^4
    ((∀ (k : Fin 4 → ℝ) (α : Fin 3),
       Work.D4YMMassGapAndCrossoverBridge.inCoarseBZD4 k →
       10 / 3 ≤ Work.D4YMMassGapAndCrossoverBridge.lapD4
         (fun μ => k μ + Work.D4YMMassGapAndCrossoverBridge.hurwitzAliasD4 α μ) ∧
       Work.D4YMMassGapAndCrossoverBridge.lapD4
         (fun μ => k μ + Work.D4YMMassGapAndCrossoverBridge.hurwitzAliasD4 α μ) ≤ 16 / 3) ∧
     (∀ (k s : Fin 4 → ℝ),
       (∀ μ : Fin 4, |k μ| ≤ Real.pi / 2) →
       (∀ μ : Fin 4, s μ = 0 ∨ s μ = Real.pi) →
       (∃ μ : Fin 4, s μ = Real.pi) →
       2 ≤ Work.D4YMMassGapAndCrossoverBridge.lapZ4 (fun μ => k μ + s μ) ∧
       Work.D4YMMassGapAndCrossoverBridge.lapZ4 (fun μ => k μ + s μ) ≤ 16) ∧
     (((16 / 3 : ℝ) / (10 / 3)) = 8 / 5 ∧
      ((16 : ℝ) / 2) = 8 ∧
      ((16 : ℝ) / 2) / ((16 / 3 : ℝ) / (10 / 3)) = 5)) ∧
    -- (6) Unconditional Schur-complement gapless-atom moment-bootstrap obstruction
    (∀ {K : ℕ} (H0 H1 : Fin K → Fin K → ℝ) (u0 u1 : Fin K → ℝ),
      (∀ i j, H0 i j = H0 j i) → (∀ i j, H1 i j = H1 j i) →
      (∀ v, 0 ≤ Work.D4YMMassGapAndCrossoverBridge.quadForm H0 v) →
      (∀ v, 0 ≤ Work.D4YMMassGapAndCrossoverBridge.quadForm H1 v) →
      (∀ v, 0 ≤ Work.D4YMMassGapAndCrossoverBridge.quadForm H0 v -
                Work.D4YMMassGapAndCrossoverBridge.quadForm H1 v) →
      (∀ i, (∑ j : Fin K, H0 i j * u0 j) = 1) →
      (∀ i, (∑ j : Fin K, H1 i j * u1 j) = 1) →
      0 < (∑ i : Fin K, u0 i) → 0 < (∑ i : Fin K, u1 i) →
      let εMax : ℝ := min (1 / (∑ i : Fin K, u0 i)) (1 / (∑ i : Fin K, u1 i))
      0 < εMax ∧
      (∀ ε : ℝ, 0 < ε → ε ≤ εMax → ∀ v : Fin K → ℝ,
        0 ≤ Work.D4YMMassGapAndCrossoverBridge.quadForm H0 v - ε * (∑ i : Fin K, v i) ^ 2 ∧
        0 ≤ Work.D4YMMassGapAndCrossoverBridge.quadForm H1 v - ε * (∑ i : Fin K, v i) ^ 2 ∧
        (Work.D4YMMassGapAndCrossoverBridge.quadForm H0 v - ε * (∑ i : Fin K, v i) ^ 2) -
          (Work.D4YMMassGapAndCrossoverBridge.quadForm H1 v - ε * (∑ i : Fin K, v i) ^ 2) =
            Work.D4YMMassGapAndCrossoverBridge.quadForm H0 v -
            Work.D4YMMassGapAndCrossoverBridge.quadForm H1 v ∧
        0 ≤ (Work.D4YMMassGapAndCrossoverBridge.quadForm H0 v - ε * (∑ i : Fin K, v i) ^ 2) -
          (Work.D4YMMassGapAndCrossoverBridge.quadForm H1 v - ε * (∑ i : Fin K, v i) ^ 2))) := by
  have hRP := Work.D4YMMassGapAndCrossoverBridge.thm_ymcb_d4_reflection_positivity_dichotomy_and_transfer_matrix
  have hKP := Work.D4YMMassGapAndCrossoverBridge.thm_ymcb_d4_vs_z4_continuum_kotecky_preiss_and_monopole_complex
  have hHur := Work.D4YMMassGapAndCrossoverBridge.thm_ymcb_hurwitz_su2_decimation_positivity_and_curvature_asymptotic_freedom
  have hTom := Work.D4YMMassGapAndCrossoverBridge.thm_ymcb_tomboulis_fractional_r_infinite_divisibility_and_overlap_obstruction
  have hBal := Work.D4YMMassGapAndCrossoverBridge.thm_ymcb_balaban_hurwitz_24cell_fluctuation_coercivity_5x
  have hMom := Work.D4YMMassGapAndCrossoverBridge.thm_ymcb_spectral_moment_gapless_atom_obstruction_and_mass_bounds
  refine ⟨⟨hRP.1, hRP.2.2.2.1,
      ⟨hRP.2.2.2.2.2.2.2.2.2.2.2.2.2.1, hRP.2.2.2.2.2.2.2.2.2.2.2.2.2.2.1,
       hRP.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2⟩⟩,
    ⟨hKP.1.2.2.2.1, hKP.2.1.1, hKP.2.1.2.2⟩,
    ⟨hHur.1, ⟨hHur.2.2.2.1.2.1, hHur.2.2.2.1.2.2.1, hHur.2.2.2.1.2.2.2.1, hHur.2.2.2.1.2.2.2.2⟩⟩,
    ⟨⟨hTom.1.2.1, hTom.1.2.2.2⟩,
      ⟨hTom.2.2.1.1, hTom.2.2.1.2.1, hTom.2.2.1.2.2.2.2.2⟩,
      hTom.2.2.2⟩,
    ⟨hBal.1, hBal.2.2.1, hBal.2.2.2.2⟩,
    hMom.2.2.2⟩

/-! ## Section 3: `FP-04` Chiral `SU(5)` `Q ≠ 0` RP, Witten Cancellation, Polar Trivialization, and Cartan Obstruction -/

/-- **Headline Theorem 3 (`FP-04` `D_4` Chiral `SU(5)` `Q ≠ 0` RP, Witten Cancellation, Polar Trivialization, and Cartan Obstruction).**
    Directly invokes all six headline theorems of `Work.D4ChiralSU5QNonZeroRPAndMeasure` onto Vibe
    Theory's chiral `SU(5) ⊂ Spin(10)` sector:
    (1) Crystallographic no-link-reflection theorem on `D_4` across all 24 `W(F_4)` normals vs
        `ℤ^4`, and exact diagonal-hopping UV ghost-pole factorization `(cos p_0 - 1)(cos p_0 - 3)`;
    (2) Exact `2 × 2` Hadamard-quotient indefiniteness (`λ_min < -0.0199` at `L_5 = 6`), Shamir
        `H_T` Hermiticity, and `ℤ^4` Site-RP mass threshold `b_0 = 1 - M_0`;
    (3) 5D Shamir Link-RP temporal projectors vs BNO Möbius `O(c_5)` Link-`Θ` asymmetry, `Spin(7)`
        mirror-wall Majorana Yukawa `Θ`-selection rule, and odd-reflection scalar obstruction;
    (4) Exact finite-spacing `SU(2)` real structure (`W_5`, `S`), exact vanishing `Ω_{SU(2)} = 0`,
        and exact finite-spacing `ℤ_2` Witten `SU(5)` `10 ⊕ 5̄` cancellation `(-1)^{3Q}(-1)^Q = +1`;
    (5) Exact orthogonal-projector Berry curvature additivity `Ω(P_1 + P_2) = Ω(P_1) + Ω(P_2)` and
        polar co-isometry curvature trivialization localizing 100% of `c_1(det P̂_+)` into `P_ZM`;
    (6) Exact Cartan mixed-plane vanishing `(d c)(δ_ω, δ_phys) = 0`, Lüscher's mixed-plane
        identity `Ω(δ_ω, δ_phys) = -i Tr(X_ω dP)`, and `SU(5)` `T(R)`-mixing law `-2/3` at `α = -1/11`. -/
theorem thm_lyc_d4_chiral_su5_qnonzero_rp_witten_and_polar_trivialization :
    -- (1) D_4 crystallographic no-link-reflection & diagonal-hopping ghost pole (cos p_0 - 1)(cos p_0 - 3)
    ((∀ (k : Fin 24) (c : ℝ),
       Work.D4ChiralSU5QNonZeroRPAndMeasure.reflectsOriginIntoD4 k c →
       ∃ x : Fin 4 → ℤ,
         Work.D4ChiralSU5QNonZeroRPAndMeasure.isD4 x ∧
         Work.D4ChiralSU5QNonZeroRPAndMeasure.dotZR
           (Work.D4ChiralSU5QNonZeroRPAndMeasure.wf4Normal k) x = c) ∧
     (∀ μ : Fin 4, ∀ x : Fin 4 → ℤ, (x μ : ℝ) ≠ (1 : ℝ) / 2) ∧
     (∀ p0 : ℝ,
       Work.D4ChiralSU5QNonZeroRPAndMeasure.d4WilsonSq (Real.sqrt 2) 0 p0 0 0 0 =
         (Real.cos p0 - 1) * (Real.cos p0 - 3))) ∧
    -- (2) Hadamard-quotient indefiniteness, L_5 = 6 cert, Shamir H_T Hermiticity, & Site-RP threshold
    ((∀ c1 c2 : ℂ, 0 < ‖c2‖ → ‖c2‖ < ‖c1‖ → ‖c1‖ < 1 →
       0 < ((Work.D4ChiralSU5QNonZeroRPAndMeasure.normHerm2 c1).det).re ∧
       0 < ((Work.D4ChiralSU5QNonZeroRPAndMeasure.normHerm2 c2).det).re ∧
       ((Work.D4ChiralSU5QNonZeroRPAndMeasure.normHerm2 (c1 / c2)).det).re < 0 ∧
       ∃ v : Fin 2 → ℂ, (∑ i : Fin 2, ‖v i‖ ^ 2) = 1 ∧
         (∑ i : Fin 2, ∑ j : Fin 2,
           star (v i) * Work.D4ChiralSU5QNonZeroRPAndMeasure.normHerm2 (c1 / c2) i j * v j) =
           ((1 - ‖c1‖ / ‖c2‖ : ℝ) : ℂ) ∧ 1 - ‖c1‖ / ‖c2‖ < 0) ∧
     (∀ c5d cpv : ℝ,
       (5370 : ℝ) / 10000 ≤ c5d → c5d ≤ (5371 : ℝ) / 10000 →
       (5264 : ℝ) / 10000 ≤ cpv → cpv ≤ (5265 : ℝ) / 10000 →
       0 < 1 - c5d ∧ 0 < 1 - cpv ∧ 1 - c5d / cpv < -((199 : ℝ) / 10000)) ∧
     (∀ {n : ℕ} (γ5 DW inv2DW : Matrix (Fin n) (Fin n) ℂ),
       γ5ᴴ = γ5 → γ5 * γ5 = 1 → γ5 * DWᴴ * γ5 = DW →
       inv2DW * ((2 : ℂ) • 1 + DW) = 1 → ((2 : ℂ) • 1 + DW) * inv2DW = 1 →
       DW * inv2DW = inv2DW * DW ∧ (γ5 * DW * inv2DW)ᴴ = γ5 * DW * inv2DW) ∧
     (∀ M0 : ℝ, (M0 < 1 → 0 < 1 - M0) ∧ (M0 = 1 → 1 - M0 = 0) ∧ (1 < M0 → 1 - M0 < 0))) ∧
    -- (3) 5D Shamir Link-RP projectors vs BNO Möbius O(c_5) asymmetry, Spin(7) Yukawa rule, & scalar obs
    ((Work.Base.LA.invProjPlus Work.D4ChiralSU5QNonZeroRPAndMeasure.gamma0 *
      Work.Base.LA.invProjMinus Work.D4ChiralSU5QNonZeroRPAndMeasure.gamma0 = 0) ∧
     (∀ {n : ℕ} (ΓL DW γ5 : Matrix (Fin n) (Fin n) ℂ),
       ΓLᴴ = ΓL → ΓL * ΓL = 1 → γ5ᴴ = γ5 → γ5 * γ5 = 1 →
       ΓL * γ5 = -γ5 * ΓL → ΓL * DWᴴ * ΓL = DW →
       ∀ c5 : ℂ, c5 ≠ 0 → star c5 = c5 → DW * γ5 ≠ γ5 * DW →
         ΓL * (c5 • (DW * Work.Base.LA.invProjPlus γ5))ᴴ * ΓL ≠
           c5 • (DW * Work.Base.LA.invProjMinus γ5)) ∧
     (∀ (y : ℝ) (φt φth : ℂ), y ≠ 0 →
       ((Work.D4ChiralSU5QNonZeroRPAndMeasure.gamma0 *
           (Work.D4ChiralSU5QNonZeroRPAndMeasure.ngBlock22 (y : ℂ) φt)ᴴ *
           Work.D4ChiralSU5QNonZeroRPAndMeasure.gamma0 =
         Work.D4ChiralSU5QNonZeroRPAndMeasure.ngBlock11 (y : ℂ) φth ∧
         Work.D4ChiralSU5QNonZeroRPAndMeasure.gamma0 *
           (Work.D4ChiralSU5QNonZeroRPAndMeasure.ngBlock11 (y : ℂ) φth)ᴴ *
           Work.D4ChiralSU5QNonZeroRPAndMeasure.gamma0 =
         Work.D4ChiralSU5QNonZeroRPAndMeasure.ngBlock22 (y : ℂ) φt) ↔ φth = -φt) ∧
       ((Work.D4ChiralSU5QNonZeroRPAndMeasure.gamma0 *
           (Work.D4ChiralSU5QNonZeroRPAndMeasure.ngBlock22 ((y : ℂ) * Complex.I) φt)ᴴ *
           Work.D4ChiralSU5QNonZeroRPAndMeasure.gamma0 =
         Work.D4ChiralSU5QNonZeroRPAndMeasure.ngBlock11 ((y : ℂ) * Complex.I) φth ∧
         Work.D4ChiralSU5QNonZeroRPAndMeasure.gamma0 *
           (Work.D4ChiralSU5QNonZeroRPAndMeasure.ngBlock11 ((y : ℂ) * Complex.I) φth)ᴴ *
           Work.D4ChiralSU5QNonZeroRPAndMeasure.gamma0 =
         Work.D4ChiralSU5QNonZeroRPAndMeasure.ngBlock22 ((y : ℂ) * Complex.I) φt) ↔ φth = φt)) ∧
     ((!![(1 : ℝ), 1; 1, Real.exp (-2)] : Matrix (Fin 2) (Fin 2) ℝ).det < 0)) ∧
    -- (4) Exact finite-spacing SU(2) real structure (W_5, S), Ω_{SU(2)} = 0, & Z_2 Witten SU(5)
    ((Work.D4ChiralSU5QNonZeroRPAndMeasure.realStructW5.map star =
        Work.D4ChiralSU5QNonZeroRPAndMeasure.realStructW5 ∧
      Work.D4ChiralSU5QNonZeroRPAndMeasure.realStructW5ᵀ =
        Work.D4ChiralSU5QNonZeroRPAndMeasure.realStructW5 ∧
      Work.D4ChiralSU5QNonZeroRPAndMeasure.realStructW5 *
        Work.D4ChiralSU5QNonZeroRPAndMeasure.realStructW5 = 1 ∧
      Work.D4ChiralSU5QNonZeroRPAndMeasure.realifySᴴ *
        Work.D4ChiralSU5QNonZeroRPAndMeasure.realifyS = 1) ∧
     (∀ {N : ℕ} (W S H : Matrix (Fin N) (Fin N) ℂ),
       Wᴴ = W → S * W = S.map star → Hᴴ = H → W * H.map star * W = H →
       (S * H * Sᴴ).map star = S * H * Sᴴ ∧ (S * H * Sᴴ)ᵀ = S * H * Sᴴ) ∧
     (∀ {N : ℕ} (P D1 D2 : Matrix (Fin N) (Fin N) ℝ),
       Pᵀ = P → D1ᵀ = D1 → D2ᵀ = D2 → Matrix.trace (P * (D1 * D2 - D2 * D1)) = 0) ∧
     (∀ (V : ℕ) (Q : ℤ),
       ((-1 : ℂ) ^ (4 * (V : ℤ) + Q)) = (-1 : ℂ) ^ Q ∧
       (((-1 : ℂ) ^ Q) ^ (3 : ℕ)) * (((-1 : ℂ) ^ Q) ^ (1 : ℕ)) = 1)) ∧
    -- (5) Orthogonal projector curvature additivity & polar co-isometry curvature trivialization
    ((∀ {N : ℕ} (P1 P2 d1P1 d2P1 d1P2 d2P2 : Matrix (Fin N) (Fin N) ℂ),
       P1 * P1 = P1 → P2 * P2 = P2 → P1 * P2 = 0 → P2 * P1 = 0 →
       d1P1 = P1 * d1P1 + d1P1 * P1 → d2P1 = P1 * d2P1 + d2P1 * P1 →
       d1P2 = P2 * d1P2 + d1P2 * P2 → d2P2 = P2 * d2P2 + d2P2 * P2 →
       d1P1 * P2 + P1 * d1P2 = 0 → d2P1 * P2 + P1 * d2P2 = 0 →
       d1P2 * P1 + P2 * d1P1 = 0 → d2P2 * P1 + P2 * d2P1 = 0 →
       Complex.I * Matrix.trace ((P1 + P2) * ((d1P1 + d1P2) * (d2P1 + d2P2) -
         (d2P1 + d2P2) * (d1P1 + d1P2))) =
       Complex.I * Matrix.trace (P1 * (d1P1 * d2P1 - d2P1 * d1P1)) +
         Complex.I * Matrix.trace (P2 * (d1P2 * d2P2 - d2P2 * d1P2))) ∧
     (∀ {N : ℕ} (W d1W d2W C : Matrix (Fin N) (Fin N) ℂ),
       W * Wᴴ = C → C * C = C → C * W = W → C * d1W = d1W → C * d2W = d2W →
       d1W * Wᴴ + W * d1Wᴴ = 0 → d2W * Wᴴ + W * d2Wᴴ = 0 →
       (Wᴴ * W)ᴴ = Wᴴ * W ∧ (Wᴴ * W) * (Wᴴ * W) = Wᴴ * W ∧
       Complex.I * Matrix.trace (Wᴴ * W *
         ((d1Wᴴ * W + Wᴴ * d1W) * (d2Wᴴ * W + Wᴴ * d2W) -
          (d2Wᴴ * W + Wᴴ * d2W) * (d1Wᴴ * W + Wᴴ * d1W))) =
       Complex.I * Matrix.trace (d1W * d2Wᴴ - d2W * d1Wᴴ))) ∧
    -- (6) Cartan mixed-plane vanishing, Lüscher identity, & SU(5) T(R)-mixing ratio (-2/3 at α = -1/11)
    ((∀ (dω_cphys dphys_cω c_comm : ℂ),
       dω_cphys - c_comm = 0 → dphys_cω = 0 → dω_cphys - dphys_cω - c_comm = 0) ∧
     (∀ {N : ℕ} (P dP Xω : Matrix (Fin N) (Fin N) ℂ),
       P * P = P → dP = P * dP + dP * P →
       Complex.I * Matrix.trace (P * ((Xω * P - P * Xω) * dP - dP * (Xω * P - P * Xω))) =
         -Complex.I * Matrix.trace (Xω * dP)) ∧
     (∀ (C α : ℝ), C ≠ 0 → α ≠ 1 →
       ((1 + 3 * α) * C) / ((-1 + α) * C) = (1 + 3 * α) / (-1 + α) ∧
       (((1 + 3 * α) * C) + ((-1 + α) * C) = 0 ↔ α = 0) ∧
       ((1 + 3 * (-((1 : ℝ) / 11))) / (-1 + (-((1 : ℝ) / 11))) = -((2 : ℝ) / 3)))) := by
  have hNoLink := Work.D4ChiralSU5QNonZeroRPAndMeasure.thm_csrm_d4_no_link_reflection_and_diagonal_ghost_pole
  have hHad := Work.D4ChiralSU5QNonZeroRPAndMeasure.thm_csrm_hadamard_quotient_pv_and_overlap_rp_obstruction
  have hSham := Work.D4ChiralSU5QNonZeroRPAndMeasure.thm_csrm_5d_shamir_link_rp_mobius_asymmetry_and_spin7_yukawa_selection
  have hWit := Work.D4ChiralSU5QNonZeroRPAndMeasure.thm_csrm_su2_real_structure_and_exact_z2_witten_su5_cancellation
  have hPol := Work.D4ChiralSU5QNonZeroRPAndMeasure.thm_csrm_orthogonal_projector_additivity_and_polar_coisometry_trivialization
  have hCart := Work.D4ChiralSU5QNonZeroRPAndMeasure.thm_csrm_mixed_plane_cartan_counterterm_obstruction
  refine ⟨⟨hNoLink.1, hNoLink.2.1, hNoLink.2.2.2.2.2⟩,
    ⟨hHad.2.1, hHad.2.2.1, hHad.2.2.2.1, hHad.2.2.2.2.2⟩,
    ⟨hSham.1.2.2, ?_, hSham.2.2.1, hSham.2.2.2⟩,
    ⟨⟨hWit.1.1, hWit.1.2.1, hWit.1.2.2.1, hWit.1.2.2.2.1⟩,
      hWit.2.2.1, hWit.2.2.2.1, hWit.2.2.2.2⟩,
    ⟨hPol.1, hPol.2.1⟩,
    ⟨hCart.1, hCart.2.1, ?_⟩⟩
  · intro n ΓL DW γ5 h1 h2 h3 h4 h5 h6
    exact (hSham.2.1 ΓL DW γ5 h1 h2 h3 h4 h5 h6).2.2
  · intro C α hC hα
    have hR := hCart.2.2.2 C α hC hα
    exact ⟨hR.1, hR.2.2.1, hR.2.2.2⟩

/-! ## Section 4: `FP-12` Weinberg No-Go and 4D Unimodular Radiative Cancellation -/

/-- **Headline Theorem 4 (`FP-12` Weinberg Scaling No-Go, 4D Unimodular Trace-Free Cancellation, Bianchi `Λ_int` Freedom, and Kaloper-Padilla Sequestering).**
    Directly invokes `Work.HyperbolicAutonomousQECAndStateBoundaries.thm_hqb_weinberg_scaling_no_go_and_unimodular_cancellation`:
    (1) Exact Weinberg scaling PDE `a ∂L/∂a = c ∂L/∂φ` and equilibrium obstruction
        `(∂L/∂a = 0 ∨ ∂L/∂φ = 0) ↔ V_0 + δV = 0`;
    (2) Exact 4D non-diagonal Lorentzian unimodular trace-free radiative cancellation
        `P_g(T - δV g) = P_g(T)` and `tr(g^{-1} P_g(T)) = 0` for every 4-metric `tr(g^{-1} g) = 4`;
    (3) Exact Bianchi integration-constant freedom `P_g(G + Λ_int g) = P_g(R) = κ P_g(T)`;
    (4) Exact finite-4-volume Kaloper-Padilla global sequestering identity
        `(Λ_bare + δV) - (1/4) ⟨T_loc⟩ = 0`. -/
theorem thm_lyc_weinberg_nogo_and_4d_unimodular_radiative_cancellation :
    (∀ (c v0 dv a phi : ℝ), c ≠ 0 → 0 < a →
      HasDerivAt (fun x => weinbergL c v0 dv x phi) (weinbergDLda c v0 dv a phi) a ∧
      HasDerivAt (fun p => weinbergL c v0 dv a p) (weinbergDLdphi c v0 dv a phi) phi ∧
      a * weinbergDLda c v0 dv a phi = c * weinbergDLdphi c v0 dv a phi ∧
      ((weinbergDLda c v0 dv a phi = 0 ∨ weinbergDLdphi c v0 dv a phi = 0) ↔ v0 + dv = 0)) ∧
    (∀ (g gInv T : Matrix (Fin 4) (Fin 4) ℝ) (dv : ℝ),
      Matrix.trace (gInv * g) = 4 →
      traceFree4 g gInv (T - dv • g) = traceFree4 g gInv T ∧
      Matrix.trace (gInv * traceFree4 g gInv T) = 0) ∧
    (∀ (g gInv R T : Matrix (Fin 4) (Fin 4) ℝ) (kappa lamInt : ℝ),
      Matrix.trace (gInv * g) = 4 →
      let G := R - ((1 / 2 : ℝ) * Matrix.trace (gInv * R)) • g
      traceFree4 g gInv (G + lamInt • g) = traceFree4 g gInv R ∧
      (G + lamInt • g = kappa • T → traceFree4 g gInv R = kappa • traceFree4 g gInv T)) ∧
    (∀ (lamBare dv tLocAvg : ℝ),
      lamBare = (1 / 4 : ℝ) * tLocAvg - dv →
      (lamBare + dv) - (1 / 4 : ℝ) * tLocAvg = 0) :=
  thm_hqb_weinberg_scaling_no_go_and_unimodular_cancellation

/-! ## Section 5: `FP-13` `{3,4,3,4}` CMB Log-Periodic Signature and Past-Hypothesis Entropy Sink -/

/-- **Headline Theorem 5 (`FP-13` `{3,4,3,4}` Geodesic Multiplier, CMB Log-Periodic Frequency Bracket, and Past-Hypothesis Entropy Sink).**
    Directly invokes `Work.HyperbolicAutonomousQECAndStateBoundaries.thm_hqb_hyperbolic_3434_log_periodic_bounds_and_entropy_sink`:
    (1) Exact 24-facet hyperbolic reflection geometry `η(F_a c_0, c_0) = -3`, opposite-facet
        translation trace `tr(F_a F_{-a}) = 37`, and exact geodesic multiplier
        `λ_geo = 3 + 2√2 = (1 + √2)^2` (`λ_geo^2 - 6 λ_geo + 1 = 0`);
    (2) Rigorous log-periodic frequency enclosure `17627/10000 < ln(λ_geo) < 17628/10000` and
        `3564/1000 < ω_log < 3565/1000`, plus falsifiable CMB scale-separation inversions
        `M_lat / H ≥ c_1 / ε` (`p = 1`) and `M_lat / H ≥ √(c_2 / ε)` (`p = 2`);
    (3) Exact hyperbolic Past-Hypothesis surface-to-volume floor `a_D / V(D) > 17/18` and
        exponential bulk-volume bound `17 (V(D) - 1) ≥ 18^{D+1} - 18`, contrasted against
        Euclidean `ℤ^4` surface-to-volume decay `S_4(D) / V_Euc(D) ≤ 4 / D`. -/
theorem thm_lyc_3434_cmb_log_periodic_visibility_and_past_hypothesis_sink :
    (lambdaGeo = (1 + Real.sqrt 2) ^ 2 ∧
      lambdaGeo ^ 2 - 6 * lambdaGeo + 1 = 0 ∧
      (lambdaGeo + lambdaGeo⁻¹) / 2 = 3 ∧
      minkDot facetNormalA facetNormalA = 1 ∧
      minkDot (minkReflectMatrix facetNormalA *ᵥ baseCenterC0) baseCenterC0 = -3 ∧
      Matrix.trace (minkReflectMatrix facetNormalA * minkReflectMatrix facetNormalOpp) = 37) ∧
    ((17627 / 10000 : ℝ) < Real.log lambdaGeo ∧
      Real.log lambdaGeo < (17628 / 10000 : ℝ) ∧
      (3564 / 1000 : ℝ) < omegaLog ∧
      omegaLog < (3565 / 1000 : ℝ) ∧
      (∀ (c1 c2 H Mlat eps : ℝ), 0 < c1 → 0 < c2 → 0 < H → 0 < Mlat → 0 < eps →
        (c1 * (H / Mlat) ≤ eps → c1 / eps ≤ Mlat / H) ∧
        (c2 * (H / Mlat) ^ 2 ≤ eps → Real.sqrt (c2 / eps) ≤ Mlat / H))) ∧
    ((∀ (a : ℕ → ℝ), a 0 = 1 → (∀ D, 18 * a D ≤ a (D + 1)) →
      ∀ D : ℕ, 1 ≤ D →
        17 * cumVol a D < 18 * a D ∧
        (17 / 18 : ℝ) < a D / cumVol a D ∧
        (18 : ℝ) ^ (D + 1) - 18 ≤ 17 * (cumVol a D - 1)) ∧
      (∀ D : ℕ, eucVol4 D = ∑ r ∈ Finset.range (D + 1), eucShell4 r) ∧
      (∀ D : ℕ, 1 ≤ D → eucShell4 D / eucVol4 D ≤ 4 / (D : ℝ))) :=
  thm_hqb_hyperbolic_3434_log_periodic_bounds_and_entropy_sink

/-! ## Section 6: `FP-07` Hyperbolic Typicality vs Single-Shot No-Go and Semantic Tier C / Key 6 / Key 8 Walls -/

/-- Exact rational Born typicality concentration bound on `N = 18^D` independent outward shells:
    Chebyshev tail `1 / (4 δ^2 18^D)` shrinks strictly by factor `18` per shell, while
    `1 - 1 / (4 δ^2 18^D)` increases monotonically toward `1`. -/
private theorem hyperbolic_typicality_tail_bound (δ : ℝ) (hδ : 0 < δ) (D : ℕ) :
    0 < (1 : ℝ) / (4 * δ ^ 2 * (shellFloor D : ℝ)) ∧
    (1 : ℝ) / (4 * δ ^ 2 * (shellFloor (D + 1) : ℝ)) =
      ((1 : ℝ) / 18) * ((1 : ℝ) / (4 * δ ^ 2 * (shellFloor D : ℝ))) ∧
    (1 : ℝ) - (1 : ℝ) / (4 * δ ^ 2 * (shellFloor D : ℝ)) <
      (1 : ℝ) - (1 : ℝ) / (4 * δ ^ 2 * (shellFloor (D + 1) : ℝ)) := by
  have hSFpos : (0 : ℝ) < (shellFloor D : ℝ) := by
    exact_mod_cast (Nat.pow_pos (by decide : 0 < 18) (n := D))
  have hSFsucc : (shellFloor (D + 1) : ℝ) = 18 * (shellFloor D : ℝ) := by
    unfold shellFloor
    rw [Nat.pow_succ]
    push_cast
    ring
  have hDenPos : 0 < 4 * δ ^ 2 * (shellFloor D : ℝ) := by positivity
  have hPos : 0 < (1 : ℝ) / (4 * δ ^ 2 * (shellFloor D : ℝ)) := div_pos zero_lt_one hDenPos
  have hStep : (1 : ℝ) / (4 * δ ^ 2 * (shellFloor (D + 1) : ℝ)) =
      ((1 : ℝ) / 18) * ((1 : ℝ) / (4 * δ ^ 2 * (shellFloor D : ℝ))) := by
    rw [hSFsucc]
    have hDne : (shellFloor D : ℝ) ≠ 0 := ne_of_gt hSFpos
    have hδne : δ ≠ 0 := ne_of_gt hδ
    field_simp [hDne, hδne]
  refine ⟨hPos, hStep, ?_⟩
  rw [hStep]
  linarith

/-- **Headline Theorem 6 (`FP-07` Hyperbolic Typicality vs Bijective Single-Shot No-Go and Semantic Tier C / Key 6 / Key 8 Walls).**
    Directly invokes all five headline theorems of `Work.HyperbolicTypicalityBoundary` plus genuine
    semantic boundary witnesses from `Work.HyperbolicAutonomousQECAndStateBoundaries` (zero boolean
    flags or unconstrained record fields):
    (1) Outward `{3,4,3,4}` shell growth `shellFloor D = 18^D` (`18, 324, 5832, 104976`),
        `18x`-per-shell classical record redundancy, binary & ternary broadcast injectivity, linear
        no-cloning, and strict `1 - O(18^{-D})` Born typicality concentration;
    (2) Exact Zurek envariance symmetry (`(1/2, 1/2)` uniqueness) and rational Born fine-graining
        uniqueness `(p/(p+q), q/(p+q))` for all `p, q > 0`;
    (3) Sharp deterministic-bijection single-shot no-go theorem (unique trajectory, no two distinct
        readouts from the same state, finite-state pure periodicity `1 ≤ T ≤ N`);
    (4) Formal two-model `SingleShotUniqueActualization` independence (`modelSingleShotActualization`
        vs `modelUnitaryBranching`) sealing Key 8 (Born rule posited, not derived);
    (5) Semantic Tier C / Key 6 boundary witnesses directly from `Work.*`: exact unimodular `Λ_int`
        integration-constant indistinguishability (`P_g(G + lam1 g) = P_g(G + lam2 g)` for all
        distinct `lam1 ≠ lam2`) AND strict Key 6 flat-`ℤ^4` vs curved-`{3,4,3,4}` surface-to-volume
        separation (`eucShell4 D / eucVol4 D < 17/18 < a D / cumVol a D` for all `D ≥ 5`). -/
theorem thm_lyc_hyperbolic_typicality_vs_single_shot_nogo_and_tier_c_walls :
    -- (1) {3,4,3,4} 18^D shell redundancy, broadcast injectivity, no-cloning, & 1 - O(18^{-D}) concentration
    ((shellFloor 1 = 18 ∧ shellFloor 2 = 324 ∧ shellFloor 3 = 5832 ∧ shellFloor 4 = 104976) ∧
     (∀ R D : Nat, recordCopies R (D + 1) = 18 * recordCopies R D) ∧
     (∀ R : Nat, 0 < R → Function.Injective (broadcastRecord (m := 2) R)) ∧
     (∀ R : Nat, 0 < R → Function.Injective (broadcastRecord (m := 3) R)) ∧
     (¬ ∃ C : (Fin 2 → ℚ) → (Fin 2 × Fin 2 → ℚ),
       (∀ v w p, C (fun i => v i + w i) p = C v p + C w p) ∧
       (∀ v i j, C v (i, j) = v i * v j)) ∧
     (∀ (δ : ℝ) (D : ℕ), 0 < δ →
       0 < (1 : ℝ) / (4 * δ ^ 2 * (shellFloor D : ℝ)) ∧
       (1 : ℝ) / (4 * δ ^ 2 * (shellFloor (D + 1) : ℝ)) =
         ((1 : ℝ) / 18) * ((1 : ℝ) / (4 * δ ^ 2 * (shellFloor D : ℝ))) ∧
       (1 : ℝ) - (1 : ℝ) / (4 * δ ^ 2 * (shellFloor D : ℝ)) <
         (1 : ℝ) - (1 : ℝ) / (4 * δ ^ 2 * (shellFloor (D + 1) : ℝ)))) ∧
    -- (2) Zurek envariance symmetry (1/2, 1/2) & rational Born fine-graining uniqueness
    ((applyEnvSwap (applySysSwap equalSchmidtState) = equalSchmidtState ∧
      applySysSwap equalSchmidtState ≠ equalSchmidtState ∧
      ∀ W : (Fin 2 × Fin 2 → ℚ) → Fin 2 → ℚ,
        (∀ ψ i, W (applySysSwap ψ) i = W ψ (swap2 i)) →
        (∀ ψ i, W (applyEnvSwap ψ) i = W ψ i) →
        W equalSchmidtState 0 + W equalSchmidtState 1 = 1 →
        W equalSchmidtState 0 = 1 / 2 ∧ W equalSchmidtState 1 = 1 / 2) ∧
     (∀ (p q : Nat), 0 < p → 0 < q →
       ∀ W : (Fin (p + q) × Fin (p + q) → ℚ) → Fin (p + q) → ℚ,
         (∀ ψ (a b x : Fin (p + q)), W (applySysSwapFin a b ψ) (swapFin a b x) = W ψ x) →
         (∀ ψ (a b x : Fin (p + q)), W (applyEnvSwapFin a b ψ) x = W ψ x) →
         (∑ k : Fin (p + q), W (fineSchmidtState (p + q)) k = 1) →
         coarseWeight0 p q (W (fineSchmidtState (p + q))) = (p : ℚ) / ((p + q : Nat) : ℚ) ∧
         coarseWeight1 p q (W (fineSchmidtState (p + q))) = (q : ℚ) / ((p + q : Nat) : ℚ))) ∧
    -- (3) Deterministic-bijection single-shot no-go and finite-orbit periodicity
    ((∀ (State : Type) (U : State → State), Function.Bijective U →
       ∀ (t : Nat) (s1 s2 : State), s1 = s2 → U^[t] s1 = U^[t] s2) ∧
     (∀ (State Outcome : Type) (U : State → State) (readout : State → Outcome),
       Function.Bijective U →
       ∀ (t : Nat) (s0 : State) (o1 o2 : Outcome),
         o1 ≠ o2 → readout (U^[t] s0) = o1 → readout (U^[t] s0) = o2 → False) ∧
     (∀ (N : Nat) (Ufin : Fin N → Fin N), Function.Bijective Ufin →
       ∀ (s0 : Fin N),
         ∃ T : Nat, 0 < T ∧ T ≤ N ∧ Ufin^[T] s0 = s0 ∧
           (∀ t : Nat, Ufin^[t + T] s0 = Ufin^[t] s0))) ∧
    -- (4) Key 8: Irreducible Born single-shot actualization axiom separation (Born rule posited, not derived)
    (∀ (p q : Nat) (hp : 0 < p), 0 < q →
      let M1 := modelSingleShotActualization p q hp
      let M2 := modelUnitaryBranching p q hp
      M1.dynamics = M2.dynamics ∧
      M1.weightRule = M2.weightRule ∧
      SingleShotUniqueActualization M1 ∧
      ¬ SingleShotUniqueActualization M2) ∧
    -- (5) Semantic Tier C / Key 6 boundary witnesses directly from Work.* (unfixed Λ_int & flat vs {3,4,3,4})
    ((∀ (g gInv R : Matrix (Fin 4) (Fin 4) ℝ) (lam1 lam2 : ℝ),
       Matrix.trace (gInv * g) = 4 →
       let G := R - ((1 / 2 : ℝ) * Matrix.trace (gInv * R)) • g
       traceFree4 g gInv (G + lam1 • g) = traceFree4 g gInv (G + lam2 • g)) ∧
     (∀ (a : ℕ → ℝ), a 0 = 1 → (∀ D, 18 * a D ≤ a (D + 1)) →
       ∀ D : ℕ, 5 ≤ D →
         eucShell4 D / eucVol4 D < (17 / 18 : ℝ) ∧ (17 / 18 : ℝ) < a D / cumVol a D)) := by
  have hShell := thm_htb_hyperbolic_shell_growth_and_record_redundancy
  have hEnv := thm_htb_equal_amplitude_envariance_symmetry
  have hNoGo := thm_htb_deterministic_bijection_single_shot_no_go
  have hUnim := thm_hqb_weinberg_scaling_no_go_and_unimodular_cancellation
  have hSink := thm_hqb_hyperbolic_3434_log_periodic_bounds_and_entropy_sink
  refine ⟨⟨hShell.2.1, hShell.2.2.1, hShell.2.2.2.2.1, hShell.2.2.2.2.2.1, hShell.2.2.2.2.2.2,
      fun δ D hδ => hyperbolic_typicality_tail_bound δ hδ D⟩,
    ⟨⟨hEnv.1, hEnv.2.1, fun W hS hE hN => (hEnv.2.2.1 W hS hE).2 hN⟩, ?_⟩,
    ⟨hNoGo.1, hNoGo.2.1, ?_⟩,
    ?_,
    ⟨?_, ?_⟩⟩
  · intro p q hp hq W hSys hEnvW hNorm
    have hRat := ((thm_htb_rational_born_fine_graining_uniqueness p q hp hq).2 W hSys hEnvW).2 hNorm
    exact ⟨hRat.2.1, hRat.2.2.1⟩
  · intro N Ufin hBij s0
    obtain ⟨T, hTpos, hTle, hCycle, hPer, _⟩ := (hNoGo.2.2 N Ufin hBij s0).2
    exact ⟨T, hTpos, hTle, hCycle, hPer⟩
  · intro p q hp hq
    have hSep := thm_htb_irreducible_born_axiom_separation p q hp hq
    exact ⟨hSep.1, hSep.2.1, hSep.2.2.2.2.2.2.1, hSep.2.2.2.2.2.2.2⟩
  · intro g gInv R lam1 lam2 hTr
    have h1 := (hUnim.2.2.1 g gInv R R 1 lam1 hTr).1
    have h2 := (hUnim.2.2.1 g gInv R R 1 lam2 hTr).1
    exact h1.trans h2.symm
  · intro a ha0 hGrow D hD5
    have hD1 : 1 ≤ D := by omega
    have hEuc := hSink.2.2.2.2 D hD1
    have hHyp := (hSink.2.2.1 a ha0 hGrow D hD1).2.1
    have hDReal : (5 : ℝ) ≤ (D : ℝ) := by exact_mod_cast hD5
    have hDPos : (0 : ℝ) < (D : ℝ) := by linarith
    have hFourD : (4 : ℝ) / (D : ℝ) < 17 / 18 := by
      rw [div_lt_div_iff₀ hDPos (by norm_num : (0 : ℝ) < 18)]
      linarith
    exact ⟨lt_of_le_of_lt hEuc hFourD, hHyp⟩

end LorentzSpeedGapYMCrossoverAndCosmology
end Vibe
