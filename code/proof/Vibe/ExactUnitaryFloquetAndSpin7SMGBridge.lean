module

public import Work.NonAmenableFloquetPrethermalization
public import Work.D4KoteckyPreissAndPurityBridge
public import Work.D4ChiralMeasureAndSMGRG
public import Vibe.CuspGrowth

/-!
# Exact Unitary Floquet Prethermalization, `D₄` Polymer-Purity Contraction, and Golterman-Shamir SMG Bridge

Direct Lean 4 bridge connecting the verified mathematical-physics results in
`Work.NonAmenableFloquetPrethermalization`, `Work.D4KoteckyPreissAndPurityBridge`, and
`Work.D4ChiralMeasureAndSMGRG` with the unconditional `{3, 4, 3, 4}` hyperbolic cusp growth
`Vibe.CuspGrowth` (`N_{D+1} ≥ 18 N_D`):

1. `Vibe.ExactUnitaryFloquetAndSpin7SMGBridge.thm_vibe_euf_true_two_step_unitary_floquet_resonance_and_adhh`
2. `Vibe.ExactUnitaryFloquetAndSpin7SMGBridge.thm_vibe_euf_d4_closed_surface_and_su2_tetrahedral_envelope`
3. `Vibe.ExactUnitaryFloquetAndSpin7SMGBridge.thm_vibe_euf_golterman_shamir_analytic_hasderiv_winding`
4. `Vibe.ExactUnitaryFloquetAndSpin7SMGBridge.thm_vibe_euf_d4_admissibility_conformal_and_dtheory`
5. `Vibe.ExactUnitaryFloquetAndSpin7SMGBridge.thm_vibe_euf_master_certificate_and_scope_boundary`

## Scope Boundary

Does not prove:
- Existence or Osterwalder-Schrader reconstruction of an interacting `a → 0+` 4D chiral
  `SU(5)` continuum limit on `D₄` or `D₄ × L₅`.
- Non-perturbative closure of the Clay Yang-Mills intermediate-coupling crossover window
  `(0.2375, 40.0)` uniformly in lattice volume.
- Infinite-volume C*-algebraic Lieb-Robinson bounds or eigenstate thermalization on `{3, 4, 3, 4}`.

All proofs are elementary and verified without `sorry`, `axiom`, or `native_decide`.
-/

set_option autoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace ExactUnitaryFloquetAndSpin7SMGBridge

open Work.NonAmenableFloquetPrethermalization
open Work.D4KoteckyPreissAndPurityBridge
open Work.D4ChiralMeasureAndSMGRG
open scoped Matrix BigOperators

/-! ## Theorem 1: Two-Step Unitary Floquet Resonance, ADHH Prethermalization, and `{3, 4, 3, 4}` Cusp Growth -/

/--
**Theorem 1 (`thm_vibe_euf_true_two_step_unitary_floquet_resonance_and_adhh`).**
Bridges `Work.NonAmenableFloquetPrethermalization` and `Vibe.CuspGrowth`:
1. Bounded-degree (`d = 24`) ADHH Magnus contraction ratio `0 < 2 d J / ω ≤ 1 / 2`, exponential
   residual bound `R ≤ C * (1 / 2)^n_*`, and exponential prethermal lifetime
   `τ_* = ε / Γ ≥ (ε / C) * 2^n_*`.
2. Exact microscopic two-step `2 × 2` unitary Floquet Umklapp resonance (`U_F = U_2 * U_1`,
   `U_Fᴴ U_F = 1`, `|⟨e_1, U_F e_0⟩|² = 1`, single-cycle energy gain `ΔE > 0`).
3. Unconditional `{3, 4, 3, 4}` hyperbolic cusp growth `cuspShell 0 = 1`,
   `cuspShell (D + 1) ≥ 18 * cuspShell D`, and `cuspShell D ≥ 18 ^ D`, yielding finite-time
   saturation on a closed amenable torus versus exponential boundary heat-sink dilution
   `E_0 / cuspShell D ≤ E_0 * (1 / 18)^D`.
-/
theorem thm_vibe_euf_true_two_step_unitary_floquet_resonance_and_adhh
    (C J ω R ε Γ ΔE Emax E0 : ℝ) (nStar : ℕ)
    (hC : 0 < C) (hJ : 0 < J) (hω : 4 * (coordinationDegree : ℝ) * J ≤ ω)
    (hR : R ≤ C * (adhhContractionRatio J ω) ^ nStar)
    (hε : 0 < ε) (hΓ_pos : 0 < Γ) (hΓ_bound : Γ ≤ C * (1 / 2 : ℝ) ^ nStar)
    (hΔE : 0 < ΔE) (hEmax : 0 < Emax) (hE0 : 0 ≤ E0) :
    (coordinationDegree = 24 ∧
      0 < adhhContractionRatio J ω ∧
      adhhContractionRatio J ω ≤ (1 / 2 : ℝ) ∧
      R ≤ C * (1 / 2 : ℝ) ^ nStar ∧
      0 < ε / Γ ∧
      (ε / C) * (2 : ℝ) ^ nStar ≤ ε / Γ) ∧
    (IsUnitary floquetStep1 ∧
      IsUnitary floquetStep2 ∧
      IsUnitary floquetTwoStep ∧
      inner2 excitedState (floquetTwoStep.mulVec groundState) = -Complex.I ∧
      Complex.normSq (inner2 excitedState (floquetTwoStep.mulVec groundState)) = 1 ∧
      twoLevelEnergy ΔE (floquetTwoStep.mulVec groundState) - twoLevelEnergy ΔE groundState = ΔE ∧
      0 < twoLevelEnergy ΔE (floquetTwoStep.mulVec groundState) - twoLevelEnergy ΔE groundState) ∧
    (Vibe.cuspShell 0 = 1 ∧
      (∀ D : ℕ, 18 * Vibe.cuspShell D ≤ Vibe.cuspShell (D + 1)) ∧
      (0 < Emax / Γ ∧ ∀ t : ℝ, Emax / Γ ≤ t → Emax ≤ Γ * t) ∧
      (∀ D : ℕ, 18 ^ D ≤ Vibe.cuspShell D ∧
        E0 / (Vibe.cuspShell D : ℝ) ≤ E0 * (1 / 18 : ℝ) ^ D)) := by
  have hADHH :=
    thm_work_nfp_bounded_degree_adhh_magnus_decay C J ω R nStar (le_of_lt hC) hJ hω hR
  have hLife :=
    thm_work_nfp_exponential_prethermal_lifetime C ε Γ nStar hC hε hΓ_pos hΓ_bound
  have hRes :=
    thm_work_nfp_exact_two_step_unitary_umklapp_resonance ΔE hΔE
  have hCusp := Vibe.thm_cusp_growth_ge_18
  have hSink :=
    thm_work_nfp_nonamenable_sink_vs_amenable_torus
      Emax Γ E0 Vibe.cuspShell hEmax hΓ_pos hE0 Vibe.cuspShell_zero_ge_one hCusp.2
  exact ⟨⟨rfl, hADHH.1, hADHH.2.1, hADHH.2.2.1, hLife.1, hLife.2⟩,
    hRes, ⟨hCusp.1, hCusp.2, hSink.1, hSink.2⟩⟩

/-! ## Theorem 2: `D₄` Minimal Closed Surfaces, Six-Forward-Link Positivity, and `SU(2)` Tetrahedral Envelope -/

/--
**Theorem 2 (`thm_vibe_euf_d4_closed_surface_and_su2_tetrahedral_envelope`).**
Bridges `Work.D4KoteckyPreissAndPurityBridge`:
1. Exact `D₄` versus `ℤ⁴` minimal closed 2-surface combinatorics (`N₄(D₄) = 3 < 4 = N₆(ℤ⁴)`,
   `F_min(D₄) = 4 < 6 = F_min(ℤ⁴)`, `8` triangles per edge, `3` tetrahedra per triangle) and
   matched-coupling activity identity `((2 β_{D₄}) / 4)^6 = 4 β_{D₄}^2 (β_{D₄} / 4)^4`.
2. Six-forward-link `D₄` transfer-matrix reflection positivity (`forwardRoot` geometry,
   Hermiticity and positive semidefiniteness of `Kᴴ K` and `∑_{r : Fin 6} (L r)ᴴ (L r)`).
3. `SU(2)` tetrahedral character envelope bound `3 * su2TetrahedralCharPartialSum u M < 1`
   for `0 ≤ u ≤ 1 / 2`, together with doubly-exponential `1468` finite-box purity contraction.
-/
theorem thm_vibe_euf_d4_closed_surface_and_su2_tetrahedral_envelope :
    ((∀ i : Fin 24, d4TriCountOnOriginEdge i = 8) ∧
      (∀ i j : Fin 24, i.val < j.val → dot4Z (Work.Base.D4.root24 i) (Work.Base.D4.root24 j) = 1 →
        d4TetCountOnOriginTriangle i j = n4D4) ∧
      (n4D4 = 3 ∧ n6Z4 = 4 ∧ (4 : ℕ) < 6 ∧ n4D4 < n6Z4) ∧
      (∀ betaD4 : ℝ, ((2 * betaD4) / 4) ^ 6 = 4 * betaD4 ^ 2 * (betaD4 / 4) ^ 4)) ∧
    ((∀ j : Fin 6, forwardRoot j 0 = 1) ∧
      (∀ j : Fin 6, dot4Z (forwardRoot j) (forwardRoot j) = 2) ∧
      Function.Injective forwardRoot ∧
      (∀ {m d : ℕ} (K : Matrix (Fin m) (Fin d) ℂ),
        (Kᴴ * K)ᴴ = Kᴴ * K ∧ ∀ v : Fin d → ℂ, 0 ≤ quadFormRe (Kᴴ * K) v) ∧
      (∀ {m d : ℕ} (L : Fin 6 → Matrix (Fin m) (Fin d) ℂ),
        (∑ r : Fin 6, (L r)ᴴ * L r)ᴴ = (∑ r : Fin 6, (L r)ᴴ * L r) ∧
        ∀ v : Fin d → ℂ, 0 ≤ quadFormRe (∑ r : Fin 6, (L r)ᴴ * L r) v)) ∧
    ((∀ (u : ℝ) (M : ℕ), 0 ≤ u → u < 1 →
        su2TetrahedralCharPartialSum u M ≤ u ^ 4 * (2 - u ^ 4) / (1 - u ^ 4) ^ 2) ∧
      (∀ (u : ℝ) (M : ℕ), 0 ≤ u → u ≤ 1 / 2 →
        (n4D4 : ℝ) * su2TetrahedralCharPartialSum u M < 1) ∧
      (∀ (Δ : ℕ → ℝ) (n0 : ℕ),
        (∀ n, 0 ≤ Δ n) →
        (∀ n, Δ (2 * n) ≤ 1468 * (Δ n) ^ 2) →
        ∀ k : ℕ, 1468 * Δ (2 ^ k * n0) ≤ (1468 * Δ n0) ^ (2 ^ k)) ∧
      (∀ (Δ : ℕ → ℝ) (n0 : ℕ),
        (∀ n, 0 ≤ Δ n) →
        (∀ n, Δ (2 * n) ≤ 1468 * (Δ n) ^ 2) →
        0 < 1468 * Δ n0 → 1468 * Δ n0 < 1 →
        ∀ k : ℕ,
          1468 * Δ (2 ^ k * n0) < 1 ∧
          (1468 * Δ n0) ^ (2 ^ (k + 1)) < (1468 * Δ n0) ^ (2 ^ k))) := by
  have hSurf := thm_work_dkp_d4_vs_z4_exact_minimal_closed_surfaces
  have hPos := thm_work_dkp_six_forward_link_transfer_positivity
  have hEnv := thm_work_dkp_su2_tetrahedral_character_envelope_and_purity_doubling
  exact ⟨⟨hSurf.1, hSurf.2.1, hSurf.2.2.2.1, hSurf.2.2.2.2.1⟩,
    ⟨hPos.1, hPos.2.1, hPos.2.2.1, hPos.2.2.2.2.1, hPos.2.2.2.2.2⟩,
    hEnv⟩

/-! ## Theorem 3: Golterman-Shamir Analytic `HasDerivAt` Logarithmic-Derivative Winding -/

/--
**Theorem 3 (`thm_vibe_euf_golterman_shamir_analytic_hasderiv_winding`).**
Bridges `Work.D4ChiralMeasureAndSMGRG`'s genuine Mathlib `HasDerivAt` analytic
logarithmic-derivative winding decomposition:
1. Exact Lehmann spectral sum `(1 / 2) / (ω - Δ) + (1 / 2) / (ω + Δ) = G_SMG(Δ, ω)`.
2. Symmetric Luttinger zero `G_SMG(Δ, 0) = 0`, contrasted with the symmetry-breaking Dirac mass
   control `G_Dirac(m, 0) = -1 / m ≠ 0`.
3. Genuine Mathlib `HasDerivAt` for `G_SMG(Δ, ·)` giving logarithmic derivative
   `G_SMG'(ω) / G_SMG(ω) = 1 / ω - 2 ω / (ω² - Δ²)` (`+1` winding residue at `ω = 0`),
   opposite to the free chiral pole `G_free'(ω) / G_free(ω) = -1 / ω` (`-1` residue).
-/
theorem thm_vibe_euf_golterman_shamir_analytic_hasderiv_winding
    (Delta m omega : ℝ) (hm : m ≠ 0) (hω : omega ≠ 0)
    (hden : omega ^ 2 - Delta ^ 2 ≠ 0) :
    ((1 / 2 : ℝ) / (omega - Delta) + (1 / 2 : ℝ) / (omega + Delta) = G_SMG Delta omega) ∧
    (G_SMG Delta 0 = 0) ∧
    (G_Dirac m 0 = -(1 / m) ∧ G_Dirac m 0 ≠ 0) ∧
    (HasDerivAt (G_SMG Delta) (-(omega ^ 2 + Delta ^ 2) / (omega ^ 2 - Delta ^ 2) ^ 2) omega ∧
      (-(omega ^ 2 + Delta ^ 2) / (omega ^ 2 - Delta ^ 2) ^ 2) / G_SMG Delta omega =
        1 / omega - 2 * omega / (omega ^ 2 - Delta ^ 2)) ∧
    (HasDerivAt G_free (-(1 / omega ^ 2)) omega ∧
      (-(1 / omega ^ 2)) / G_free omega = -(1 / omega)) :=
  thm_work_dcm_golterman_shamir_luttinger_zero_analytic_winding Delta m omega hm hω hden

/-! ## Theorem 4: `D₄` Admissibility, Conformal Fixed-Point Escape, and `D₄ × L₅` D-Theory -/

/--
**Theorem 4 (`thm_vibe_euf_d4_admissibility_conformal_and_dtheory`).**
Bridges `Work.D4ChiralMeasureAndSMGRG`:
1. Sharp `D₄` (`1 / 24`) versus `ℤ⁴` (`1 / 30`) Lüscher admissibility threshold with ratio `5 / 4`,
   positive `2 × 2` Wilson-Dirac spectral gap below threshold, `ε = 1 / 27` separation witness,
   and exact zero-mode collapse at `ε = ε_adm`.
2. Discrete Lüscher measure-current plaquette curvature gauge invariance and periodic 2-torus
   Stokes cancellation.
3. Conformal fixed-point power-law suppression `(10⁻¹⁹)^γ ≤ 10⁻¹⁵` for `γ ≥ 15 / 19`,
   perturbative logarithmic wall `10⁻¹⁵ < 1 / 45`, and `D₄ × L₅` D-theory strictly increasing,
   unbounded exponential correlation length `ξ(L₅) = ξ₀ exp(ρ L₅)`.
-/
theorem thm_vibe_euf_d4_admissibility_conformal_and_dtheory
    {L : ℕ} [NeZero L] (Ax Ay θ Φ : Fin L × Fin L → ℝ)
    (gamma xi0 rho M : ℝ) (hgamma : (15 / 19 : ℝ) ≤ gamma)
    (hxi0 : 0 < xi0) (hrho : 0 < rho) :
    ((epsAdmZ4 < epsAdmD4 ∧ epsAdmD4 / epsAdmZ4 = 5 / 4) ∧
      (∀ eps epsAdm : ℝ, 0 < epsAdm → eps < epsAdm →
        wilsonKernel2x2 eps epsAdm * wilsonKernel2x2 eps epsAdm =
          ((1 - eps / epsAdm) ^ 2) • (1 : Matrix (Fin 2) (Fin 2) ℝ) ∧
        0 < (1 - eps / epsAdm) ^ 2) ∧
      (epsAdmZ4 < (1 / 27 : ℝ) ∧ (1 / 27 : ℝ) < epsAdmD4 ∧
        wilsonKernel2x2 (1 / 27) epsAdmD4 * wilsonKernel2x2 (1 / 27) epsAdmD4 =
          (1 / 81 : ℝ) • (1 : Matrix (Fin 2) (Fin 2) ℝ)) ∧
      (∀ epsAdm : ℝ, epsAdm ≠ 0 →
        chiralProbeVec ≠ 0 ∧ wilsonKernel2x2 epsAdm epsAdm *ᵥ chiralProbeVec = 0)) ∧
    ((∀ p : Fin L × Fin L,
        discretePlaquetteCurvature (gaugeTransformX Ax θ) (gaugeTransformY Ay θ) p =
          discretePlaquetteCurvature Ax Ay p) ∧
      ((∑ x : Fin L, ∑ y : Fin L, discretePlaquetteCurvature Ax Ay (x, y)) = 0)) ∧
    ((((10 : ℝ) ^ (-19 : ℝ)) ^ gamma ≤ (10 : ℝ) ^ (-15 : ℝ)) ∧
      ((10 : ℝ) ^ (-15 : ℝ) < (1 / 45 : ℝ)) ∧
      (∀ L5 L5' : ℕ, L5 < L5' →
        dTheoryCorrelationLength xi0 rho L5 < dTheoryCorrelationLength xi0 rho L5') ∧
      (∃ L5 : ℕ, M ≤ dTheoryCorrelationLength xi0 rho L5)) := by
  have hAdm := thm_work_dcm_luscher_admissibility_d4_vs_z4
  have hStokes := thm_work_dcm_luscher_measure_current_stokes_integrability Ax Ay θ Φ
  have hConf := thm_work_dcm_conformal_fp_vs_log_wall_and_dtheory gamma xi0 rho M hgamma hxi0 hrho
  exact ⟨hAdm, ⟨hStokes.1, hStokes.2.2⟩, hConf⟩

/-! ## Theorem 5: Unified Master Certificate and Explicit Scope Boundary -/

/--
**Theorem 5 (`thm_vibe_euf_master_certificate_and_scope_boundary`).**
Unified master certificate combining Theorems 1–4 together with the formal intermediate-coupling
crossover-window scope boundary `(0.2375, 40.0)` from `Work.D4KoteckyPreissAndPurityBridge`.

**Does not prove:**
- Non-perturbative `a → 0+` interacting 4D chiral `SU(5)` continuum limit or Osterwalder-Schrader
  reconstruction on `D₄` or `D₄ × L₅`.
- Closure of the Clay Yang-Mills intermediate-coupling crossover window `(0.2375, 40.0)` uniformly
  in lattice volume.
- Non-perturbative absence of light composite mirror states or gauge-anomaly obstructions in the
  full interacting 4D `SU(5)` path integral.
- Infinite-volume C*-algebraic Lieb-Robinson bounds or asymptotic eigenstate thermalization on
  `{3, 4, 3, 4}`.
-/
theorem thm_vibe_euf_master_certificate_and_scope_boundary
    {L : ℕ} [NeZero L] (Ax Ay θ Φ : Fin L × Fin L → ℝ)
    (C J ω R ε Γ ΔE Emax E0 : ℝ) (nStar : ℕ)
    (Delta m omega gamma xi0 rho M : ℝ)
    (hC : 0 < C) (hJ : 0 < J) (hω : 4 * (coordinationDegree : ℝ) * J ≤ ω)
    (hR : R ≤ C * (adhhContractionRatio J ω) ^ nStar)
    (hε : 0 < ε) (hΓ_pos : 0 < Γ) (hΓ_bound : Γ ≤ C * (1 / 2 : ℝ) ^ nStar)
    (hΔE : 0 < ΔE) (hEmax : 0 < Emax) (hE0 : 0 ≤ E0)
    (hm : m ≠ 0) (homega : omega ≠ 0) (hden : omega ^ 2 - Delta ^ 2 ≠ 0)
    (hgamma : (15 / 19 : ℝ) ≤ gamma) (hxi0 : 0 < xi0) (hrho : 0 < rho) :
    ((R ≤ C * (1 / 2 : ℝ) ^ nStar ∧ (ε / C) * (2 : ℝ) ^ nStar ≤ ε / Γ) ∧
      (IsUnitary floquetTwoStep ∧
        Complex.normSq (inner2 excitedState (floquetTwoStep.mulVec groundState)) = 1 ∧
        twoLevelEnergy ΔE (floquetTwoStep.mulVec groundState) - twoLevelEnergy ΔE groundState = ΔE) ∧
      (∀ D : ℕ, 18 ^ D ≤ Vibe.cuspShell D ∧
        E0 / (Vibe.cuspShell D : ℝ) ≤ E0 * (1 / 18 : ℝ) ^ D)) ∧
    (n4D4 = 3 ∧ n6Z4 = 4 ∧
      (∀ (u : ℝ) (M' : ℕ), 0 ≤ u → u ≤ 1 / 2 →
        (n4D4 : ℝ) * su2TetrahedralCharPartialSum u M' < 1) ∧
      (∀ {m' d' : ℕ} (K : Matrix (Fin m') (Fin d') ℂ) (v : Fin d' → ℂ),
        0 ≤ quadFormRe (Kᴴ * K) v) ∧
      (∀ (Δ : ℕ → ℝ) (n0 : ℕ),
        (∀ n, 0 ≤ Δ n) →
        (∀ n, Δ (2 * n) ≤ 1468 * (Δ n) ^ 2) →
        ∀ k : ℕ, 1468 * Δ (2 ^ k * n0) ≤ (1468 * Δ n0) ^ (2 ^ k))) ∧
    (G_SMG Delta 0 = 0 ∧ G_Dirac m 0 = -(1 / m) ∧
      HasDerivAt (G_SMG Delta) (-(omega ^ 2 + Delta ^ 2) / (omega ^ 2 - Delta ^ 2) ^ 2) omega ∧
      HasDerivAt G_free (-(1 / omega ^ 2)) omega) ∧
    (epsAdmZ4 < epsAdmD4 ∧ epsAdmD4 / epsAdmZ4 = 5 / 4 ∧
      ((∑ x : Fin L, ∑ y : Fin L, discretePlaquetteCurvature Ax Ay (x, y)) = 0) ∧
      (((10 : ℝ) ^ (-19 : ℝ)) ^ gamma ≤ (10 : ℝ) ^ (-15 : ℝ)) ∧
      (∃ L5 : ℕ, M ≤ dTheoryCorrelationLength xi0 rho L5)) ∧
    (crossoverWindowLower = 19 / 80 ∧ crossoverWindowUpper = 40 ∧
      ∃ P : ℝ → Prop,
        (∀ β : ℝ, 0 ≤ β → β ≤ crossoverWindowLower → P β) ∧
        (∀ β : ℝ, crossoverWindowUpper ≤ β → P β) ∧
        ∃ β : ℝ, crossoverWindowLower < β ∧ β < crossoverWindowUpper ∧ ¬ P β) := by
  have h1 := thm_vibe_euf_true_two_step_unitary_floquet_resonance_and_adhh
    C J ω R ε Γ ΔE Emax E0 nStar hC hJ hω hR hε hΓ_pos hΓ_bound hΔE hEmax hE0
  have h2 := thm_vibe_euf_d4_closed_surface_and_su2_tetrahedral_envelope
  have h3 := thm_vibe_euf_golterman_shamir_analytic_hasderiv_winding Delta m omega hm homega hden
  have h4 := thm_vibe_euf_d4_admissibility_conformal_and_dtheory Ax Ay θ Φ gamma xi0 rho M hgamma hxi0 hrho
  have hScope := thm_work_dkp_master_certificate_and_scope_boundary
  exact ⟨⟨⟨h1.1.2.2.2.1, h1.1.2.2.2.2.2⟩,
      ⟨h1.2.1.2.2.1, h1.2.1.2.2.2.2.1, h1.2.1.2.2.2.2.2.1⟩, h1.2.2.2.2.2⟩,
    ⟨h2.1.2.2.1.1, h2.1.2.2.1.2.1, h2.2.2.2.1,
      fun K v => (h2.2.1.2.2.2.1 K).2 v, h2.2.2.2.2.1⟩,
    ⟨h3.2.1, h3.2.2.1.1, h3.2.2.2.1.1, h3.2.2.2.2.1⟩,
    ⟨h4.1.1.1, h4.1.1.2, h4.2.1.2, h4.2.2.1, h4.2.2.2.2.2⟩,
    ⟨hScope.1.1, hScope.1.2.1, hScope.2.1⟩⟩

end ExactUnitaryFloquetAndSpin7SMGBridge
end Vibe
