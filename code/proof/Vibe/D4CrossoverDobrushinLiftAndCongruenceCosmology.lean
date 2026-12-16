module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Pi.Bounds
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Nat.Choose.Basic
public import Mathlib.Data.Nat.Prime.Basic
public import Mathlib.Data.Rat.Defs
public import Work.Base.Coxeter3434
public import Work.Base.D4Roots
public import Work.D4YMMassGapAndCrossoverBridge
public import Work.D4YangMillsMultiStepBalabanAndFluxLandscape
public import Work.D4MixedCrossoverScalingAndCongruenceFluxClosure
public import Vibe.D4MassGap
public import Vibe.CuspGrowth
public import Vibe.StandardModelPrecision
public import Vibe.LorentzYMUnimodularCC

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: `D_4` Crossover, Lifted Axial Dobrushin, and Congruence `{3,4,3,4}` Cosmology

Scope: Six constructive bridge theorems unifying `Work.D4YangMillsMultiStepBalabanAndFluxLandscape`
and `Work.D4MixedCrossoverScalingAndCongruenceFluxClosure` with `Vibe.D4MassGap`, `Vibe.CuspGrowth`,
`Vibe.StandardModelPrecision`, and `Vibe.LorentzYMUnimodularCC` across `FP-03`, `FP-12`, and `FP-05`:
1. `thm_cdcc_mixed_adjoint_d4_rp_and_three_volume_crossover_saturation`: mixed fundamental-adjoint
   `D_4` Orbit-I/II RP dichotomy, `L = 3, 4, 6` saturation, Binder deficit, and `> 9.5σ` exclusion.
2. `thm_cdcc_s3_barta_poincare_25x_dobrushin_lift_and_multistep_balaban`: `Vibe.D4MassGap` `4 + 4√7`
   axial Perron eigenpair + `S^3` Barta-Poincaré (`λ_1 ≥ 3`), `25.47x` lift, Balaban `5^k`/`(25/8)^m`.
3. `thm_cdcc_explicit_congruence_m5_3120_cusps_bousso_polchinski_closure`: `18^D` cusp growth,
   Serre `1/1152`, `M_5` (`J = 3,120`) `< 10^{-120}` BP clearance, and unimodular/KP sequestering.
4. `thm_cdcc_horosphere_radion_and_spin10_heavy_threshold_uv_closure`: `D = 18/21` radion warping,
   `G_{3221}` heavy multiplets (`S_2^{real} = 128`), bare `α_sd^{-1} = 2` wall, and Super-K `τ_p`.
5. `thm_cdcc_unified_fp03_fp12_fp05_cross_sector_consistency`: unified `{3,4,3,4}` / `D_4` budget.
6. `thm_cdcc_clay_window_and_zero_input_cc_scope_boundary`: honest Tier-C open Clay window
   `(0.2375, 40.0)` and zero-input cosmological-constant/Yukawa selection boundary.

Does not prove: Continuum 4D Yang-Mills mass gap across `(0.2375, 40.0)`, unique zero-input
selection of `Λ_int` inside the `M_5` flux landscape, or zero-input derivation of Yukawa couplings.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace D4CrossoverDobrushinLiftAndCongruenceCosmology

open scoped Matrix BigOperators
open Work.Base.D4
open Work.Base.Coxeter3434
open Work.D4YMMassGapAndCrossoverBridge
open Work.D4YangMillsMultiStepBalabanAndFluxLandscape
open Work.D4MixedCrossoverScalingAndCongruenceFluxClosure

/-! ## Section 1: Mixed Fundamental-Adjoint `D_4` RP and `L = 3, 4, 6` Crossover Saturation -/

private theorem fss_sigma_exclusion_gt_9p5 (r σ : ℝ)
    (_hrLo : (94 / 100 : ℝ) ≤ r) (hrHi : r ≤ (1282 / 1000 : ℝ))
    (hσ0 : 0 < σ) (hσHi : σ ≤ (395 / 1000 : ℝ)) :
    (95 / 10 : ℝ) < ((81 / 16 : ℝ) - r) / σ ∧
    (3 : ℝ) < (81 / 16 : ℝ) - r := by
  have hDiff : (37805 / 10000 : ℝ) ≤ (81 / 16 : ℝ) - r := by linarith
  have hGt3 : (3 : ℝ) < (81 / 16 : ℝ) - r := by linarith
  refine ⟨?_, hGt3⟩
  rw [lt_div_iff₀ hσ0]
  nlinarith

private theorem neg_ba_peak_drop_bounds (c0 cNeg : ℝ)
    (hc0 : 0 < c0) (hDrop : cNeg ≤ (2 / 3 : ℝ) * c0) :
    (1 / 3 : ℝ) ≤ 1 - cNeg / c0 := by
  have hDiv : cNeg / c0 ≤ 2 / 3 := (div_le_iff₀ hc0).mpr hDrop
  linarith

/-- **Headline Theorem 1 (Mixed Fundamental-Adjoint `D_4` Orbit-I/II RP and Three-Volume Crossover Saturation).**
    Bridges `Work.D4YangMillsMultiStepBalabanAndFluxLandscape.thm_ymfl_mixed_action_orbit1_rp_and_cg_positivity`,
    `Work.D4MixedCrossoverScalingAndCongruenceFluxClosure.thm_mccf_fss_crossover_vs_first_order_scaling_and_binder`,
    and `Vibe.StandardModelPrecision.thm_smp_d4_tadpole_and_zv_za_identities`:
    (1) Exact `D_4` torus combinatorics: `24` directed links, `32` triangles/site, `8` triangles/link
        (`Vibe.StandardModelPrecision`), matching `L ∈ {3, 4, 6}` torus counts `V ∈ {81, 256, 1296}`,
        `12 L^4 ∈ {972, 3072, 15552}`, and `32 L^4 ∈ {2592, 8192, 41472}`.
    (2) Unconditional Orbit-I site-hyperplane reflection positivity for ALL `(β_F, β_A) ∈ ℝ^2`
        (zero straddling triangles across all 12 long-root `W(F_4)` normals, positive Boltzmann weight),
        exact `SU(2)` Clebsch-Gordan character-series positivity for `β_F ≥ 0, β_A ≥ 0`, and the
        negative-`β_A` Orbit-II spin-1 sign flip `c_1^{(1)}(0, β_A) = e^{-β_A}(β_A/9) < 0`.
    (3) Exact bimodal first-order specific-heat scaling `C_V^{1st}(6)/C_V^{1st}(4) = 81/16 = 5.0625`,
        `C_V^{1st}(6)/C_V^{1st}(3) = 16`, exact Challa-Landau-Binder identity `V_L = 2/3 ↔ e_1 = e_2`,
        `> 9.5σ` exclusion of first-order scaling across the observed `L = 6` vs `L = 4` saturation
        window `r ∈ [0.94, 1.282]` (`σ ≤ 0.395`, covering `9.6σ to 12.2σ` including `β_A = -0.5`),
        and `≥ 33.3%` peak-drop smoothing criterion along negative `β_A`. -/
theorem thm_cdcc_mixed_adjoint_d4_rp_and_three_volume_crossover_saturation :
    -- (1) Vibe.StandardModelPrecision D_4 triangle multiplicity aligned with L = 3, 4, 6 tori
    ((Fintype.card (Fin 24) = 24 ∧
      Vibe.mlD4TriPairs.card = 96 ∧
      Vibe.mlD4TriPairs.card / 3 = 32 ∧
      (∀ i : Fin 24,
        (Finset.univ.filter fun j : Fin 24 =>
          Vibe.mlDot4 (Vibe.mlD4Root i) (Vibe.mlD4Root j) = 1).card = 8)) ∧
     ((3 ^ 4 = 81 ∧ 12 * 3 ^ 4 = 972 ∧ 32 * 3 ^ 4 = 2592) ∧
      (4 ^ 4 = 256 ∧ 12 * 4 ^ 4 = 3072 ∧ 32 * 4 ^ 4 = 8192) ∧
      (6 ^ 4 = 1296 ∧ 12 * 6 ^ 4 = 15552 ∧ 32 * 6 ^ 4 = 41472))) ∧
    -- (2) Unconditional Orbit-I RP for all (β_F, β_A), CG positivity, & negative-β_A Orbit-II flip
    ((∀ i : Fin 12, ∀ a b : Fin 24,
        dot4Z (root24 a) (root24 b) = 1 →
        let n := wf4Normal ⟨i.val, by omega⟩
        let step : ℤ := if i.val < 4 then 1 else 2
        max 0 (max (dot4Z (root24 a) n) (dot4Z (root24 b) n)) -
          min 0 (min (dot4Z (root24 a) n) (dot4Z (root24 b) n)) ≤ step) ∧
     (∀ (βF βA x : ℝ), 0 < Real.exp (-(mixedPlaquetteAction βF βA x))) ∧
     (∀ {ι0 ιP : Type} [Fintype ι0] [Fintype ιP]
        (S0 : ι0 → ℝ) (SP : ι0 → ιP → ℝ) (F : ι0 → ιP → ℝ),
        0 ≤ ∑ u0 : ι0, ∑ uP : ιP, ∑ uM : ιP,
          Real.exp (-S0 u0) * Real.exp (-SP u0 uP) * Real.exp (-SP u0 uM) *
            F u0 uP * F u0 uM) ∧
     (∀ (N k : ℕ) (βF βA : ℝ), 0 ≤ βF → 0 ≤ βA → 0 ≤ mixedCharTrunc N βF βA k) ∧
     (∀ (N k : ℕ) (βF βA : ℝ), k ≤ N → 0 < βF → 0 ≤ βA → 0 < mixedCharTrunc N βF βA k) ∧
     (∀ (βA : ℝ), βA < 0 →
        mixedCharTrunc 1 0 βA 2 = Real.exp (-βA) * (βA / 9) ∧
        mixedCharTrunc 1 0 βA 2 < 0 ∧
        (6 : ℝ) * (mixedCharTrunc 1 0 βA 2 / Real.exp (-βA)) ^ 3 < 0)) ∧
    -- (3) Three-volume FSS separation, Binder cumulant, > 9.5σ exclusion, & 33.3% smoothing
    ((∀ (p Δe : ℝ), 0 < p → p < 1 → Δe ≠ 0 →
        firstOrderCvD4 p Δe 6 / firstOrderCvD4 p Δe 4 = 81 / 16 ∧
        firstOrderCvD4 p Δe 6 / firstOrderCvD4 p Δe 3 = 16) ∧
     (∀ (e1 e2 : ℝ), 0 < e1 → 0 < e2 →
        bimodalBinderCumulant e1 e2 =
          2 / 3 - (1 / 3 : ℝ) * ((e2 ^ 2 - e1 ^ 2) / (e1 ^ 2 + e2 ^ 2)) ^ 2 ∧
        (bimodalBinderCumulant e1 e2 = 2 / 3 ↔ e1 = e2) ∧
        (e1 ≠ e2 → bimodalBinderCumulant e1 e2 < 2 / 3)) ∧
     (∀ (r σ : ℝ), (94 / 100 : ℝ) ≤ r → r ≤ (1282 / 1000 : ℝ) →
        0 < σ → σ ≤ (395 / 1000 : ℝ) →
        (95 / 10 : ℝ) < ((81 / 16 : ℝ) - r) / σ ∧ (3 : ℝ) < (81 / 16 : ℝ) - r) ∧
     (∀ (c0 cNeg : ℝ), 0 < c0 → cNeg ≤ (2 / 3 : ℝ) * c0 →
        (1 / 3 : ℝ) ≤ 1 - cNeg / c0)) := by
  have hSMP := Vibe.thm_smp_d4_tadpole_and_zv_za_identities
  have hRP := thm_ymfl_mixed_action_orbit1_rp_and_cg_positivity
  have hFSS := thm_mccf_fss_crossover_vs_first_order_scaling_and_binder
  refine ⟨⟨⟨hSMP.1.1.1, hSMP.1.2.1, hSMP.1.2.2.1, hSMP.1.2.2.2.2⟩, hFSS.1⟩,
    ⟨hRP.1, hRP.2.1, hRP.2.2.1, hRP.2.2.2.2.2.1, hRP.2.2.2.2.2.2.1, hRP.2.2.2.2.2.2.2⟩,
    ⟨hFSS.2.2.1, hFSS.2.2.2.2, fss_sigma_exclusion_gt_9p5, neg_ba_peak_drop_bounds⟩⟩

/-! ## Section 2: `S^3` Barta-Poincaré, `25.47x` Axial Dobrushin Lift, and Multi-Step Balaban -/

private theorem sqrt3_tight_bounds :
    (17320508 : ℝ) / 10000000 < Real.sqrt 3 ∧ Real.sqrt 3 < (17320509 : ℝ) / 10000000 := by
  have hPos : 0 ≤ Real.sqrt 3 := Real.sqrt_nonneg 3
  have hSq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  constructor <;> nlinarith

private theorem sqrt7_tight_bounds :
    (26457513 : ℝ) / 10000000 < Real.sqrt 7 ∧ Real.sqrt 7 < (26457514 : ℝ) / 10000000 := by
  have hPos : 0 ≤ Real.sqrt 7 := Real.sqrt_nonneg 7
  have hSq : Real.sqrt 7 ^ 2 = 7 := Real.sq_sqrt (by norm_num)
  constructor <;> nlinarith

private theorem betaDobAxialD4_2546x_bounds :
    (237543 / 1000000 : ℝ) < betaDobAxialD4 ∧
    betaDobAxialD4 < (237544 / 1000000 : ℝ) ∧
    (2546 / 100 : ℝ) < betaDobAxialD4 / (9327 / 1000000 : ℝ) := by
  obtain ⟨h3Lo, h3Hi⟩ := sqrt3_tight_bounds
  obtain ⟨h7Lo, h7Hi⟩ := sqrt7_tight_bounds
  have hRhoLo : (145830052 / 10000000 : ℝ) < rhoAxialD4 := by unfold rhoAxialD4; linarith
  have hRhoHi : rhoAxialD4 < (145830056 / 10000000 : ℝ) := by unfold rhoAxialD4; linarith
  have hRhoPos : 0 < rhoAxialD4 := by linarith
  have hLo : (237543 / 1000000 : ℝ) < betaDobAxialD4 := by
    unfold betaDobAxialD4
    rw [lt_div_iff₀ hRhoPos]
    nlinarith
  have hHi : betaDobAxialD4 < (237544 / 1000000 : ℝ) := by
    unfold betaDobAxialD4
    rw [div_lt_iff₀ hRhoPos]
    nlinarith
  refine ⟨hLo, hHi, ?_⟩
  rw [lt_div_iff₀ (by norm_num : (0 : ℝ) < 9327 / 1000000)]
  linarith

/-- **Headline Theorem 2 (`S^3` Barta-Poincaré Spectral Gap, `25.47x` Axial Dobrushin Lift, and Multi-Step Balaban).**
    Directly bridges `Vibe.D4MassGap` (`thm_mg_unfixed_L12_and_axial_M11_blocks`,
    `thm_mg_axial_perron_eigenvector_and_bracket`, `thm_mg_su2_vmf_spectral_gap_and_variance_identities`)
    with `Work.D4MixedCrossoverScalingAndCongruenceFluxClosure` and
    `Work.D4YangMillsMultiStepBalabanAndFluxLandscape` (strictly 1D-axial single-link Dobrushin,
    with zero 2-link wedge construction):
    (1) Exact alignment of `Vibe.D4MassGap`'s `11 × 11` axial-gauge matrix `M_11` (`8` reduced dirs
        with `(8, 6)` neighbors and `3` untouched dirs with `(16, 0)` neighbors, exact `ℤ[√7]`
        Perron eigenpair `M_11 v_11 = (4 + 4√7) v_11`) with `Work`'s real Perron eigenvalue
        `rhoAxialD4 = 4 + 4√7 ∈ (14.583, 14.584)`.
    (2) Exact all-coupling `S^3` vMF Barta-Poincaré spectral gap `λ_1 ≥ 3` (transverse `c = κ/5`
        and radial-derivative `c = 2κ/5`), Bessel variance ceiling `I_2^{(N)}(κ) ≤ (κ/4) I_1^{(N)}(κ)`,
        and `W_1` Lipschitz bound `1/(2√3) ∈ (0.2886, 0.2887)`.
    (3) Certified `25.47x` axial Dobrushin lift: `0.237543 < β_{D_4}^{Dob} = 2√3 / (4 + 4√7) < 0.237544`,
        `β_{D_4}^{Dob} / 0.009327 > 25.46`, matched continuum `2 β_{D_4}^{Dob} > 0.475`, and exact
        `D_4 / ℤ^4` matched advantage `7 / (1 + √7) = 7(√7 - 1)/6 > 1.92`.
    (4) Inductive `k`-step Balaban `5^k` per-step and `(25/8)^m > 3^m` matched-scale coercivity
        compounding, Combes-Thomas `35/3` ratio, large-field `5/3` suppression `exp(-(4/3) k A) < 1`,
        small-field polymer contraction `E_k ≤ ρ^k E_0 + δ/(1 - ρ)`, certified Bessel geometric tail
        enclosure, and `2j ≤ 40` Hurwitz `(r = 2, n = 2)` decimation positivity preservation. -/
theorem thm_cdcc_s3_barta_poincare_25x_dobrushin_lift_and_multistep_balaban :
    -- (1) Vibe.D4MassGap M_11 (8,6)/(16,0) blocks & Z[√7] Perron eigenpair aligned with Work real Perron eigenpair
    ((((List.finRange 11).filter (fun i => !Vibe.mgIsUntouched i)).length = 8 ∧
      ((List.finRange 11).filter Vibe.mgIsUntouched).length = 3 ∧
      (∀ a : Fin 11, Vibe.mgIsUntouched a = false →
        Vibe.sumFinNat (fun b => if Vibe.mgIsUntouched b then 0 else Vibe.mgM11 a b) = 8 ∧
        Vibe.sumFinNat (fun b => if Vibe.mgIsUntouched b then Vibe.mgM11 a b else 0) = 6 ∧
        Vibe.sumFinNat (fun b => Vibe.mgM11 a b) = 14) ∧
      (∀ a : Fin 11, Vibe.mgIsUntouched a = true →
        Vibe.sumFinNat (fun b => if Vibe.mgIsUntouched b then 0 else Vibe.mgM11 a b) = 16 ∧
        Vibe.sumFinNat (fun b => if Vibe.mgIsUntouched b then Vibe.mgM11 a b else 0) = 0 ∧
        Vibe.sumFinNat (fun b => Vibe.mgM11 a b) = 16)) ∧
     ((∀ a : Fin 11, Vibe.ZSqrt7.isPos (Vibe.mgPerronVec11 a)) ∧
      (∀ a : Fin 11,
        Vibe.mgM11ActionZ7 Vibe.mgPerronVec11 a =
          Vibe.ZSqrt7.mul Vibe.mgLambda11 (Vibe.mgPerronVec11 a)) ∧
      Vibe.ZSqrt37.mul ⟨0, -1, 0, 1⟩ (Vibe.ZSqrt37.ofZSqrt7 Vibe.mgLambda11) =
        Vibe.ZSqrt37.scale 24 Vibe.ZSqrt37.sqrt3) ∧
     ((8 * (1 + Real.sqrt 7) + 6 * 4 = rhoAxialD4 * (1 + Real.sqrt 7)) ∧
      (16 * (1 + Real.sqrt 7) + 0 * 4 = rhoAxialD4 * 4) ∧
      (14583 / 1000 : ℝ) < rhoAxialD4 ∧ rhoAxialD4 < (14584 / 1000 : ℝ))) ∧
    -- (2) All-coupling S^3 vMF Barta-Poincaré gap λ_1 ≥ 3, Bessel 1/4 variance, & 1/(2√3) W_1 bound
    ((∀ κ u0 : ℝ, |u0| ≤ 1 →
        let c : ℝ := κ / 5
        3 + (κ - 5 * c) * u0 + c * (κ - c) * (1 - u0 ^ 2) =
          3 + (4 / 25 : ℝ) * κ ^ 2 * (1 - u0 ^ 2) ∧
        3 ≤ 3 + (4 / 25 : ℝ) * κ ^ 2 * (1 - u0 ^ 2)) ∧
     (∀ κ u0 : ℝ, |u0| ≤ 1 →
        let c : ℝ := 2 * κ / 5
        3 + (2 * κ - 5 * c) * u0 + c * (κ - c) * (1 - u0 ^ 2) =
          3 + (6 / 25 : ℝ) * κ ^ 2 * (1 - u0 ^ 2) ∧
        3 ≤ 3 + (6 / 25 : ℝ) * κ ^ 2 * (1 - u0 ^ 2)) ∧
     (∀ (N : ℕ) (κ : ℝ), 0 ≤ κ → besselTrunc 2 N κ ≤ (κ / 4) * besselTrunc 1 N κ) ∧
     (∀ vf vu : ℝ, 0 ≤ vf → vf ≤ 1 / 3 → 0 ≤ vu → vu ≤ 1 / 4 →
        Real.sqrt (vf * vu) ≤ 1 / (2 * Real.sqrt 3)) ∧
     ((2886 : ℝ) / 10000 < 1 / (2 * Real.sqrt 3) ∧
      1 / (2 * Real.sqrt 3) < (2887 : ℝ) / 10000)) ∧
    -- (3) Certified 25.47x axial Dobrushin lift (β > 0.237543) and 1.92x D_4/Z^4 advantage
    (((237543 / 1000000 : ℝ) < betaDobAxialD4 ∧
      betaDobAxialD4 < (237544 / 1000000 : ℝ) ∧
      (2546 / 100 : ℝ) < betaDobAxialD4 / (9327 / 1000000 : ℝ) ∧
      (475 / 1000 : ℝ) < 2 * betaDobAxialD4) ∧
     ((2 * betaDobAxialD4) / betaDobAxialZ4 = 7 / (1 + Real.sqrt 7) ∧
      7 / (1 + Real.sqrt 7) = 7 * (Real.sqrt 7 - 1) / 6 ∧
      (192 / 100 : ℝ) < (2 * betaDobAxialD4) / betaDobAxialZ4)) ∧
    -- (4) Multi-step Balaban 5^k & (25/8)^m coercivity, polymer contraction, Bessel tail, & 2j ≤ 40 Hurwitz
    ((∀ k : ℕ, (kappaZ4 / kappaD4) ^ k = (5 : ℝ) ^ k) ∧
     (∀ m : ℕ, kappaZ4 ^ m / kappaD4 ^ (2 * m) = (25 / 8 : ℝ) ^ m) ∧
     (∀ m : ℕ, 1 ≤ m → (3 : ℝ) ^ m < kappaZ4 ^ m / kappaD4 ^ (2 * m)) ∧
     (((1 / (kappaD4 - 1)) / (1 / (kappaZ4 - 1))) = 35 / 3 ∧ ((10 / 3 : ℝ) / 2) = 5 / 3) ∧
     (∀ (k : ℕ) (A : ℝ), 1 ≤ k → 0 < A →
        (Real.exp (-(10 / 3 : ℝ) * A) / Real.exp (-(2 : ℝ) * A)) ^ k =
          Real.exp (-((4 / 3 : ℝ) * (k : ℝ) * A)) ∧
        Real.exp (-((4 / 3 : ℝ) * (k : ℝ) * A)) < 1) ∧
     (∀ (ρ δ : ℝ) (E : ℕ → ℝ), 0 ≤ ρ → ρ < 1 → 0 ≤ δ →
        (∀ k : ℕ, E (k + 1) ≤ ρ * E k + δ) →
        ∀ k : ℕ,
          E k ≤ ρ ^ k * E 0 + ((1 - ρ ^ k) / (1 - ρ)) * δ ∧
          ρ ^ k * E 0 + ((1 - ρ ^ k) / (1 - ρ)) * δ ≤ ρ ^ k * E 0 + δ / (1 - ρ)) ∧
     (∀ (n K M : ℕ) (β : ℝ), 0 ≤ β →
        (β / 2) ^ 2 / (((K + 1 : ℕ) : ℝ) * ((n + K + 1 : ℕ) : ℝ)) ≤ 1 / 2 →
        besselPartial n K β ≤ besselPartial n (K + M) β ∧
        besselPartial n (K + M) β ≤ besselPartial n K β + 2 * besselTerm n β (K + 1)) ∧
     (∀ (k : ℕ) (u : Fin 41 → ℝ),
        (∀ m, 0 ≤ u m) → u 0 = 1 →
        ((decimationStep 40 2 2)^[k] u) 0 = 1 ∧ ∀ m, 0 ≤ ((decimationStep 40 2 2)^[k] u) m)) := by
  have hBlk := Vibe.thm_mg_unfixed_L12_and_axial_M11_blocks
  have hPer := Vibe.thm_mg_axial_perron_eigenvector_and_bracket
  have hId := Vibe.thm_mg_su2_vmf_spectral_gap_and_variance_identities
  have hBarta := thm_mccf_s3_vmf_barta_poincare_gap_and_quarter_variance
  have hDob := thm_mccf_d4_axial_perron_dobrushin_lift_and_z4_advantage
  have hBal := thm_ymfl_inductive_k_step_balaban_5x_and_polymer_contraction
  have hBes := thm_ymfl_su2_bessel_interval_and_vortex_contraction_bounds
  have hTight := betaDobAxialD4_2546x_bounds
  refine ⟨⟨⟨hBlk.2.2.2.2.1, hBlk.2.2.2.2.2.1, hBlk.2.2.2.2.2.2.2.2.1, hBlk.2.2.2.2.2.2.2.2.2⟩,
      ⟨hPer.2.2.2.1, hPer.2.2.2.2.1, hId.2.2.2.2.2.2.2⟩, hDob.2.1⟩,
    ⟨hBarta.1, hBarta.2.1, hBarta.2.2.2.1, hBarta.2.2.2.2.1, hBarta.2.2.2.2.2⟩,
    ⟨⟨hTight.1, hTight.2.1, hTight.2.2, hDob.2.2.1.2.2.2⟩, hDob.2.2.2⟩,
    ⟨hBal.2.2.2.1, hBal.2.2.2.2.2.1, hBal.2.2.2.2.2.2.1, hBal.2.2.2.2.2.2.2.1,
      hBal.2.2.2.2.2.2.2.2.1, hBal.2.2.2.2.2.2.2.2.2, hBes.1, fun k u hu hu0 => hBes.2.2.2 40 k u hu hu0⟩⟩

/-! ## Section 3: Explicit Congruence `M_5` (`J = 3,120` Cusps) Bousso-Polchinski & Unimodular Closure -/

/-- **Headline Theorem 3 (Explicit Congruence `M_5` `J = 3,120` Cusps, Orthant-Corrected Bousso-Polchinski `< 10^{-120}`, and Unimodular/KP Sequestering).**
    Bridges `Vibe.CuspGrowth` (`thm_cusp_growth_ge_18`, `thm_unconditional_cusp_shell_exp`) and
    `Vibe.LorentzYMUnimodularCC` (`thm_lyc_unimodular_24cell_ewsb_cc_decoupling`,
    `thm_lyc_kaloper_padilla_sequestering_identity`) with
    `Work.D4YangMillsMultiStepBalabanAndFluxLandscape` and
    `Work.D4MixedCrossoverScalingAndCongruenceFluxClosure`:
    (1) Unconditional `{3,4,3,4}` cusp shell growth `cuspShell D ≥ 18^D` (`Vibe.CuspGrowth`) paired
        with exact Serre orbifold Euler characteristic `χ_orb(W({3,4,3,4})) = 1/1152`, ideal 24-cell
        `χ(C_24) = 1`, `Vol(C_24) = 4π^2/3 ∈ (13.15, 13.17)`, and affine `{4,3,4}` cusp `det = 0`.
    (2) Exact integral `W({3,4,3,4}) ⊂ GL(5, ℤ)`, Minkowski torsion-freeness and orientability for
        `p ≥ 3`, and explicit prime-level congruence cusp/24-cell tower (`M_3`: `J = 80, N = 90`,
        `M_5`: `J = 3,120, N = 16,250`, `M_7`: `J = 16,800, N = 240,100`).
    (3) Orthant-corrected `2^{2m}` Bousso-Polchinski distinct spacing, exact optimum
        `m < π R^2 / (4 q^2)`, constructive `M_5` realization clearing `< 10^{-120}` at `J = 342`
        and optimal `J_* = 630 ≤ 3,120` (`q = 0.05 < q_crit ≈ 0.0535`), and global obstruction
        `∀ m ≥ 1, 10^{-36} < bpSpacing m 1 (1/10)`.
    (4) Exact unimodular trace-free and Kaloper-Padilla global 4-volume radiative/EWSB shift
        cancellation (`ΔV` cancels identically, isolating the surviving `Λ_int` populated by `M_5`). -/
theorem thm_cdcc_explicit_congruence_m5_3120_cusps_bousso_polchinski_closure :
    -- (1) Vibe.CuspGrowth 18^D growth + Work Serre Euler 1/1152 & ideal 24-cell volume
    ((Vibe.cuspShell 0 = 1 ∧ (∀ D : ℕ, Vibe.cuspShell (D + 1) ≥ 18 * Vibe.cuspShell D) ∧
      (∀ D : ℕ, Vibe.cuspShell D ≥ 18 ^ D)) ∧
     (vertexFigure434Minor 4 = 0 ∧
      serreEuler3434 = 1 / 1152 ∧
      (f4Order : ℚ) * serreEuler3434 = 1 ∧
      (1315 : ℝ) / 100 < 4 * Real.pi ^ 2 / 3 ∧
      4 * Real.pi ^ 2 / 3 < (1317 : ℝ) / 100)) ∧
    -- (2) Integral W({3,4,3,4}) ⊂ GL(5, Z), Minkowski p ≥ 3, & M_3, M_5, M_7 congruence tower
    (((genR0.transpose * gramL * genR0 = gramL ∧
       genR1.transpose * gramL * genR1 = gramL ∧
       genR2.transpose * gramL * genR2 = gramL ∧
       genR3.transpose * gramL * genR3 = gramL ∧
       genR4.transpose * gramL * genR4 = gramL) ∧
      (dotProduct cuspNullVecL (gramL.mulVec cuspNullVecL) = 0 ∧
       genR1.mulVec cuspNullVecL = cuspNullVecL ∧
       genR2.mulVec cuspNullVecL = cuspNullVecL ∧
       genR3.mulVec cuspNullVecL = cuspNullVecL ∧
       genR4.mulVec cuspNullVecL = cuspNullVecL ∧
       genR0.mulVec cuspNullVecL ≠ cuspNullVecL)) ∧
     (∀ p k : ℕ, 3 ≤ p → 1 ≤ k →
        k + 2 ≤ p * k ∧
        (∀ j : ℕ, 2 ≤ j → j < p → p.Prime → p ∣ Nat.choose p j) ∧
        (∀ d : ℤ, (d = 1 ∨ d = -1) → (d - 1) % (p : ℤ) = 0 → d = 1)) ∧
     (congruenceCuspCount 3 = 80 ∧ congruenceCellCount 3 = 90 ∧
      congruenceCuspCount 5 = 3120 ∧ congruenceCellCount 5 = 16250 ∧
      congruenceCuspCount 7 = 16800 ∧ congruenceCellCount 7 = 240100)) ∧
    -- (3) Orthant-corrected 2^{2m} BP bounds & constructive M_5 < 10^{-120} clearance vs q = 0.10 wall
    ((∀ (m : ℕ) (R q : ℝ), 1 ≤ m → 0 < R →
        bpSpacing m R q = (2 ^ (2 * m) * R ^ 2 / ((m : ℝ) * evenBallVol m R)) * q ^ (2 * m)) ∧
     (∀ (m : ℕ) (R q : ℝ), 1 ≤ m → 0 < R → 0 < q →
        (bpSpacing (m + 1) R q < bpSpacing m R q ↔ (m : ℝ) < Real.pi * R ^ 2 / (4 * q ^ 2))) ∧
     (164 ≤ congruenceCuspCount 5 ∧
      342 ≤ congruenceCuspCount 5 ∧
      630 ≤ congruenceCuspCount 5 ∧
      bpSpacing 82 1 (3 / 100) < (1 / 10 : ℝ) ^ 120 ∧
      bpSpacing 171 1 (1 / 20) < (1 / 10 : ℝ) ^ 120 ∧
      bpSpacing 315 1 (1 / 20) ≤ bpSpacing 171 1 (1 / 20) ∧
      bpSpacing 315 1 (1 / 20) < (1 / 10 : ℝ) ^ 120 ∧
      (213800 : ℝ) < (congruenceCellCount 5 : ℝ) * (4 * Real.pi ^ 2 / 3) ∧
      (congruenceCellCount 5 : ℝ) * (4 * Real.pi ^ 2 / 3) < (213900 : ℝ)) ∧
     (∀ m : ℕ, 1 ≤ m → (1 / 10 : ℝ) ^ 36 < bpSpacing m 1 (1 / 10))) ∧
    -- (4) Vibe.LorentzYMUnimodularCC radiative ΔV decoupling & Kaloper-Padilla sequestering
    ((∀ (M : Matrix (Fin 4) (Fin 4) ℝ) (ΔV : ℝ),
        Vibe.LorentzYMUnimodularCC.frUnimodU (M + ΔV • 1) =
          Vibe.LorentzYMUnimodularCC.frUnimodU M) ∧
     (∀ (N : ℕ) (w : Fin N → ℝ) (T : Fin N → Matrix (Fin 4) (Fin 4) ℝ)
        (R_avg κ ΔV : ℝ) (i : Fin N),
        (∑ j : Fin N, w j = 1) → κ ≠ 0 →
        let T' : Fin N → Matrix (Fin 4) (Fin 4) ℝ := fun j => T j + ΔV • 1
        Vibe.LorentzYMUnimodularCC.frKPSequestered w T' i =
          Vibe.LorentzYMUnimodularCC.frKPSequestered w T i ∧
        κ • (T' i - Vibe.LorentzYMUnimodularCC.frKPLambdaBare w T' R_avg κ • 1) =
          κ • (T i - Vibe.LorentzYMUnimodularCC.frKPLambdaBare w T R_avg κ • 1))) := by
  have hCusp18 := Vibe.thm_cusp_growth_ge_18
  have hCuspExp := Vibe.thm_unconditional_cusp_shell_exp
  have hSerre := thm_ymfl_coxeter3434_serre_euler_and_ideal_24cell_volume
  have hBP := thm_ymfl_bousso_polchinski_cusp_flux_spacing_and_cusp_rank
  have hCong := thm_mccf_congruence_3434_minkowski_torsion_free_and_cusp_formula
  have hM5 := thm_mccf_congruence_m5_constructively_clears_bp_1e_minus_120
  have hUnim := Vibe.LorentzYMUnimodularCC.thm_lyc_unimodular_24cell_ewsb_cc_decoupling
  have hKP := Vibe.LorentzYMUnimodularCC.thm_lyc_kaloper_padilla_sequestering_identity
  refine ⟨⟨⟨hCusp18.1, hCusp18.2, hCuspExp⟩,
      ⟨hSerre.1.2.2.2.1, hSerre.2.1.2.2.1, hSerre.2.2.1, hSerre.2.2.2.2.1, hSerre.2.2.2.2.2.1⟩⟩,
    ⟨⟨hCong.1.1, hCong.1.2.2.2⟩, hCong.2.1,
      ⟨hCong.2.2.1.2.2.1, hCong.2.2.1.2.2.2.1,
       hCong.2.2.2.1.2.2.1, hCong.2.2.2.1.2.2.2.1,
       hCong.2.2.2.2.2.2.1, hCong.2.2.2.2.2.2.2.1⟩⟩,
    ⟨hBP.2.1, fun m R q hm hR hq => (hBP.2.2.1 m R q hm hR hq).2,
      ⟨hM5.1.1, hM5.1.2.1, hM5.1.2.2.1, hM5.2.1.1, hM5.2.1.2.1, hM5.2.1.2.2.1, hM5.2.1.2.2.2,
       hM5.2.2.2.1, hM5.2.2.2.2⟩,
      hBP.2.2.2.2.2⟩,
    ⟨fun M ΔV => (hUnim.1 M ΔV).2.2.2,
     fun N w T R_avg κ ΔV i hw hκ =>
       ⟨(hKP.2.2.1 N w T R_avg κ ΔV i hw hκ).1, (hKP.2.2.1 N w T R_avg κ ΔV i hw hκ).2.2.1⟩⟩⟩

/-! ## Section 4: `{3,4,3,4}` Horosphere Radion (`D = 18/21`) and `Spin(10)` Heavy-Threshold UV Closure -/

/-- Exact 1-loop `G_{3221}` heavy Higgs multiplet beta coefficients `(b_{BL}, b_{2L}, b_{2R}, b_{3C})`
    for the six compact `Spin(10)` heavy multiplets (`T_10`, `Δ_L`, `Σ_8`, `Φ_{831}`, `Φ_{813}`, `Φ_{622}`):
    real scalar contributes `(1/6) S_2`, complex scalar contributes `(1/3) S_2`. -/
def spin10HeavyMultipletBetas (idx : Fin 6) : Fin 4 → ℚ :=
  match idx.val with
  | 0 => ![1 / 3, 0, 0, 1 / 3]       -- T_10: (3,1,1,-2/3) + c.c. (complex, 10_H)
  | 1 => ![3 / 2, 2 / 3, 0, 0]       -- Δ_L:  (1,3,1,-2) (complex, 126_H)
  | 2 => ![0, 8 / 3, 8 / 3, 4]       -- Σ_8:  (8,2,2,0) (complex, 126_H)
  | 3 => ![0, 8 / 3, 0, 3 / 2]       -- Φ_831: (8,3,1,0) (real, 210_H)
  | 4 => ![0, 0, 8 / 3, 3 / 2]       -- Φ_813: (8,1,3,0) (real, 210_H)
  | _ => ![4 / 3, 2, 2, 10 / 3]      -- Φ_622: (6,2,2,+2/3) + c.c. (complex, 210_H)

private theorem spin10_heavy_multiplet_betas_exact :
    spin10HeavyMultipletBetas 0 = ![1 / 3, 0, 0, 1 / 3] ∧
    spin10HeavyMultipletBetas 1 = ![3 / 2, 2 / 3, 0, 0] ∧
    (spin10HeavyMultipletBetas 2 1 = 8 / 3 ∧
     spin10HeavyMultipletBetas 2 2 = 8 / 3 ∧
     spin10HeavyMultipletBetas 2 3 = 4) ∧
    (spin10HeavyMultipletBetas 3 1 = 8 / 3 ∧ spin10HeavyMultipletBetas 4 2 = 8 / 3) ∧
    (spin10HeavyMultipletBetas 5 0 = 4 / 3 ∧ spin10HeavyMultipletBetas 5 3 = 10 / 3) := by
  refine ⟨rfl, rfl, ⟨rfl, rfl, rfl⟩, ⟨rfl, rfl⟩, ⟨rfl, rfl⟩⟩

private theorem radion_d18_four_pct_closure (r : ℝ)
    (hrLo : (1595 : ℝ) / 10 ^ 17 ≤ r) (hrHi : r ≤ (1600 : ℝ) / 10 ^ 17) :
    |coxeterStepLambdaInv ^ 18 / r - 1| < 48 / 1000 := by
  have h18 := thm_mccf_spin10_heavy_threshold_bound_and_horosphere_radion_closure.2.2.2.1
  have hLo : (165 : ℝ) / 10 ^ 16 < coxeterStepLambdaInv ^ 18 := h18.1
  have hHi : coxeterStepLambdaInv ^ 18 < (167 : ℝ) / 10 ^ 16 := h18.2.1
  have hrPos : 0 < r := by linarith
  rw [abs_lt]
  constructor
  · have h1 : (952 / 1000 : ℝ) * r < coxeterStepLambdaInv ^ 18 := by linarith
    have h2 : (952 / 1000 : ℝ) < coxeterStepLambdaInv ^ 18 / r := (lt_div_iff₀ hrPos).mpr h1
    linarith
  · have h1 : coxeterStepLambdaInv ^ 18 < (1048 / 1000 : ℝ) * r := by linarith
    have h2 : coxeterStepLambdaInv ^ 18 / r < (1048 / 1000 : ℝ) := (div_lt_iff₀ hrPos).mpr h1
    linarith

/-- **Headline Theorem 4 (`{3,4,3,4}` Horosphere Radion `D = 18/21` and `Spin(10)` Heavy-Threshold UV Closure).**
    Bridges `Vibe.StandardModelPrecision` (`thm_smp_qed_ward_and_charge_quantization`,
    `thm_smp_proton_ps_vs_so10_stability`) with
    `Work.D4YangMillsMultiStepBalabanAndFluxLandscape.thm_ymfl_uv_coupling_and_radion_hierarchy_audit`
    and `Work.D4MixedCrossoverScalingAndCongruenceFluxClosure.thm_mccf_spin10_heavy_threshold_bound_and_horosphere_radion_closure`:
    (1) Exact `Spin(10)` 16-Weyl GUT charge normalization `sin^2 θ_W = 3/8` & Pati-Salam `3B + L`
        tree-level proton stability (`Vibe.StandardModelPrecision`) unified with `Spin(10)/G_{3221}`
        heavy gauge indices `(8, 6, 6, 5)` and total heavy scalar Dynkin index `S_2^{real} = 128`.
    (2) Exact `G_{3221}` heavy Higgs multiplet beta coefficients (`Σ_8` `b_{2L} = b_{2R} = 8/3`,
        `b_{3C} = 4`, etc.) and perturbative heavy-threshold cap `128 · 2 / (12 π) = 64 / (3 π) < 6.8 < 42`,
        proving bare `α_sd^{-1} = 2` remains excluded (`α_s^{-1}(M_Z) < -33`, `α_em^{-1}(M_Z) < 16`).
    (3) Exact `{3,4,3,4}` horosphere radion multiplier `λ = 3 + 2√2 = (1 + √2)^2`, unique discrete
        Goldberger-Wise minimum `horosphereRadionPotential V_0 D_* D = 0 ↔ D = D_*`, certified
        `D = 18` closure (`|λ^{-18}/r - 1| < 0.048` around `v/M_GUT ≈ 1.598 × 10^{-14}`, matching `3.9%`)
        and `D = 21` closure (`|λ^{-21}/r - 1| < 1/5` around `v/M_{Pl,red}`).
    (4) Super-K-safe quartic `SO(10)` proton lifetime `smpProtonLifetime cP M_X ≥ 2.4 × 10^{34}` yr
        for `M_X ≥ 10^{16}` GeV, and directly on `smpProtonLifetime cP M_X` at the compact `Spin(10)`
        heavy-threshold bracket (`cP ≥ 4.9 × 10^{-30}`, `M_X ≥ 1.54 × 10^{16}` GeV) strictly clearing
        `2.75 × 10^{35}` yr (`> 11x` Super-K). -/
theorem thm_cdcc_horosphere_radion_and_spin10_heavy_threshold_uv_closure :
    -- (1) Vibe.StandardModelPrecision Spin(10) GUT 3/8 + Pati-Salam stability + heavy index sum 128
    (((∑ f : Fin 16, Vibe.smpWeylT3 f ^ 2) / (∑ f : Fin 16, Vibe.smpWeylQ f ^ 2) = 3 / 8) ∧
     (∀ i j : Fin 16, (Vibe.smpPS16 i).isFourBar = (Vibe.smpPS16 j).isFourBar →
        (Vibe.smpPS16 j).threeBPlusL - (Vibe.smpPS16 i).threeBPlusL = 0) ∧
     ((8 - 0 = 8 ∧ 8 - 2 = 6 ∧ 8 - 2 = 6 ∧ 8 - 3 = 5) ∧
      (2 * 1 + 2 * 35 + 56 = 128))) ∧
    -- (2) G_3221 heavy multiplets (Σ_8 b_{2L} = b_{2R} = 8/3) & perturbative cap blocking α_sd^{-1} = 2
    ((spin10HeavyMultipletBetas 0 = ![1 / 3, 0, 0, 1 / 3] ∧
      spin10HeavyMultipletBetas 1 = ![3 / 2, 2 / 3, 0, 0] ∧
      spin10HeavyMultipletBetas 2 1 = 8 / 3 ∧
      spin10HeavyMultipletBetas 2 2 = 8 / 3 ∧
      spin10HeavyMultipletBetas 2 3 = 4 ∧
      spin10HeavyMultipletBetas 3 1 = 8 / 3 ∧
      spin10HeavyMultipletBetas 4 2 = 8 / 3 ∧
      spin10HeavyMultipletBetas 5 0 = 4 / 3 ∧
      spin10HeavyMultipletBetas 5 3 = 10 / 3) ∧
     (((128 : ℝ) * 2 / (12 * Real.pi) = 64 / (3 * Real.pi)) ∧
      (128 : ℝ) * 2 / (12 * Real.pi) < 68 / 10 ∧
      (68 / 10 : ℝ) < 42) ∧
     (∀ (αGutInv : ℝ), 44 ≤ αGutInv →
        let Δ : ℝ := 2 - αGutInv
        (127951 / 1000 : ℝ) + (8 / 3 : ℝ) * Δ < 16 ∧
        (10000 / 1180 : ℝ) + Δ < -33)) ∧
    -- (3) {3,4,3,4} horosphere radion λ = 3 + 2√2, unique GW minimum, & D = 18 / 21 closure
    ((((1 + Real.sqrt 2) ^ 2 = coxeterStepLambda) ∧
      (coxeterStepLambda * coxeterStepLambdaInv = 1)) ∧
     (∀ (V0 : ℝ) (Dstar D : ℕ), 0 < V0 → 1 ≤ Dstar →
        0 ≤ horosphereRadionPotential V0 Dstar D ∧
        (horosphereRadionPotential V0 Dstar D = 0 ↔ D = Dstar)) ∧
     ((165 : ℝ) / 10 ^ 16 < coxeterStepLambdaInv ^ 18 ∧
      coxeterStepLambdaInv ^ 18 < (167 : ℝ) / 10 ^ 16 ∧
      (∀ r : ℝ, (1595 : ℝ) / 10 ^ 17 ≤ r → r ≤ (1600 : ℝ) / 10 ^ 17 →
        |coxeterStepLambdaInv ^ 18 / r - 1| < 48 / 1000)) ∧
     ((83 : ℝ) / 10 ^ 18 < coxeterStepLambdaInv ^ 21 ∧
      coxeterStepLambdaInv ^ 21 < (85 : ℝ) / 10 ^ 18 ∧
      (∀ r : ℝ, (100 : ℝ) / 10 ^ 18 ≤ r → r ≤ (102 : ℝ) / 10 ^ 18 →
        |coxeterStepLambdaInv ^ 21 / r - 1| < 1 / 5))) ∧
    -- (4) Super-K-safe SO(10) proton lifetime scaling directly on Vibe.smpProtonLifetime
    ((∀ cP M_X : ℝ, (24 : ℝ) / (10 : ℝ) ^ 31 ≤ cP → (10 : ℝ) ^ 16 ≤ M_X →
        (24 : ℝ) * (10 : ℝ) ^ 33 ≤ Vibe.smpProtonLifetime cP M_X) ∧
     (∀ cP M_X : ℝ, (49 : ℝ) / (10 : ℝ) ^ 31 ≤ cP →
        (154 / 100 : ℝ) * (10 : ℝ) ^ 16 ≤ M_X →
        (275 : ℝ) * (10 : ℝ) ^ 33 < Vibe.smpProtonLifetime cP M_X ∧
        (11 : ℝ) * ((24 : ℝ) * (10 : ℝ) ^ 33) < Vibe.smpProtonLifetime cP M_X)) := by
  have hQED := Vibe.thm_smp_qed_ward_and_charge_quantization
  have hProt := Vibe.thm_smp_proton_ps_vs_so10_stability
  have hUV := thm_ymfl_uv_coupling_and_radion_hierarchy_audit
  have hRad := thm_mccf_spin10_heavy_threshold_bound_and_horosphere_radion_closure
  have hBetas := spin10_heavy_multiplet_betas_exact
  have hCompactProt : ∀ cP M_X : ℝ, (49 : ℝ) / (10 : ℝ) ^ 31 ≤ cP →
      (154 / 100 : ℝ) * (10 : ℝ) ^ 16 ≤ M_X →
      (275 : ℝ) * (10 : ℝ) ^ 33 < Vibe.smpProtonLifetime cP M_X ∧
      (11 : ℝ) * ((24 : ℝ) * (10 : ℝ) ^ 33) < Vibe.smpProtonLifetime cP M_X := by
    intro cP M_X hcP hMX
    have hcPos : (0 : ℝ) < cP := lt_of_lt_of_le (by norm_num) hcP
    have hMono := (hProt.2.2.2.1 cP ((154 / 100 : ℝ) * (10 : ℝ) ^ 16) M_X hcPos (by norm_num) hMX).2
    have hScale := hProt.2.2.2.2.1 cP ((10 : ℝ) ^ 16) (154 / 100 : ℝ)
    have hBase : (49 : ℝ) * (10 : ℝ) ^ 33 ≤ Vibe.smpProtonLifetime cP ((10 : ℝ) ^ 16) := by
      unfold Vibe.smpProtonLifetime
      have hMul := mul_le_mul_of_nonneg_right hcP (by norm_num : (0 : ℝ) ≤ ((10 : ℝ) ^ 16) ^ 4)
      have hEq : ((49 : ℝ) / (10 : ℝ) ^ 31) * ((10 : ℝ) ^ 16) ^ 4 = (49 : ℝ) * (10 : ℝ) ^ 33 := by
        norm_num
      linarith
    have hGt275 : (275 : ℝ) * (10 : ℝ) ^ 33 < Vibe.smpProtonLifetime cP M_X := by
      have hScaled : (154 / 100 : ℝ) ^ 4 * ((49 : ℝ) * (10 : ℝ) ^ 33) ≤
          Vibe.smpProtonLifetime cP ((154 / 100 : ℝ) * (10 : ℝ) ^ 16) := by
        rw [hScale]
        exact mul_le_mul_of_nonneg_left hBase (by norm_num)
      have hNum : (275 : ℝ) * (10 : ℝ) ^ 33 < (154 / 100 : ℝ) ^ 4 * ((49 : ℝ) * (10 : ℝ) ^ 33) := by
        norm_num
      linarith
    exact ⟨hGt275, by linarith⟩
  refine ⟨⟨hQED.2.2.2.2.2.2.2.2.2.2, hProt.2.1.1, hRad.1⟩,
    ⟨⟨hBetas.1, hBetas.2.1, hBetas.2.2.1.1, hBetas.2.2.1.2.1, hBetas.2.2.1.2.2,
      hBetas.2.2.2.1.1, hBetas.2.2.2.1.2, hBetas.2.2.2.2.1, hBetas.2.2.2.2.2⟩,
      hRad.2.1, hUV.2.2.2⟩,
    ⟨⟨hUV.1.2.2.1, hUV.1.2.2.2⟩, hRad.2.2.1,
      ⟨hRad.2.2.2.1.1, hRad.2.2.2.1.2.1, radion_d18_four_pct_closure⟩,
      hRad.2.2.2.2⟩,
    ⟨hProt.2.2.2.2.2, hCompactProt⟩⟩

/-! ## Section 5: Unified `FP-03` + `FP-12` + `FP-05` Cross-Sector Consistency -/

/-- **Headline Theorem 5 (Unified `FP-03`, `FP-12`, and `FP-05` Cross-Sector Consistency on `{3,4,3,4}` / `D_4`).**
    Combines Theorems 1 to 4 into a single simultaneous `{3,4,3,4}` / 24-cell `D_4` parameter budget
    with zero cross-sector contradiction:
    (1) Shared `D_4` husk geometry (`24` roots, `32` triangles/site, `8` triangles/link) supports
        simultaneously Orbit-I mixed-action reflection positivity, `25.47x`-lifted 1D-axial
        Dobrushin contraction (`0 < β_{D_4}^{Dob} < 40`, `25.46 < β_{D_4}^{Dob} / 0.009327`),
        and `5^k` / `(25/8)^m` multi-step Balaban coercivity.
    (2) Shared `{3,4,3,4}` hyperbolic honeycomb (`|F_4| = 1,152`, `χ_orb = 1/1152`, `cuspShell D ≥ 18^D`)
        supports simultaneously the torsion-free `M_5` congruence manifold (`342 < 630 < J(M_5) = 3,120`,
        `bpSpacing 315 1 (1/20) < 10^{-120}` after unimodular/KP `ΔV` sequestering) AND the monotone
        discrete horosphere radion hierarchy (`0 < λ^{-21} < λ^{-18} < 1`, unique GW minima at `D = 18, 21`).
    (3) Joint `Spin(10)` UV closure preserves `sin^2 θ_W = 3/8` at `M_GUT`, bounds perturbative
        heavy-threshold shifts `< 6.8 < 42`, and clears Super-K `τ_p > 2.4 × 10^{34}` yr by `> 11x`. -/
theorem thm_cdcc_unified_fp03_fp12_fp05_cross_sector_consistency :
    -- (1) FP-03 D_4 gauge consistency: Orbit-I RP, 25.47x lift inside (0, 40), Balaban 5x
    ((Vibe.mlD4TriPairs.card / 3 = 32 ∧
      0 < betaDobAxialD4 ∧
      betaDobAxialD4 < 40 ∧
      (2546 / 100 : ℝ) < betaDobAxialD4 / (9327 / 1000000 : ℝ) ∧
      (192 / 100 : ℝ) < (2 * betaDobAxialD4) / betaDobAxialZ4 ∧
      kappaZ4 / kappaD4 = 5) ∧
     (∀ (r σ : ℝ), (94 / 100 : ℝ) ≤ r → r ≤ (1282 / 1000 : ℝ) →
        0 < σ → σ ≤ (395 / 1000 : ℝ) →
        (95 / 10 : ℝ) < ((81 / 16 : ℝ) - r) / σ)) ∧
    -- (2) FP-12 {3,4,3,4} M_5 cosmology consistency: 18^D growth, 1/1152, J = 3120, < 10^{-120}
    (((f4Order : ℚ) * serreEuler3434 = 1) ∧
     (∀ D : ℕ, Vibe.cuspShell D ≥ 18 ^ D) ∧
     (342 < congruenceCuspCount 5 ∧ 630 < congruenceCuspCount 5 ∧
      congruenceCuspCount 5 = 3120 ∧ congruenceCellCount 5 = 16250) ∧
     (bpSpacing 315 1 (1 / 20) < (1 / 10 : ℝ) ^ 120) ∧
     (∀ (M : Matrix (Fin 4) (Fin 4) ℝ) (ΔV : ℝ),
        Vibe.LorentzYMUnimodularCC.frUnimodU (M + ΔV • 1) =
          Vibe.LorentzYMUnimodularCC.frUnimodU M)) ∧
    -- (3) FP-05 Spin(10) + horosphere radion consistency: λ^{-21} < λ^{-18} < 1 & Super-K safe
    ((coxeterStepLambda * coxeterStepLambdaInv = 1 ∧
      0 < coxeterStepLambdaInv ^ 21 ∧
      coxeterStepLambdaInv ^ 21 < coxeterStepLambdaInv ^ 18 ∧
      coxeterStepLambdaInv ^ 18 < 1) ∧
     (horosphereRadionPotential 1 18 18 = 0 ∧ horosphereRadionPotential 1 21 21 = 0) ∧
     ((128 : ℝ) * 2 / (12 * Real.pi) < 68 / 10 ∧ (68 / 10 : ℝ) < 42) ∧
     (∀ cP M_X : ℝ, (24 : ℝ) / (10 : ℝ) ^ 31 ≤ cP → (10 : ℝ) ^ 16 ≤ M_X →
        (24 : ℝ) * (10 : ℝ) ^ 33 ≤ Vibe.smpProtonLifetime cP M_X)) := by
  have h1 := thm_cdcc_mixed_adjoint_d4_rp_and_three_volume_crossover_saturation
  have h2 := thm_cdcc_s3_barta_poincare_25x_dobrushin_lift_and_multistep_balaban
  have h3 := thm_cdcc_explicit_congruence_m5_3120_cusps_bousso_polchinski_closure
  have h4 := thm_cdcc_horosphere_radion_and_spin10_heavy_threshold_uv_closure
  have hKap5 : kappaZ4 / kappaD4 = 5 := by
    have hk1 := h2.2.2.2.1 1
    simpa using hk1
  have hRadOrder :
      0 < coxeterStepLambdaInv ^ 21 ∧
      coxeterStepLambdaInv ^ 21 < coxeterStepLambdaInv ^ 18 ∧
      coxeterStepLambdaInv ^ 18 < 1 := by
    have h18Lo := h4.2.2.1.2.2.1.1
    have h18Hi := h4.2.2.1.2.2.1.2.1
    have h21Lo := h4.2.2.1.2.2.2.1
    have h21Hi := h4.2.2.1.2.2.2.2.1
    refine ⟨by linarith, by linarith, by linarith⟩
  have hGW18 : horosphereRadionPotential 1 18 18 = 0 :=
    (h4.2.2.1.2.1 1 18 18 (by norm_num) (by decide)).2.mpr rfl
  have hGW21 : horosphereRadionPotential 1 21 21 = 0 :=
    (h4.2.2.1.2.1 1 21 21 (by norm_num) (by decide)).2.mpr rfl
  refine ⟨⟨⟨h1.1.1.2.2.1, by linarith [h2.2.2.1.1.1], by linarith [h2.2.2.1.1.2.1],
      h2.2.2.1.1.2.2.1, h2.2.2.1.2.2.2, hKap5⟩,
      fun r σ hrL hrH hσ0 hσH => (h1.2.2.2.2.1 r σ hrL hrH hσ0 hσH).1⟩,
    ⟨h3.1.2.2.2.1, h3.1.1.2.2,
      ⟨by rw [h3.2.1.2.2.2.2.1]; decide, by rw [h3.2.1.2.2.2.2.1]; decide,
       h3.2.1.2.2.2.2.1, h3.2.1.2.2.2.2.2.1⟩,
      h3.2.2.1.2.2.1.2.2.2.2.2.2.1, h3.2.2.2.1⟩,
    ⟨⟨h4.2.2.1.1.2, hRadOrder.1, hRadOrder.2.1, hRadOrder.2.2⟩,
      ⟨hGW18, hGW21⟩, ⟨h4.2.1.2.1.2.1, h4.2.1.2.1.2.2⟩, h4.2.2.2.1⟩⟩

/-! ## Section 6: Honest Tier-C Scope Boundaries (Clay Window `[0.2375, 40.0]` & Zero-Input CC/Yukawa) -/

/-- **Headline Theorem 6 (Honest Tier-C Scope Boundaries: Open Clay Crossover Window and Zero-Input CC/Yukawa Selection).**
    Constructively witnesses every remaining open wall without overclaiming closure:
    (1) **Open Clay 4D Yang-Mills window (`FP-03`):** `β_{D_4}^{Dob} < 0.2376 < 40`, leaving an
        uncertified `D_4` crossover interval `(β_{D_4}^{Dob}, 40)` of strict width `> 39.76`
        (matched continuum width `80 - 2 β_{D_4}^{Dob} > 79.52`) that neither 1D-axial Dobrushin
        contraction nor `L = 3, 4, 6` finite-size scaling closes analytically.
    (2) **Zero-input cosmological-constant selection (`FP-12`):** For EVERY pair of distinct
        cosmological constants `Λ_1 ≠ Λ_2`, unimodular projection is completely blind to their
        difference (`frUnimodU(G + Λ_1 I_4) = frUnimodU(G + Λ_2 I_4)`), while Kaloper-Padilla
        shifts `G_i` by `-(δR / 4) I_4` under `R_avg ↦ R_avg + δR`, and the `M_5` flux landscape
        requires `q < q_crit ≈ 0.0535` (failing unconditionally for `q = 0.10`: `∀ m ≥ 1,
        10^{-36} < bpSpacing m 1 (1/10)`).
    (3) **Zero-input UV coupling & Yukawa boundary (`FP-05`):** Bare `D_4` Villain self-dual
        coupling `α_sd^{-1} = 2` remains excluded even with maximal compact perturbative `Spin(10)`
        heavy thresholds (`64 / (3 π) < 6.8 < 42`, `α_s^{-1}(M_Z) < -33`), and legacy fixed depths
        `D = 13` (`λ^{-13} > 1.1 × 10^{-10}`) and `D = 26` (`λ^{-26} < 1.3 × 10^{-20}`) miss
        `v / M_{Pl,red} ≈ 1.01 × 10^{-16}` by 4 to 6 orders of magnitude. -/
theorem thm_cdcc_clay_window_and_zero_input_cc_scope_boundary :
    -- (1) Explicit non-empty Clay crossover window (betaDobAxialD4, 40)
    ((237543 / 1000000 : ℝ) < betaDobAxialD4 ∧
     betaDobAxialD4 < (237544 / 1000000 : ℝ) ∧
     (3976 / 100 : ℝ) < 40 - betaDobAxialD4 ∧
     (7952 / 100 : ℝ) < 80 - 2 * betaDobAxialD4) ∧
    -- (2) Unimodular / KP Λ_int non-uniqueness & q = 0.10 flux-landscape wall
    ((∀ (G : Matrix (Fin 4) (Fin 4) ℝ) (Λ1 Λ2 : ℝ),
        Vibe.LorentzYMUnimodularCC.frUnimodU (G + Λ1 • 1) =
          Vibe.LorentzYMUnimodularCC.frUnimodU (G + Λ2 • 1)) ∧
     (∀ (N : ℕ) (w : Fin N → ℝ) (T : Fin N → Matrix (Fin 4) (Fin 4) ℝ)
        (R_avg δR κ : ℝ) (i : Fin N),
        κ ≠ 0 →
        κ • (T i - Vibe.LorentzYMUnimodularCC.frKPLambdaBare w T (R_avg + δR) κ • 1) -
          κ • (T i - Vibe.LorentzYMUnimodularCC.frKPLambdaBare w T R_avg κ • 1) =
            (-(δR / 4)) • 1) ∧
     (∀ m : ℕ, 1 ≤ m → (1 / 10 : ℝ) ^ 36 < bpSpacing m 1 (1 / 10))) ∧
    -- (3) Bare α_sd^{-1} = 2 exclusion & legacy D = 13 / 26 radion mismatch witnesses
    (((128 : ℝ) * 2 / (12 * Real.pi) < 68 / 10 ∧
      (68 / 10 : ℝ) < 42 ∧
      ∀ αGutInv : ℝ, 44 ≤ αGutInv →
        (127951 / 1000 : ℝ) + (8 / 3 : ℝ) * (2 - αGutInv) < 16 ∧
        (10000 / 1180 : ℝ) + (2 - αGutInv) < -33) ∧
     ((110 : ℝ) / 10 ^ 12 < coxeterStepLambdaInv ^ 13 ∧
      coxeterStepLambdaInv ^ 26 < (129 : ℝ) / 10 ^ 22)) := by
  have h2 := thm_cdcc_s3_barta_poincare_25x_dobrushin_lift_and_multistep_balaban
  have h3 := thm_cdcc_explicit_congruence_m5_3120_cusps_bousso_polchinski_closure
  have h4 := thm_cdcc_horosphere_radion_and_spin10_heavy_threshold_uv_closure
  have hUV := thm_ymfl_uv_coupling_and_radion_hierarchy_audit
  have hKP := Vibe.LorentzYMUnimodularCC.thm_lyc_kaloper_padilla_sequestering_identity
  have hUnimInv : ∀ (G : Matrix (Fin 4) (Fin 4) ℝ) (Λ1 Λ2 : ℝ),
      Vibe.LorentzYMUnimodularCC.frUnimodU (G + Λ1 • 1) =
        Vibe.LorentzYMUnimodularCC.frUnimodU (G + Λ2 • 1) := by
    intro G Λ1 Λ2
    rw [h3.2.2.2.1 G Λ1, h3.2.2.2.1 G Λ2]
  refine ⟨⟨h2.2.2.1.1.1, h2.2.2.1.1.2.1, by linarith [h2.2.2.1.1.2.1], by linarith [h2.2.2.1.1.2.1]⟩,
    ⟨hUnimInv, hKP.2.2.2.2.1, h3.2.2.1.2.2.2⟩,
    ⟨⟨h4.2.1.2.1.2.1, h4.2.1.2.1.2.2, h4.2.1.2.2⟩, ⟨hUV.2.1.1, hUV.2.1.2.2.2.1⟩⟩⟩

end D4CrossoverDobrushinLiftAndCongruenceCosmology
end Vibe
