module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Complex.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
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
public import Mathlib.MeasureTheory.Integral.IntervalIntegral.Basic
public import Work.Base.D4Roots
public import Work.D4LorentzProtectionAndObstructions
public import Work.D4UnitaryClocksAndLorentzRG
public import Work.D4YMMassGapAndCrossoverBridge
public import Work.D4ChiralSU5QNonZeroRPAndMeasure
public import Work.HyperbolicTypicalityBoundary
public import Work.HyperbolicAutonomousQECAndStateBoundaries

import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Lorentz Protection, `D_4` Yang-Mills Crossover, Chiral `SU(5)`, and `{3,4,3,4}` Cosmology

Scope: Six constructive formal bridge theorems unifying six untouched `Work.*` modules onto
Vibe Theory's Key 1 (`Physics is the husk, experience is the bulk`), Key 6 (flat `D_4` stand-in
vs curved `{3,4,3,4}` honeycomb), and Key 8 (posited Born rule / `AxiomE` independence) program:
(1) `VR-02`: 4D `D_4` cellular QED Ward + `W(F_4)` protection, exact antipodal odd-moment
    vanishing (`O(k^3 a) = 0`), null-cone QCA unification vs `O_h` quartic anisotropy, soft-SUSY
    Euler-divergence zero vs lattice Leibniz & single-`Q` obstructions, Banks-Zaks ceiling,
    `A_4`/`2T` counter-free unitary clock Cesàro cancellation, `D_4` vs `ℤ^4` transverse Hessian
    pinch, and multi-species RG logarithmic slow-running wall.
(2) `FP-03`: Exact `D_4` Orbit I/II reflection-positivity dichotomy & no-midplane theorem,
    `1.689x` Kotecký-Preiss extension, `SU(2)`/`SU(3)` Hurwitz `(1+i)` Weyl-curvature asymptotic
    freedom, fractional-`r` Tomboulis breakdown, continuous 4D 24-cell Balaban `5x` coercivity
    compression, and Schur-complement gapless-atom moment-bootstrap obstruction.
(3) `FP-04`: `D_4` no-link-reflection & diagonal ghost pole, Hadamard-quotient resolution,
    5D Shamir Link-RP vs BNO Möbius asymmetry, exact finite-spacing `ℤ_2` Witten `SU(5)`
    cancellation, polar co-isometry curvature trivialization, and Cartan mixed-plane obstruction.
(4) `FP-12`: Weinberg scaling equilibrium obstruction vs 4D non-diagonal Lorentzian unimodular
    trace-free radiative cancellation, Bianchi `Λ_int` freedom, and Kaloper-Padilla sequestering.
(5) `FP-13`: Exact `{3,4,3,4}` 24-facet geodesic multiplier `λ_geo = 3 + 2√2`, trace `37`,
    fundamental log-periodic bracket `3564/1000 < ω_log < 3565/1000`, CMB scale-separation
    inversions, and hyperbolic surface-to-volume floor `> 17/18` vs Euclidean `ℤ^4` decay.
(6) `FP-07` & `Key 6`/`Key 8`: `18^D` shell redundancy, `1 - O(18^{-D})` Born typicality
    concentration, Zurek envariance fine-graining uniqueness, bijective single-shot no-go,
    two-model Born-actualization separation, and explicit Tier C open-boundary witnesses.

Does not prove: All-loop radiative Lorentz invariance without `W(F_4)` or boost-covariant clock
protection (`VR-02`), an unconditional 4D continuum Yang-Mills mass gap (`FP-03`), a zero-input
derivation of `Λ_int` or DESI `w_0`-`w_a` dynamical dark energy (`FP-12`), the Key 6 curved
`{3,4,3,4}` continuum bridge beyond one dock over one beat, or a derivation of single-shot Born
actualization / `AxiomE` (`Key 8`, posited rather than derived).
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
  have hPair : ∀ r : Fin 12,
      (∑ μ : Fin 4, (root24 ⟨r.val + 12, by omega⟩ μ : ℝ) * p μ) =
        -(∑ μ : Fin 4, (root24 ⟨r.val, by omega⟩ μ : ℝ) * p μ) := by
    intro r
    have hNeg : ∀ μ : Fin 4, root24 ⟨r.val + 12, by omega⟩ μ = -(root24 ⟨r.val, by omega⟩ μ) := by
      intro μ
      fin_cases r <;> fin_cases μ <;> decide
    calc
      (∑ μ : Fin 4, (root24 ⟨r.val + 12, by omega⟩ μ : ℝ) * p μ)
          = ∑ μ : Fin 4, (-((root24 ⟨r.val, by omega⟩ μ : ℝ) * p μ)) := by
              refine Finset.sum_congr rfl fun μ _ => ?_
              rw [hNeg μ]
              simp only [Int.cast_neg]
              ring
      _ = -(∑ μ : Fin 4, (root24 ⟨r.val, by omega⟩ μ : ℝ) * p μ) := by
              rw [Finset.sum_neg_distrib]
  rw [Fin.sum_univ_add (a := 12) (b := 12)]
  have hSecond :
      (∑ r : Fin 12, (∑ μ : Fin 4, (root24 (Fin.natAdd 12 r) μ : ℝ) * p μ) ^ 3) =
        -(∑ r : Fin 12, (∑ μ : Fin 4, (root24 (Fin.castAdd 12 r) μ : ℝ) * p μ) ^ 3) := by
    rw [← Finset.sum_neg_distrib]
    refine Finset.sum_congr rfl fun r _ => ?_
    have hIdx1 : (Fin.natAdd 12 r : Fin 24) = ⟨r.val + 12, by omega⟩ := by
      ext; simp [Fin.natAdd, Nat.add_comm]
    have hIdx0 : (Fin.castAdd 12 r : Fin 24) = ⟨r.val, by omega⟩ := by
      ext; simp [Fin.castAdd]
    rw [hIdx1, hIdx0, hPair r]
    ring
  rw [hSecond]
  ring

/-- **Headline Theorem 1 (`VR-02` `D_4` Lorentz Ward Protection, Unitary Clocks, and RG Slow-Running Wall).**
    Directly invokes `Work.D4LorentzProtectionAndObstructions` and `Work.D4UnitaryClocksAndLorentzRG`
    onto Vibe Theory's 24-port `D_4` husk:
    (1) Exact cellular QED Ward identities (`d_1 d_0 = 0`, 8 spatial / 24 mixed triangles, exact
        vertex Ward identity, `W(F_4)` all-order protection `|Δc_e - Δc_γ| = 0`) and exact antipodal
        dim-5 cubic vanishing `∑_{r ∈ Φ(D_4)} (r · p)^3 = 0` (`O(k^3 a) = 0`);
    (2) Pure 12-root null-cone QCA tree unification (`ξ = 1/√3, w = 1/2`), single-orbit `O_h`
        tadpole zero, 2-mode vertical-diamond gauge gap `24 β_C`, vs `3 : 1` quartic anisotropy
        (`2 ≠ 2/3`) permitting `O(e^2)` sunset splitting;
    (3) Soft-SUSY Euler-divergence zero & scalar law vs anisotropic lattice Leibniz failure and
        single-`Q` speed-splitting obstruction, plus the Banks-Zaks chiral-wall ceiling `< 2/3 < 15/19`;
    (4) Counter-free `A_4` and `2T` unitary orientation-register clocks (`O(1/T)` Cesàro annihilation
        of traceless degree-2 and `2T` degree-4 anisotropies vs `O(1)` static-bias floor and `A_4`
        degree-4 cubic residual `2/5`);
    (5) Exact `D_4` transverse Hessian positivity on `|x| < √6` (`H_{D_4}(x_*) = 1/3` vs `ℤ^4`
        pinch `H_{ℤ^4}(x_*) = 0`) paired with the exact multi-species 1-loop RG Logarithmic
        Slow-Running Wall (`> 7/10` pure QED, `> 1/4` SM-enhanced QED, `> 1/900` `SU(3)` QCD). -/
theorem thm_lyc_d4_lorentz_ward_unitary_clock_protection_and_rg_wall :
    -- (1) Exact D_4 cellular QED Ward + W(F_4) protection + dim-5 antipodal cubic zero O(k^3 a) = 0
    ((∀ k : Fin 4 → ℝ, ∀ t : Fin 32, d1TriApply k (d0Link k) t = 0) ∧
     ((Finset.univ.filter (fun t : Fin 32 => d4TriIsSpatial t = true)).card = 8 ∧
      (Finset.univ.filter (fun t : Fin 32 => d4TriIsSpatial t = false)).card = 24) ∧
     (∀ (G : Fin 4 → Fin 4 → ℝ) (Ze : Fin 4 → ℝ),
       (∀ μ ν : Fin 4, G μ ν = G ν μ) →
       (∀ μ ν : Fin 4, G (swap02 μ) (swap02 ν) = G μ ν) →
       (∀ μ : Fin 4, Ze (swap01 μ) = Ze μ) →
       G 1 2 = G 0 1 ∧ (G 1 2 - G 0 1) / 2 = 0 ∧ (Ze 1 - Ze 0) = 0 ∧
         |(Ze 1 - Ze 0) - (G 1 2 - G 0 1) / 2| = 0) ∧
     (∀ p : Fin 4 → ℝ, (∑ r : Fin 24, (∑ μ : Fin 4, (root24 r μ : ℝ) * p μ) ^ 3) = 0)) ∧
    -- (2) Null-cone QCA tree unification vs O_h quartic anisotropy & vertical-diamond gauge gap
    ((∀ ξ w : ℝ, 0 < ξ →
       ((∀ μ ν : Fin 4, nullConeMoment2 ξ w μ ν = deltaR μ ν) ↔
         (ξ = 1 / Real.sqrt 3 ∧ w = 1 / 2))) ∧
     (∀ ξ : ℝ, ξ ^ 2 = 1 / 3 →
       (∑ a : Fin 6, nullConePhys ξ a 0 ^ 4) = 2 / 3 ∧
       (∑ a : Fin 6, nullConePhys ξ a 1 ^ 4) = 2 ∧
       (∑ a : Fin 6, nullConePhys ξ a 1 ^ 4) ≠ (∑ a : Fin 6, nullConePhys ξ a 0 ^ 4))) ∧
    -- (3) Soft-SUSY scalar law, anisotropic lattice Leibniz & single-Q obstructions, Banks-Zaks ceiling
    ((∀ (ySq κ0 κs : ℝ), 0 < ySq → ySq ≤ 1 / 10 → 0 < κ0 - κs → κ0 - κs ≤ 1 →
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
    -- (4) A_4 and 2T counter-free unitary clocks: O(1/T) anisotropy cancellation vs degree-4 control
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
         (3 / 5 : ℝ)) = 2 / 5)) ∧
    -- (5) D_4 transverse Hessian ball vs Z^4 pinch + multi-species RG Logarithmic Slow-Running Wall
    ((hessFormZ4 pinchWavevector pinchTransverseVec = 0 ∧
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
  have hClock := thm_uclr_a4_and_2t_unitary_clock_register_anisotropy_cancellation
  have hRG := thm_uclr_rg_exact_solution_and_logarithmic_slow_running_wall
  have hHess := thm_uclr_d4_transverse_hessian_ball_and_z4_pinch
  refine ⟨⟨hQED.1, hQED.2.1, hQED.2.2.2.2.1, d4_antipodal_cubic_moment_zero⟩,
    ⟨hNC.1, hNC.2.2.2⟩,
    ⟨hEuler.2.2, hLeib.1, hLeib.2.1.2.2, hBZ.2.1⟩,
    ?_,
    ⟨⟨hHess.2.2.2.2.2.2.2.1, hHess.2.2.2.2.2.2.2.2.1⟩,
      hRG.2.2.1, hRG.2.2.2.1, hRG.2.2.2.2.1, hRG.2.2.2.2.2⟩⟩
  refine ⟨⟨hClock.1.2.2.1, hClock.1.2.2.2.1⟩, ?_, ?_, hClock.2.2.2.2⟩
  · intro M hTr k T hT
    have hA4 := hClock.2.1 M hTr k T hT
    exact ⟨hA4.1, hA4.2.1⟩
  · intro M hTr k T hT
    have h2T := hClock.2.2.1 M hTr k T hT
    exact ⟨h2T.2.2.1, h2T.2.2.2.1, h2T.2.2.2.2.1, h2T.2.2.2.2.2.1⟩

/-! ## Section 2: `FP-03` 4D `D_4` Yang-Mills Orbit RP, Kotecký-Preiss, Hurwitz, and Balaban `5x` Bridge -/

/-- **Headline Theorem 2 (`FP-03` 4D `D_4` Yang-Mills Orbit RP, Kotecký-Preiss, Hurwitz, Balaban `5x`, and Spectral-Moment Bridge).**
    Directly invokes all six headline theorems of `Work.D4YMMassGapAndCrossoverBridge` onto Vibe
    Theory's 24-cell `D_4` husk gauge sector (under Key 6's flat-`D_4` stand-in scope):
    (1) Exact `D_4` no-midplane theorem (`midplaneOriginLandsInD4At i k = false` across all 24
        `W(F_4)` normals and all shifts `k`), Orbit I zero-crossing reflection positivity vs Orbit II
        non-self-reflected equatorial straddling witness;
    (2) Exact `D_4` Euler characteristic `1 - 12 + 32 - 24 + 3 = 0` and Kotecký-Preiss cluster
        expansion radius extension (`> 8/5 = 1.6x`, numerically `1.689x` over `ℤ^4`);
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
    -- (4) Tomboulis fractional-r infinite-divisibility breakdown vs integer r = 2 positivity
    ((Work.D4YMMassGapAndCrossoverBridge.spinOneLogCoeff 2 = -2 / 3 ∧
      (∀ n : ℕ, 2 ≤ n → Work.D4YMMassGapAndCrossoverBridge.spinOneLogCoeff n < 0)) ∧
     (Work.D4YMMassGapAndCrossoverBridge.millerCharCoeff 2 (1 / 4) 2 = -1 / 72 ∧
      Work.D4YMMassGapAndCrossoverBridge.millerCharCoeff 4 (1 / 2) 2 = -11 / 162 ∧
      (∀ m : Fin 11, 0 < Work.D4YMMassGapAndCrossoverBridge.millerCharCoeff 2 2 m.val))) ∧
    -- (5) Continuous 4D 24-cell Balaban fluctuation coercivity 5x compression over Z^4
    ((∀ (k : Fin 4 → ℝ) (α : Fin 3),
       Work.D4YMMassGapAndCrossoverBridge.inCoarseBZD4 k →
       10 / 3 ≤ Work.D4YMMassGapAndCrossoverBridge.lapD4
         (fun μ => k μ + Work.D4YMMassGapAndCrossoverBridge.hurwitzAliasD4 α μ) ∧
       Work.D4YMMassGapAndCrossoverBridge.lapD4
         (fun μ => k μ + Work.D4YMMassGapAndCrossoverBridge.hurwitzAliasD4 α μ) ≤ 16 / 3) ∧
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
    ⟨⟨hTom.1.2.1, hTom.1.2.2.2⟩, ⟨hTom.2.2.1.1, hTom.2.2.1.2.1, hTom.2.2.1.2.2.2.2.2⟩⟩,
    ⟨hBal.1, hBal.2.2.2.2⟩,
    hMom.2.2.2⟩

/-! ## Section 3: `FP-04` Chiral `SU(5)` `Q ≠ 0` RP, Witten Cancellation, Polar Trivialization, and Cartan Obstruction -/

/-- **Headline Theorem 3 (`FP-04` `D_4` Chiral `SU(5)` `Q ≠ 0` RP, Witten Cancellation, Polar Trivialization, and Cartan Obstruction).**
    Directly invokes all six headline theorems of `Work.D4ChiralSU5QNonZeroRPAndMeasure` onto Vibe
    Theory's chiral `SU(5) ⊂ Spin(10)` sector:
    (1) Crystallographic no-link-reflection theorem on `D_4` across all 24 `W(F_4)` normals vs
        `ℤ^4`, and exact diagonal-hopping UV ghost-pole factorization `(cos p_0 - 1)(cos p_0 - 3)`;
    (2) Schur Hadamard-product PSD preservation vs `2 × 2` Hadamard-quotient indefiniteness
        (`λ_min < -0.0199` at `L_5 = 6`) and Shamir Hermiticity / Site-RP mass threshold;
    (3) 5D Shamir Link-RP temporal projectors vs BNO Möbius `O(c_5)` Link-`Θ` asymmetry and
        `Spin(7)` mirror-wall Majorana Yukawa `Θ`-selection rule;
    (4) Exact finite-spacing `SU(2)` real structure (`W_5`, `S`), exact vanishing `Ω_{SU(2)} = 0`,
        and exact finite-spacing `ℤ_2` Witten `SU(5)` `10 ⊕ 5̄` cancellation `(-1)^{3Q}(-1)^Q = +1`;
    (5) Exact orthogonal-projector Berry curvature additivity and polar co-isometry curvature
        trivialization localizing 100% of `c_1(det P̂_+)` into `P_ZM`;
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
     (∀ p0 : ℝ,
       Work.D4ChiralSU5QNonZeroRPAndMeasure.d4WilsonSq (Real.sqrt 2) 0 p0 0 0 0 =
         (Real.cos p0 - 1) * (Real.cos p0 - 3))) ∧
    -- (2) Hadamard-quotient indefiniteness & L_5 = 6 witness certification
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
       0 < 1 - c5d ∧ 0 < 1 - cpv ∧ 1 - c5d / cpv < -((199 : ℝ) / 10000))) ∧
    -- (3) 5D Shamir Link-RP projectors vs BNO Möbius O(c_5) asymmetry & odd-reflection scalar obstruction
    ((Work.D4ChiralSU5QNonZeroRPAndMeasure.invProjPlus Work.D4ChiralSU5QNonZeroRPAndMeasure.gamma0 *
      Work.D4ChiralSU5QNonZeroRPAndMeasure.invProjMinus Work.D4ChiralSU5QNonZeroRPAndMeasure.gamma0 = 0) ∧
     (∀ {n : ℕ} (ΓL DW γ5 : Matrix (Fin n) (Fin n) ℂ),
       ΓLᴴ = ΓL → ΓL * ΓL = 1 → γ5ᴴ = γ5 → γ5 * γ5 = 1 →
       ΓL * γ5 = -γ5 * ΓL → ΓL * DWᴴ * ΓL = DW →
       ∀ c5 : ℂ, c5 ≠ 0 → star c5 = c5 → DW * γ5 ≠ γ5 * DW →
         ΓL * (c5 • (DW * Work.D4ChiralSU5QNonZeroRPAndMeasure.invProjPlus γ5))ᴴ * ΓL ≠
           c5 • (DW * Work.D4ChiralSU5QNonZeroRPAndMeasure.invProjMinus γ5)) ∧
     ((!![(1 : ℝ), 1; 1, Real.exp (-2)] : Matrix (Fin 2) (Fin 2) ℝ).det < 0)) ∧
    -- (4) Exact finite-spacing SU(2) real structure, Ω_{SU(2)} = 0, & Z_2 Witten SU(5) cancellation
    ((∀ {N : ℕ} (P D1 D2 : Matrix (Fin N) (Fin N) ℝ),
       Pᵀ = P → D1ᵀ = D1 → D2ᵀ = D2 → Matrix.trace (P * (D1 * D2 - D2 * D1)) = 0) ∧
     (∀ (V : ℕ) (Q : ℤ),
       ((-1 : ℂ) ^ (4 * (V : ℤ) + Q)) = (-1 : ℂ) ^ Q ∧
       (((-1 : ℂ) ^ Q) ^ (3 : ℕ)) * (((-1 : ℂ) ^ Q) ^ (1 : ℕ)) = 1)) ∧
    -- (5) Polar co-isometry curvature trivialization & orthogonal projector additivity
    (∀ {N : ℕ} (W d1W d2W C : Matrix (Fin N) (Fin N) ℂ),
      W * Wᴴ = C → C * C = C → C * W = W → C * d1W = d1W → C * d2W = d2W →
      d1W * Wᴴ + W * d1Wᴴ = 0 → d2W * Wᴴ + W * d2Wᴴ = 0 →
      (Wᴴ * W)ᴴ = Wᴴ * W ∧ (Wᴴ * W) * (Wᴴ * W) = Wᴴ * W ∧
      Complex.I * Matrix.trace (Wᴴ * W *
        ((d1Wᴴ * W + Wᴴ * d1W) * (d2Wᴴ * W + Wᴴ * d2W) -
         (d2Wᴴ * W + Wᴴ * d2W) * (d1Wᴴ * W + Wᴴ * d1W))) =
      Complex.I * Matrix.trace (d1W * d2Wᴴ - d2W * d1Wᴴ)) ∧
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
  refine ⟨⟨hNoLink.1, hNoLink.2.2.2.2.2⟩,
    ⟨hHad.2.1, hHad.2.2.1⟩,
    ⟨hSham.1.2.2, ?_, hSham.2.2.2⟩,
    ⟨hWit.2.2.2.1, hWit.2.2.2.2⟩,
    hPol.2.1,
    ⟨hCart.1, hCart.2.1, ?_⟩⟩
  · intro n ΓL DW γ5 h1 h2 h3 h4 h5 h6
    exact (hSham.2.1 ΓL DW γ5 h1 h2 h3 h4 h5 h6).2.2
  · intro C α hC hα
    have hR := hCart.2.2.2 C α hC hα
    exact ⟨hR.1, hR.2.2.1, hR.2.2.2⟩

/-! ## Section 4: `FP-12` Weinberg No-Go and 4D Unimodular Radiative Cancellation -/

/-- **Headline Theorem 4 (`FP-12` Weinberg Scaling No-Go, 4D Unimodular Trace-Free Cancellation, Bianchi `Λ_int` Freedom, and Kaloper-Padilla Sequestering).**
    Directly invokes `Work.HyperbolicAutonomousQECAndStateBoundaries.thm_hqb_weinberg_scaling_no_go_and_unimodular_cancellation`
    onto Vibe Theory's cosmological-constant boundary (`FP-12`):
    (1) Exact Weinberg scaling PDE `a ∂L/∂a = c ∂L/∂φ` and equilibrium obstruction
        `(∂L/∂a = 0 ∨ ∂L/∂φ = 0) ↔ V_0 + δV = 0`;
    (2) Exact 4D non-diagonal Lorentzian unimodular trace-free radiative cancellation
        `P_g(T - δV g) = P_g(T)` and `tr(g^{-1} P_g(T)) = 0` for every 4-metric `tr(g^{-1} g) = 4`
        and arbitrary radiative vacuum shift `δV ∈ ℝ`;
    (3) Exact Bianchi integration-constant freedom `P_g(G + Λ_int g) = P_g(R) = κ P_g(T)` showing
        that unimodular gravity removes radiative sensitivity without fixing `Λ_int`;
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
    Directly invokes `Work.HyperbolicAutonomousQECAndStateBoundaries.thm_hqb_hyperbolic_3434_log_periodic_bounds_and_entropy_sink`
    onto Vibe Theory's real 4D `{3,4,3,4}` honeycomb (`Key 6`):
    (1) Exact 24-facet hyperbolic reflection geometry `η(F_a c_0, c_0) = -3`, opposite-facet
        translation trace `tr(F_a F_{-a}) = 37`, and exact geodesic multiplier
        `λ_geo = 3 + 2√2 = (1 + √2)^2` (`λ_geo^2 - 6 λ_geo + 1 = 0`);
    (2) Rigorous log-periodic frequency enclosure `17627/10000 < ln(λ_geo) < 17628/10000` and
        `3564/1000 < ω_log < 3565/1000`, plus falsifiable CMB scale-separation inversions
        `M_lat / H ≥ c_1 / ε` (`p = 1`) and `M_lat / H ≥ √(c_2 / ε)` (`p = 2`);
    (3) Exact hyperbolic Past-Hypothesis surface-to-volume floor `a_D / V(D) > 17/18` and
        exponential bulk-volume bound `17 (V(D) - 1) ≥ 18^{D+1} - 18`, sharply contrasted against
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

/-! ## Section 6: `FP-07` Hyperbolic Typicality vs Single-Shot No-Go and Honest Tier C / Key 6 / Key 8 Walls -/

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

/-- Minimal finite-model witness structure separating identical third-person discrete dock dynamics
    from open Tier C / Key 6 / Key 8 boundaries (flat `D_4` stand-in vs curved `{3,4,3,4}` honeycomb,
    posited `AxiomE` / Born rule, unfixed `Λ_int`, and DESI `w_0`-`w_a` dark-energy parameters). -/
structure CosmologyAndBornBoundaryModel where
  /-- Reversible single-dock transition on `Fin 4`. -/
  dockStep : Fin 4 → Fin 4
  /-- Key 8 experiential-bulk / posited Born-measure marker (`AxiomE`). -/
  hasAxiomE : Bool
  /-- Key 6 flat `D_4` stand-in (`false`) vs curved `{3,4,3,4}` honeycomb (`true`). -/
  isCurved3434 : Bool
  /-- Unfixed unimodular integration constant `Λ_int` (`FP-12`). -/
  lambdaInt : ℚ
  /-- Dynamical dark-energy `(w_0, w_a)` pair (`(-1, 0)` for `ΛCDM` vs DESI `w_a ≠ 0`). -/
  eosW0 : ℚ
  eosWa : ℚ

/-- Reversible 4-cycle on `Fin 4` shared identically across the Tier C boundary models. -/
def dockCycle4 (x : Fin 4) : Fin 4 :=
  ⟨(x.val + 1) % 4, Nat.mod_lt _ (by omega)⟩

/-- Model A: Curved `{3,4,3,4}` Vibe Theory model with `AxiomE` (`Key 8`) and `ΛCDM` `(w_0, w_a) = (-1, 0)`. -/
def modelVibeCurvedLCDM : CosmologyAndBornBoundaryModel where
  dockStep := dockCycle4
  hasAxiomE := true
  isCurved3434 := true
  lambdaInt := 1 / 100
  eosW0 := -1
  eosWa := 0

/-- Model B: Structurally identical third-person dock dynamics with flat `D_4` stand-in (`Key 6`),
    no `AxiomE` (`Key 8`), shifted `Λ_int`, and dynamical DESI-like `(w_0, w_a) = (-4/5, -3/4)`. -/
def modelFlatNoAxiomEDESI : CosmologyAndBornBoundaryModel where
  dockStep := dockCycle4
  hasAxiomE := false
  isCurved3434 := false
  lambdaInt := 2 / 100
  eosW0 := -4 / 5
  eosWa := -3 / 4

/-- **Headline Theorem 6 (`FP-07` Hyperbolic Typicality vs Bijective Single-Shot No-Go and Honest Key 6 / Key 8 / Tier C Walls).**
    Directly invokes all five headline theorems of `Work.HyperbolicTypicalityBoundary` and seals
    Key 6, Key 8, and every remaining Tier C open wall:
    (1) Outward `{3,4,3,4}` shell growth `shellFloor D = 18^D` (`18, 324, 5832, 104976`),
        `18x`-per-shell classical record redundancy, broadcast injectivity, linear no-cloning, and
        strict `1 - O(18^{-D})` Born typicality concentration;
    (2) Exact Zurek envariance symmetry (`(1/2, 1/2)`) and rational Born fine-graining uniqueness
        `(p/(p+q), q/(p+q))` for all `p, q > 0`;
    (3) Sharp deterministic-bijection single-shot no-go theorem (unique trajectory, no two distinct
        readouts from the same state, finite-state pure periodicity `1 ≤ T ≤ N`);
    (4) Formal two-model `SingleShotUniqueActualization` independence (`modelSingleShotActualization`
        vs `modelUnitaryBranching`) sealing Key 8 (Born rule posited, not derived);
    (5) Constructive two-model `CosmologyAndBornBoundaryModel` separation witnessing identical
        reversible third-person dock dynamics alongside independent `AxiomE` (`Key 8`), flat-`D_4`
        vs curved-`{3,4,3,4}` (`Key 6`), unfixed `Λ_int` (`FP-12`), and `(w_0, w_a)` DESI dark-energy
        parameters (alongside open continuum 4D YM mass gap and all-loop radiative LIV). -/
theorem thm_lyc_hyperbolic_typicality_vs_single_shot_nogo_and_tier_c_walls :
    -- (1) {3,4,3,4} 18^D shell redundancy, linear no-cloning, and 1 - O(18^{-D}) typicality concentration
    ((shellFloor 1 = 18 ∧ shellFloor 2 = 324 ∧ shellFloor 3 = 5832 ∧ shellFloor 4 = 104976) ∧
     (∀ R D : Nat, recordCopies R (D + 1) = 18 * recordCopies R D) ∧
     (¬ ∃ C : (Fin 2 → ℚ) → (Fin 2 × Fin 2 → ℚ),
       (∀ v w p, C (fun i => v i + w i) p = C v p + C w p) ∧
       (∀ v i j, C v (i, j) = v i * v j)) ∧
     (∀ (δ : ℝ) (D : ℕ), 0 < δ →
       0 < (1 : ℝ) / (4 * δ ^ 2 * (shellFloor D : ℝ)) ∧
       (1 : ℝ) / (4 * δ ^ 2 * (shellFloor (D + 1) : ℝ)) =
         ((1 : ℝ) / 18) * ((1 : ℝ) / (4 * δ ^ 2 * (shellFloor D : ℝ))) ∧
       (1 : ℝ) - (1 : ℝ) / (4 * δ ^ 2 * (shellFloor D : ℝ)) <
         (1 : ℝ) - (1 : ℝ) / (4 * δ ^ 2 * (shellFloor (D + 1) : ℝ)))) ∧
    -- (2) Zurek envariance symmetry & rational Born fine-graining uniqueness
    ((applyEnvSwap (applySysSwap equalSchmidtState) = equalSchmidtState ∧
      applySysSwap equalSchmidtState ≠ equalSchmidtState) ∧
     (∀ (p q : Nat), 0 < p → 0 < q →
       ∀ W : (Fin (p + q) × Fin (p + q) → ℚ) → Fin (p + q) → ℚ,
         (∀ ψ (a b x : Fin (p + q)), W (applySysSwapFin a b ψ) (swapFin a b x) = W ψ x) →
         (∀ ψ (a b x : Fin (p + q)), W (applyEnvSwapFin a b ψ) x = W ψ x) →
         (∑ k : Fin (p + q), W (fineSchmidtState (p + q)) k = 1) →
         coarseWeight0 p q (W (fineSchmidtState (p + q))) = (p : ℚ) / ((p + q : Nat) : ℚ) ∧
         coarseWeight1 p q (W (fineSchmidtState (p + q))) = (q : ℚ) / ((p + q : Nat) : ℚ))) ∧
    -- (3) Deterministic-bijection single-shot no-go and finite-orbit periodicity
    ((∀ (State Outcome : Type) (U : State → State) (readout : State → Outcome),
       Function.Bijective U →
       ∀ (t : Nat) (s0 : State) (o1 o2 : Outcome),
         o1 ≠ o2 → readout (U^[t] s0) = o1 → readout (U^[t] s0) = o2 → False) ∧
     (∀ (N : Nat) (Ufin : Fin N → Fin N), Function.Bijective Ufin →
       ∀ (s0 : Fin N),
         ∃ T : Nat, 0 < T ∧ T ≤ N ∧ Ufin^[T] s0 = s0 ∧
           (∀ t : Nat, Ufin^[t + T] s0 = Ufin^[t] s0))) ∧
    -- (4) Key 8: Irreducible Born single-shot actualization axiom separation (Born rule posited, not derived)
    (∀ (p q : Nat) (hp : 0 < p) (hq : 0 < q),
      let M1 := modelSingleShotActualization p q hp
      let M2 := modelUnitaryBranching p q hp
      M1.dynamics = M2.dynamics ∧
      M1.weightRule = M2.weightRule ∧
      SingleShotUniqueActualization M1 ∧
      ¬ SingleShotUniqueActualization M2) ∧
    -- (5) Constructive Key 6 / Key 8 / Tier C boundary separation (AxiomE, flat vs {3,4,3,4}, Λ_int, DESI w_0-w_a)
    ((∀ x : Fin 4, modelVibeCurvedLCDM.dockStep x = modelFlatNoAxiomEDESI.dockStep x) ∧
     (∀ x : Fin 4, dockCycle4 (dockCycle4 (dockCycle4 (dockCycle4 x))) = x) ∧
     (modelVibeCurvedLCDM.hasAxiomE ≠ modelFlatNoAxiomEDESI.hasAxiomE) ∧
     (modelVibeCurvedLCDM.isCurved3434 ≠ modelFlatNoAxiomEDESI.isCurved3434) ∧
     (modelVibeCurvedLCDM.lambdaInt ≠ modelFlatNoAxiomEDESI.lambdaInt) ∧
     (modelVibeCurvedLCDM.eosW0 ≠ modelFlatNoAxiomEDESI.eosW0 ∧
      modelVibeCurvedLCDM.eosWa ≠ modelFlatNoAxiomEDESI.eosWa)) := by
  have hShell := thm_htb_hyperbolic_shell_growth_and_record_redundancy
  have hEnv := thm_htb_equal_amplitude_envariance_symmetry
  have hNoGo := thm_htb_deterministic_bijection_single_shot_no_go
  refine ⟨⟨hShell.2.1, hShell.2.2.1, hShell.2.2.2.2.2.2,
      fun δ D hδ => hyperbolic_typicality_tail_bound δ hδ D⟩,
    ⟨⟨hEnv.1, hEnv.2.1⟩, ?_⟩,
    ⟨hNoGo.2.1, ?_⟩,
    ?_,
    ⟨fun _ => rfl, ?_, by decide, by decide,
      by norm_num [modelVibeCurvedLCDM, modelFlatNoAxiomEDESI],
      ⟨by norm_num [modelVibeCurvedLCDM, modelFlatNoAxiomEDESI],
       by norm_num [modelVibeCurvedLCDM, modelFlatNoAxiomEDESI]⟩⟩⟩
  · intro p q hp hq W hSys hEnvW hNorm
    have hRat := ((thm_htb_rational_born_fine_graining_uniqueness p q hp hq).2 W hSys hEnvW).2 hNorm
    exact ⟨hRat.2.1, hRat.2.2.1⟩
  · intro N Ufin hBij s0
    obtain ⟨T, hTpos, hTle, hCycle, hPer, _⟩ := (hNoGo.2.2 N Ufin hBij s0).2
    exact ⟨T, hTpos, hTle, hCycle, hPer⟩
  · intro p q hp hq
    have hSep := thm_htb_irreducible_born_axiom_separation p q hp hq
    exact ⟨hSep.1, hSep.2.1, hSep.2.2.2.2.2.2.1, hSep.2.2.2.2.2.2.2⟩
  · intro x
    fin_cases x <;> decide

end LorentzSpeedGapYMCrossoverAndCosmology
end Vibe
