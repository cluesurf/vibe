module

public import Vibe.CoxeterTransport
public import Vibe.CuspGrowth
public import Work.UnitaryMatrixWilsonHaarDobrushinAndPeterWeyl
public import Work.OsterwalderSchraderReconstructionAndBalabanCoercivity
public import Work.ReggeCurvatureContinuumLimitAndNonAbelianBianchi
public import Work.InfiniteVolumeLiebRobinsonADHHAndHomologicalCodes
public import Work.InfiniteDimStoneVonNeumannTomitaTypeIIIAndPetz
public import Work.NonEuclideanSchlafliDataProcessingAndTwoLoopRGE

/-!
# Vibe Theory: Continuum Yang-Mills, Regge Gravity, Infinite-Volume Dynamics, and Stone/Type-III QFT Bridge

Scope: Six constructive headline theorems bridging six `Work` mathematical-physics modules
(`Work.UnitaryMatrixWilsonHaarDobrushinAndPeterWeyl`,
`Work.OsterwalderSchraderReconstructionAndBalabanCoercivity`,
`Work.ReggeCurvatureContinuumLimitAndNonAbelianBianchi`,
`Work.InfiniteVolumeLiebRobinsonADHHAndHomologicalCodes`,
`Work.InfiniteDimStoneVonNeumannTomitaTypeIIIAndPetz`, and
`Work.NonEuclideanSchlafliDataProcessingAndTwoLoopRGE`) alongside `Vibe.CoxeterTransport` and
`Vibe.CuspGrowth`:

1. `thm_cyrs_unitary_wilson_dobrushin_fekete_and_peter_weyl`: Arbitrary-`N` `U(N)` Wilson
   plaquette Haar OS reflection positivity and partition bounds, Dobrushin uniqueness with
   boundary-independent infinite-volume DLR convergence, Fekete infinite-volume pressure limits
   with Ursell cluster-expansion analyticity, and compact-group Schur/Peter-Weyl orthogonality.
2. `thm_cyrs_os_reconstruction_balaban_coercivity_and_crossover`: Constructive OS pre-Hilbert
   quotient, contraction transfer semigroup, Hamiltonian spectral gap, and holomorphic Laplace
   resolvent; rooted spanning-tree axial gauge fixing and arbitrary-`N` `U(N)` quadratic Wilson
   coercivity; `SU(N)` 1/2-loop asymptotic freedom and Balaban large-field Peierls suppression;
   and conditional continuum mass-gap crossover reduction.
3. `thm_cyrs_regge_continuum_bianchi_graviton_and_curved_schlafli`: Non-Abelian `SO(4)` ordered
   loop-holonomy Bianchi identity and second-order BCH balance, 2D/4D Cheeger-Müller-Schrader
   `O(h²)` geodesic curvature-measure convergence (including unconditional `S² × S²`), 4D
   linearized Pauli-Fierz 2-TT graviton polarization proof, `D₄` `O(a⁴)` vs `ℤ⁴` `O(a²)` graviton
   isotropy, and curved `S², H², S³, H³` non-Euclidean Schläfli identity.
4. `thm_cyrs_infinite_volume_lr_adhh_gap_bootstrap_and_homological_codes`: Infinite-volume
   Lieb-Robinson Cauchy thermodynamic limit, extensive-norm local ADHH Floquet-Magnus
   prethermalization, Weyl eigenvalue stability and Gosset-Mozgunov quadratic gap bootstrap,
   `ZMod 3` hypergraph and 4D homological product codes `T⁴_L` (`d = L²`, `2 L` energy barrier),
   paired alongside `Vibe.CoxeterTransport` and `Vibe.CuspGrowth`.
5. `thm_cyrs_infinite_dim_stone_tomita_type_iii_haag_and_quantum_dpi`: Infinite-dimensional
   unbounded Stone's theorem (`H* = H`), full biconditional Petz relative-entropy equality
   recovery, Tomita-Takesaki modular conjugation and Powers Type `III_λ` non-traciality,
   Haag / Shale-Stinespring Bogoliubov unitary inequivalence, and Quantum Data Processing
   Inequality plus Strong Subadditivity of von Neumann entropy.
6. `thm_cyrs_master_scope_boundary`: Unified summary certificate of the Tier-A mathematical
   invariants paired alongside `Vibe.CoxeterTransport` / `Vibe.CuspGrowth` and explicit Tier-C
   open-frontier markers (`continuumYangMillsCrossoverOpen = true`,
   `nonPerturbativeQuantumGravityMeasureOpen = true`, `interacting4DTypeIII1NetOpen = true`).

Does not prove: Non-perturbative continuum 4D `SU(N)` Yang-Mills crossover or Clay Millennium mass
gap without bulk phase transition, a non-perturbative quantum gravity path-integral measure over
4-geometries, or an interacting 4D Haag-Kastler Type `III_1` local quantum field net.
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace ContinuumYangMillsReggeAndStoneQFTBridge

open Filter Set Topology MeasureTheory MeasureTheory.Measure
open scoped BigOperators Nat Matrix Matrix.Norms.Frobenius ComplexOrder ComplexConjugate
open Work.HaarGaugeReflectionPositivityAndClusterConvergence hiding osNullSpace
open Work.InfiniteVolumeWilsonOSAndUrsellClusterAnalyticity
open Work.UnitaryMatrixWilsonHaarDobrushinAndPeterWeyl
open Work.OsterwalderSchraderReconstructionAndBalabanCoercivity
open Work.SpectralMourreDispersiveAndKnabeGapTransfer
open Work.ReggeCurvatureContinuumLimitAndNonAbelianBianchi
open Work.BanachOperatorLieTrotterAndLiebRobinson hiding comm
open Work.CliffordSpin10TrialityAndModularHomology
open Work.InfiniteVolumeLiebRobinsonADHHAndHomologicalCodes
open Work.FiniteDimStoneConverseAndNonAmenableKMSModular hiding comm
open Work.InfiniteDimStoneVonNeumannTomitaTypeIIIAndPetz
open Work.NonEuclideanSchlafliDataProcessingAndTwoLoopRGE

/-! ## Section 1: Arbitrary-`N` `U(N)` Wilson Haar OS, Dobrushin Limit, Fekete/Ursell & Peter-Weyl -/

/-- **Headline Theorem 1 (Unitary Wilson Haar OS, Dobrushin Limit, Fekete/Ursell & Peter-Weyl):**
    Bridges the four non-Abelian lattice gauge and thermodynamic-limit pillars of
    `Work.UnitaryMatrixWilsonHaarDobrushinAndPeterWeyl`:
    1. Arbitrary-`N` `U(N)` Wilson plaquette Haar OS reflection positivity, Hermitian symmetry,
       Cauchy-Schwarz, and two-sided exponential finite-volume partition bounds
       `exp(-β m N) ≤ Z ≤ exp(β m N)`.
    2. Dobrushin uniqueness, full-sweep Wasserstein oscillation contraction `totalOsc(T f) ≤ α totalOsc(f)`,
       DLR state uniqueness, and boundary-condition-independent infinite-volume Cauchy convergence.
    3. Fekete subadditive/superadditive infinite-volume pressure limit existence on uniform
       Kotecký-Preiss volumes, exact Ursell cluster-expansion exponential identity on `‖z‖ < 1`,
       and geometric Cauchy polydisk truncation bounds.
    4. Compact-group Haar intertwiner equivariance, Schur's lemma, Peter-Weyl matrix-coefficient
       orthogonality, and irreducible character orthonormality.

    Does not prove: Continuum `a → 0` 4D Yang-Mills existence or mass gap across the weak-to-strong
    crossover, or a single coupled `SU(N)` Dobrushin-to-Balaban crossover estimate at arbitrary `β`. -/
theorem thm_cyrs_unitary_wilson_dobrushin_fekete_and_peter_weyl :
    -- (1) Arbitrary-`N` `U(N)` Wilson plaquette Haar OS positivity & partition bounds
    (∀ (E Epos Eneg E₀ : Type) [Fintype E] [Fintype Epos] [Fintype Eneg] [Fintype E₀]
      (N m : ℕ)
      (μ : Measure (Matrix.unitaryGroup (Fin N) ℂ))
      [IsHaarMeasure μ] [IsProbabilityMeasure μ]
      (P : HalfSpacePartition E Epos Eneg E₀)
      (Wpos : (Epos → Matrix.unitaryGroup (Fin N) ℂ) → ℂ),
      BoundedMeasurable Wpos →
      ∀ (β : ℝ), 0 ≤ β →
      ∀ (V : Fin m → (Epos → Matrix.unitaryGroup (Fin N) ℂ) →
          (E₀ → Matrix.unitaryGroup (Fin N) ℂ) → Matrix.unitaryGroup (Fin N) ℂ),
        (∀ p, Measurable (Function.uncurry (V p))) →
        (CompactSpace (Matrix.unitaryGroup (Fin N) ℂ) ∧
          ∃! ν : Measure (Matrix.unitaryGroup (Fin N) ℂ),
            IsHaarMeasure ν ∧ IsProbabilityMeasure ν) ∧
        (∀ Vneg Vpos : Matrix.unitaryGroup (Fin N) ℂ,
          ((Vneg⁻¹ * Vpos : Matrix.unitaryGroup (Fin N) ℂ).1.trace).re =
            (∑ a : Fin N, ∑ b : Fin N, starRingEnd ℂ (Vneg.1 a b) * Vpos.1 a b).re ∧
          ((((Vneg⁻¹ * Vpos : Matrix.unitaryGroup (Fin N) ℂ).1.trace).re : ℝ) : ℂ) =
            ((1 / 2 : ℝ) : ℂ) * ∑ a : Fin N, ∑ b : Fin N,
              (starRingEnd ℂ (Vneg.1 a b) * Vpos.1 a b +
                starRingEnd ℂ (Vpos.1 a b) * Vneg.1 a b)) ∧
        (∀ g U : Matrix.unitaryGroup (Fin N) ℂ,
          ((g * U * g⁻¹ : Matrix.unitaryGroup (Fin N) ℂ).1.trace).re = (U.1.trace).re) ∧
        (∀ F : (Epos → Matrix.unitaryGroup (Fin N) ℂ) → ℂ, BoundedMeasurable F →
          0 ≤ (wilsonMatrixOsForm μ P Wpos β V F F).re ∧
          (wilsonMatrixOsForm μ P Wpos β V F F).im = 0) ∧
        (∀ F G_obs : (Epos → Matrix.unitaryGroup (Fin N) ℂ) → ℂ,
          BoundedMeasurable F → BoundedMeasurable G_obs →
          wilsonMatrixOsForm μ P Wpos β V G_obs F =
            starRingEnd ℂ (wilsonMatrixOsForm μ P Wpos β V F G_obs) ∧
          ‖wilsonMatrixOsForm μ P Wpos β V F G_obs‖ ^ 2 ≤
            (wilsonMatrixOsForm μ P Wpos β V F F).re *
              (wilsonMatrixOsForm μ P Wpos β V G_obs G_obs).re) ∧
        (0 < ∫ U : E → Matrix.unitaryGroup (Fin N) ℂ,
            Real.exp (β * wilsonMatrixAction P V U) ∂(Measure.pi fun _ : E => μ) ∧
          Real.exp (-(β * (m : ℝ) * (N : ℝ))) ≤
            ∫ U : E → Matrix.unitaryGroup (Fin N) ℂ,
              Real.exp (β * wilsonMatrixAction P V U) ∂(Measure.pi fun _ : E => μ) ∧
          ∫ U : E → Matrix.unitaryGroup (Fin N) ℂ,
              Real.exp (β * wilsonMatrixAction P V U) ∂(Measure.pi fun _ : E => μ) ≤
            Real.exp (β * (m : ℝ) * (N : ℝ)))) ∧
    -- (2) Dobrushin uniqueness, Wasserstein contraction & infinite-volume DLR limit
    (∀ (S : Type) [Nonempty S] (spec : DobrushinSpec S),
      (∀ (Λ : Finset ℕ) (f : (ℕ → S) → ℝ), BoundedObs f → DependsOnlyOn Λ f → DobrushinObs f) ∧
      (∀ f : (ℕ → S) → ℝ, DobrushinObs f → ∀ ω η : ℕ → S, |f ω - f η| ≤ totalOsc f) ∧
      (∀ (i : ℕ) (f : (ℕ → S) → ℝ), BoundedObs f →
        siteOsc (spec.γ i f) i = 0 ∧
        ∀ j : ℕ, j ≠ i → siteOsc (spec.γ i f) j ≤ siteOsc f j + spec.C i j * siteOsc f i) ∧
      (∀ f : (ℕ → S) → ℝ, DobrushinObs f →
        DobrushinObs (dobrushinFullSweep spec f) ∧
        totalOsc (dobrushinFullSweep spec f) ≤ spec.α * totalOsc f ∧
        ∀ k : ℕ, DobrushinObs ((dobrushinFullSweep spec)^[k] f) ∧
          totalOsc ((dobrushinFullSweep spec)^[k] f) ≤ spec.α ^ k * totalOsc f) ∧
      (∃ μ_inf : ((ℕ → S) → ℝ) → ℝ,
        (∀ f : (ℕ → S) → ℝ, DobrushinObs f → ∀ ω : ℕ → S,
          Tendsto (fun k : ℕ => (dobrushinFullSweep spec)^[k] f ω) atTop (𝓝 (μ_inf f)) ∧
          ∀ k : ℕ, |(dobrushinFullSweep spec)^[k] f ω - μ_inf f| ≤ spec.α ^ k * totalOsc f) ∧
        (∀ (μ₁ μ₂ : ProbExpectation S),
          (∀ g : (ℕ → S) → ℝ, DobrushinObs g → μ₁.eval (dobrushinFullSweep spec g) = μ₁.eval g) →
          (∀ g : (ℕ → S) → ℝ, DobrushinObs g → μ₂.eval (dobrushinFullSweep spec g) = μ₂.eval g) →
          ∀ f : (ℕ → S) → ℝ, DobrushinObs f →
            (∀ k : ℕ, |μ₁.eval f - μ₂.eval f| ≤ spec.α ^ k * totalOsc f) ∧
            μ₁.eval f = μ_inf f ∧ μ₂.eval f = μ_inf f ∧ μ₁.eval f = μ₂.eval f) ∧
        (∀ (μ₁ μ₂ : ProbExpectation S),
          (∀ i : ℕ, ∀ g : (ℕ → S) → ℝ, DobrushinObs g → μ₁.eval (spec.γ i g) = μ₁.eval g) →
          (∀ i : ℕ, ∀ g : (ℕ → S) → ℝ, DobrushinObs g → μ₂.eval (spec.γ i g) = μ₂.eval g) →
          ∀ f : (ℕ → S) → ℝ, DobrushinObs f →
            μ₁.eval f = μ_inf f ∧ μ₂.eval f = μ_inf f ∧ μ₁.eval f = μ₂.eval f) ∧
        (∀ (μ_seq : ℕ → ProbExpectation S),
          (∀ n i : ℕ, i < n → ∀ g : (ℕ → S) → ℝ, DobrushinObs g →
            (μ_seq n).eval (spec.γ i g) = (μ_seq n).eval g) →
          (∀ f : (ℕ → S) → ℝ, DobrushinObs f →
            CauchySeq (fun n : ℕ => (μ_seq n).eval f) ∧
            Tendsto (fun n : ℕ => (μ_seq n).eval f) atTop (𝓝 (μ_inf f))) ∧
          (∀ i : ℕ, ∀ f : (ℕ → S) → ℝ, DobrushinObs f → μ_inf (spec.γ i f) = μ_inf f)))) ∧
    -- (3) Fekete subadditive/superadditive pressure & Ursell cluster-expansion convergence
    ((∀ a : ℕ → ℝ,
        (∀ m n : ℕ, 1 ≤ m → 1 ≤ n → a (m + n) ≤ a m + a n) →
        (∃ c : ℝ, ∀ n : ℕ, 1 ≤ n → c * (n : ℝ) ≤ a n) →
        Tendsto (fun n : ℕ => a n / (n : ℝ)) atTop
          (𝓝 (sInf { x : ℝ | ∃ k : ℕ, 1 ≤ k ∧ x = a k / (k : ℝ) }))) ∧
      (∀ (Poly : Type) [DecidableEq Poly]
        (incompat : Poly → Poly → Prop) [DecidableRel incompat],
        (∀ γ, incompat γ γ) →
        (∀ γ₁ γ₂, incompat γ₁ γ₂ → incompat γ₂ γ₁) →
        ∀ (R a : Poly → ℝ) (w : Poly → ℂ) (Λ : ℕ → Finset Poly) (M : ℝ),
        0 ≤ M →
        (∀ n : ℕ, 1 ≤ n →
          (Λ n).card = n ∧
          RadiusKoteckyPreissCond incompat R a (Λ n) ∧
          w ∈ ClosedPolymerPolydisk R (Λ n) ∧
          (∀ γ ∈ Λ n, max (a γ) (R γ) ≤ M)) →
        ((∀ m n : ℕ, 1 ≤ m → 1 ≤ n →
            ‖polymerZ incompat w (Λ (m + n))‖ ≤
              ‖polymerZ incompat w (Λ m)‖ * ‖polymerZ incompat w (Λ n)‖) →
          ∃ p_inf : ℝ, -M ≤ p_inf ∧ p_inf ≤ M ∧
            Tendsto (fun n : ℕ => (1 / (n : ℝ)) * Real.log ‖polymerZ incompat w (Λ n)‖) atTop
              (𝓝 p_inf)) ∧
        ((∀ m n : ℕ, 1 ≤ m → 1 ≤ n →
            ‖polymerZ incompat w (Λ m)‖ * ‖polymerZ incompat w (Λ n)‖ ≤
              ‖polymerZ incompat w (Λ (m + n))‖) →
          ∃ p_inf : ℝ, -M ≤ p_inf ∧ p_inf ≤ M ∧
            Tendsto (fun n : ℕ => (1 / (n : ℝ)) * Real.log ‖polymerZ incompat w (Λ n)‖) atTop
              (𝓝 p_inf))) ∧
      (∀ (Poly : Type) [DecidableEq Poly]
        (incompat : Poly → Poly → Prop) [DecidableRel incompat],
        (∀ γ, incompat γ γ) →
        (∀ γ₁ γ₂, incompat γ₁ γ₂ → incompat γ₂ γ₁) →
        ∀ (R a : Poly → ℝ) (Λ : Finset Poly),
        RadiusKoteckyPreissCond incompat R a Λ →
        ∀ w ∈ ClosedPolymerPolydisk R Λ,
          (∀ r : ℝ, 0 ≤ r → r < 1 →
            Summable (fun k : ℕ => ‖polymerUrsellCoeff incompat w Λ k‖ * r ^ k)) ∧
          (∀ z : ℂ, ‖z‖ < 1 →
            Summable (fun k : ℕ => polymerUrsellCoeff incompat w Λ k * z ^ k) ∧
            Complex.exp (∑' k : ℕ, polymerUrsellCoeff incompat w Λ k * z ^ k) =
              polymerZ incompat (fun γ => z * w γ) Λ ∧
            Real.log ‖polymerZ incompat (fun γ => z * w γ) Λ‖ =
              (∑' k : ℕ, polymerUrsellCoeff incompat w Λ k * z ^ k).re)) ∧
      (∀ (u : ℕ → ℂ) (R C r : ℝ), 0 < R → 0 ≤ C → (∀ k : ℕ, ‖u k‖ * R ^ k ≤ C) →
        0 ≤ r → r < R →
        Summable (fun k : ℕ => ‖u k‖ * r ^ k) ∧
        (∑' k : ℕ, ‖u k‖ * r ^ k) ≤ C / (1 - r / R) ∧
        ∀ z : ℂ, ‖z‖ ≤ r →
          Summable (fun k : ℕ => u k * z ^ k) ∧
          ∀ N : ℕ,
            ‖(∑' k : ℕ, u k * z ^ k) - ∑ k ∈ Finset.range N, u k * z ^ k‖ ≤
              C * (r / R) ^ N / (1 - r / R))) ∧
    -- (4) Compact-group Schur lemma & Peter-Weyl orthogonality
    (∀ (G : Type) [Group G] [TopologicalSpace G] [IsTopologicalGroup G] [CompactSpace G]
      [MeasurableSpace G] [BorelSpace G]
      (μ : Measure G) [IsHaarMeasure μ] [IsProbabilityMeasure μ]
      (d₁ d₂ : ℕ)
      (ρ : G →* Matrix.unitaryGroup (Fin d₁) ℂ), Continuous ρ →
      ∀ (σ : G →* Matrix.unitaryGroup (Fin d₂) ℂ), Continuous σ →
      (∀ M : Matrix (Fin d₁) (Fin d₂) ℂ, ∀ h : G,
        (ρ h).1 * haarIntertwiner μ ρ σ M = haarIntertwiner μ ρ σ M * (σ h).1) ∧
      (IsIrreducibleRep ρ → IsIrreducibleRep σ → ¬ IsEquivRep ρ σ →
        (∀ T : Matrix (Fin d₁) (Fin d₂) ℂ, (∀ g : G, (ρ g).1 * T = T * (σ g).1) → T = 0) ∧
        (∀ i j : Fin d₁, ∀ k l : Fin d₂,
          ∫ g : G, starRingEnd ℂ ((σ g).1 k l) * (ρ g).1 i j ∂μ = 0) ∧
        (∫ g : G, starRingEnd ℂ (repChar σ g) * repChar ρ g ∂μ = 0)) ∧
      (IsIrreducibleRep ρ →
        (∀ T : Matrix (Fin d₁) (Fin d₁) ℂ, (∀ g : G, (ρ g).1 * T = T * (ρ g).1) →
          ∃ c : ℂ, T = c • (1 : Matrix (Fin d₁) (Fin d₁) ℂ)) ∧
        (∀ i j k l : Fin d₁,
          ∫ g : G, starRingEnd ℂ ((ρ g).1 k l) * (ρ g).1 i j ∂μ =
            if i = k ∧ j = l then (1 : ℂ) / (d₁ : ℂ) else 0) ∧
        (∫ g : G, starRingEnd ℂ (repChar ρ g) * repChar ρ g ∂μ = 1))) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro E Epos Eneg E₀ _ _ _ _ N m μ _ _ P Wpos hW β hβ V hV
    exact thm_unitary_matrix_wilson_plaquette_haar_os_positivity N m μ P Wpos hW β hβ V hV
  · intro S _ spec
    exact thm_dobrushin_uniqueness_wasserstein_contraction_and_infinite_volume_limit spec
  · have hF := thm_fekete_subadditive_pressure_and_ursell_cluster_convergence
    refine ⟨hF.1, ?_, ?_, hF.2.2.2⟩
    · intro Poly _ incompat _ hRefl hSymm R a w Λ M hM0 hVol
      exact hF.2.1 incompat hRefl hSymm R a w Λ M hM0 hVol
    · intro Poly _ incompat _ hRefl hSymm R a Λ hRKP
      exact hF.2.2.1 incompat hRefl hSymm R a Λ hRKP
  · intro G _ _ _ _ _ _ μ _ _ d₁ d₂ ρ hρC σ hσC
    exact thm_compact_group_schur_lemma_and_peter_weyl_orthogonality μ ρ hρC σ hσC

/-! ## Section 2: OS Reconstruction, Balaban Coercivity, Asymptotic Freedom & Crossover Reduction -/

/-- **Headline Theorem 2 (OS Reconstruction, Balaban Coercivity, Asymptotic Freedom & Crossover):**
    Bridges the four Yang-Mills reconstruction and renormalization-group pillars of
    `Work.OsterwalderSchraderReconstructionAndBalabanCoercivity`:
    1. Constructive OS pre-Hilbert quotient `OSQuotient B = V ⧸ osNullSpace B`, symmetric
       contraction transfer semigroup `osQuotientTransfer T`, Hamiltonian gap lower bound
       `(1 - exp(-m)) ⟨x, x⟩ ≤ ⟨x, (1 - T₁) x⟩`, and holomorphic Laplace resolvent on
       `{z : ℂ | -m < z.re}`.
    2. Unique rooted spanning-tree axial gauge fixing and arbitrary-`N` `U(N)` small-field
       quadratic Wilson coercivity `(11/24) ‖X‖_F² ≤ N - Re Tr(e^{i X}) ≤ (1/2) ‖X‖_F²`
       whenever `‖X‖_F² ≤ 1`.
    3. `SU(N)` (`N ≥ 2`) 1-loop and 2-loop asymptotic freedom (`β₀ > 0`, `β₁ > 0`), running
       coupling monotonicity and `a → 0+` vanishing, exact 1-loop RG scale invariance,
       confinement step count `k_*`, and Balaban large-field Peierls suppression defeating every
       polynomial prefactor `(1/g)^M`.
    4. Conditional continuum mass-gap crossover reduction: given uniform physical clustering
       `m_eff n / (2^{k n} a n) ≥ m_* > 0`, every scale exhibits a strictly positive physical
       Hamiltonian gap and holomorphic physical Laplace resolvent on `{z : ℂ | -m_* < z.re}`,
       paired with diverging confinement step count and vanishing large-field Peierls weight.

    Does not prove: Unconditional uniform Balaban small/large-field RG stability across the
    unit-scale crossover `g ~ O(1)` without a bulk phase transition, or the Clay Millennium
    4D Yang-Mills existence and mass gap problem. -/
theorem thm_cyrs_os_reconstruction_balaban_coercivity_and_crossover :
    -- (1) Constructive OS Hilbert quotient, transfer semigroup, spectral gap & holomorphic resolvent
    (∀ (V : Type) [AddCommGroup V] [Module ℂ V]
      (B : OSHermitianForm V) (T : OSLinearSemigroup B),
      ((∀ f g : V, ‖B.form f g‖ ^ 2 ≤ (B.form f f).re * (B.form g g).re) ∧
        (∀ f : V, f ∈ osNullSpace B ↔ ∀ g : V, B.form f g = 0) ∧
        (∀ (n : ℕ) (f : V), f ∈ osNullSpace B → T.step n f ∈ osNullSpace B)) ∧
      ((∀ f g : V,
          osQuotientInner B (Submodule.Quotient.mk f) (Submodule.Quotient.mk g) = B.form f g) ∧
        (∀ x : OSQuotient B,
          0 ≤ (osQuotientInner B x x).re ∧
          (osQuotientInner B x x).im = 0 ∧
          (osQuotientInner B x x = 0 ↔ x = 0)) ∧
        (∀ x y : OSQuotient B,
          osQuotientInner B x y = starRingEnd ℂ (osQuotientInner B y x)) ∧
        (∀ x y₁ y₂ : OSQuotient B,
          osQuotientInner B x (y₁ + y₂) = osQuotientInner B x y₁ + osQuotientInner B x y₂) ∧
        (∀ (c : ℂ) (x y : OSQuotient B),
          osQuotientInner B x (c • y) = c * osQuotientInner B x y) ∧
        (∀ x y : OSQuotient B,
          ‖osQuotientInner B x y‖ ^ 2 ≤
            (osQuotientInner B x x).re * (osQuotientInner B y y).re)) ∧
      (osQuotientTransfer T 0 = LinearMap.id ∧
        (∀ m n : ℕ,
          osQuotientTransfer T (m + n) = (osQuotientTransfer T m).comp (osQuotientTransfer T n)) ∧
        (∀ (n : ℕ) (x y : OSQuotient B),
          osQuotientInner B (osQuotientTransfer T n x) y =
            osQuotientInner B x (osQuotientTransfer T n y)) ∧
        (∀ (n : ℕ) (x : OSQuotient B),
          0 ≤ (osQuotientInner B x (osQuotientTransfer T (2 * n) x)).re ∧
          (osQuotientInner B x (osQuotientTransfer T (2 * n) x)).im = 0)) ∧
      (∀ x : OSQuotient B,
        (∃ C M : ℝ, M ≤ 1 ∧
          ∀ n : ℕ, ‖osQuotientInner B x (osQuotientTransfer T n x)‖ ≤ C * M ^ n) →
        ∀ t : ℕ,
          ‖osQuotientInner B x (osQuotientTransfer T t x)‖ ≤ (osQuotientInner B x x).re ∧
          0 ≤ (osQuotientInner B x (x - osQuotientTransfer T (2 * t) x)).re) ∧
      (∀ (x : OSQuotient B) (m : ℝ), 0 < m →
        (∃ C : ℝ, ∀ n : ℕ, 1 ≤ n →
          ‖osQuotientInner B x (osQuotientTransfer T n x)‖ ≤ C * Real.exp (-m * (n : ℝ))) →
        (∀ t : ℕ,
          ‖osQuotientInner B x (osQuotientTransfer T t x)‖ ≤
            Real.exp (-m * (t : ℝ)) * (osQuotientInner B x x).re) ∧
        0 < 1 - Real.exp (-m) ∧
        (1 - Real.exp (-m)) * (osQuotientInner B x x).re ≤
          (osQuotientInner B x x - osQuotientInner B x (osQuotientTransfer T 1 x)).re ∧
        AnalyticOnNhd ℂ
          (fun z : ℂ =>
            ∑' n : ℕ, osQuotientInner B x (osQuotientTransfer T n x) * Complex.exp (-z * (n : ℂ)))
          {z : ℂ | -m < z.re})) ∧
    -- (2) Rooted spanning-tree axial gauge & arbitrary-`N` `U(N)` quadratic Wilson coercivity
    (∀ (V G : Type) [Group G] (tree : RootedSpanningTree V) (U : V → V → G)
      (N : ℕ) (X : Matrix (Fin N) (Fin N) ℂ) (hX : X.IsHermitian),
      (axialGaugeTransform tree U tree.root = 1 ∧
        (∀ v p : V, tree.parent v = some p →
          gaugeTransformLink (axialGaugeTransform tree U) U v p = 1) ∧
        ((∀ u v : V, U v u = (U u v)⁻¹) →
          ∀ v p : V, tree.parent v = some p →
            gaugeTransformLink (axialGaugeTransform tree U) U p v = 1) ∧
        (∀ g : V → G, g tree.root = 1 →
          (∀ v p : V, tree.parent v = some p → gaugeTransformLink g U v p = 1) →
          g = axialGaugeTransform tree U) ∧
        (∀ (g : V → G) (a b c d : V),
          gaugeTransformLink g U a b * gaugeTransformLink g U b c *
            gaugeTransformLink g U c d * gaugeTransformLink g U d a =
          g a * (U a b * U b c * U c d * U d a) * (g a)⁻¹)) ∧
      (NormedSpace.exp (Complex.I • X) ∈ Matrix.unitaryGroup (Fin N) ℂ ∧
        (∑ j : Fin N, (hX.eigenvalues j) ^ 2) = (X * X).trace.re ∧
        (X * X).trace.re = ∑ i : Fin N, ∑ j : Fin N, ‖X i j‖ ^ 2 ∧
        (N : ℝ) - ((NormedSpace.exp (Complex.I • X)).trace).re =
          ∑ j : Fin N, (1 - Real.cos (hX.eigenvalues j)) ∧
        (N : ℝ) - ((NormedSpace.exp (Complex.I • X)).trace).re ≤
          (1 / 2 : ℝ) * ∑ j : Fin N, (hX.eigenvalues j) ^ 2 ∧
        ((∀ j : Fin N, |hX.eigenvalues j| ≤ 1) →
          (11 / 24 : ℝ) * ∑ j : Fin N, (hX.eigenvalues j) ^ 2 ≤
            (N : ℝ) - ((NormedSpace.exp (Complex.I • X)).trace).re) ∧
        ((∑ i : Fin N, ∑ j : Fin N, ‖X i j‖ ^ 2 ≤ 1) →
          (∀ j : Fin N, |hX.eigenvalues j| ≤ 1) ∧
          (11 / 24 : ℝ) * (∑ i : Fin N, ∑ j : Fin N, ‖X i j‖ ^ 2) ≤
            (N : ℝ) - ((NormedSpace.exp (Complex.I • X)).trace).re ∧
          (N : ℝ) - ((NormedSpace.exp (Complex.I • X)).trace).re ≤
            (1 / 2 : ℝ) * (∑ i : Fin N, ∑ j : Fin N, ‖X i j‖ ^ 2)))) ∧
    -- (3) `SU(N)` 1/2-loop asymptotic freedom, confinement step count & Balaban Peierls suppression
    (∀ (N : ℕ), 2 ≤ N →
      (0 < ymBeta0 N ∧ 0 < ymBeta1 N) ∧
      (∀ Λ : ℝ, 0 < Λ →
        (∀ a₁ a₂ : ℝ, 0 < a₁ → a₁ < a₂ → a₂ < Λ⁻¹ →
          0 < ymRunningCouplingSq N Λ a₁ ∧
          ymRunningCouplingSq N Λ a₁ < ymRunningCouplingSq N Λ a₂) ∧
        Tendsto (fun a : ℝ => ymRunningCouplingSq N Λ a)
          (nhdsWithin 0 (Set.Ioi 0)) (nhds 0)) ∧
      (∀ (a g : ℝ) (k : ℕ) (g_k : ℝ), 0 < a → 0 < g → 0 < g_k →
        (g_k ^ 2)⁻¹ = ymBlockInvCouplingSq N (g ^ 2)⁻¹ k →
        ymLambdaOneLoop N ((2 : ℝ) ^ k * a) g_k = ymLambdaOneLoop N a g) ∧
      (∀ g0Sq gCritSq : ℝ, 0 < g0Sq → g0Sq < gCritSq →
        1 ≤ ymConfinementStepCount N g0Sq gCritSq ∧
        (∀ k : ℕ, k < ymConfinementStepCount N g0Sq gCritSq →
          gCritSq⁻¹ < ymBlockInvCouplingSq N g0Sq⁻¹ k) ∧
        ymBlockInvCouplingSq N g0Sq⁻¹ (ymConfinementStepCount N g0Sq gCritSq) ≤ gCritSq⁻¹ ∧
        (2 * ymBeta0 N * Real.log 2 < gCritSq⁻¹ →
          0 < ymBlockInvCouplingSq N g0Sq⁻¹ (ymConfinementStepCount N g0Sq gCritSq) ∧
          gCritSq ≤ (ymBlockInvCouplingSq N g0Sq⁻¹ (ymConfinementStepCount N g0Sq gCritSq))⁻¹)) ∧
      (∀ c_p δ : ℝ, 0 < c_p → 0 < δ → δ < 1 / 2 →
        (∀ g : ℝ, 0 < g →
          (1 / g ^ 2) * (balabanSmallFieldThreshold c_p δ g) ^ 2 = c_p ^ 2 / g ^ (2 * δ)) ∧
        Tendsto (fun g : ℝ => (1 / g ^ 2) * (balabanSmallFieldThreshold c_p δ g) ^ 2)
          (nhdsWithin 0 (Set.Ioi 0)) atTop ∧
        (∀ M : ℝ,
          Tendsto (fun g : ℝ => (1 / g) ^ M * Real.exp (-(c_p ^ 2 / g ^ (2 * δ))))
            (nhdsWithin 0 (Set.Ioi 0)) (nhds 0)) ∧
        (∀ (M A ε : ℝ), 0 < ε →
          ∃ g_max : ℝ, 0 < g_max ∧ ∀ g : ℝ, 0 < g → g < g_max →
            A * (1 / g) ^ M * Real.exp (-(c_p ^ 2 / g ^ (2 * δ))) < ε))) ∧
    -- (4) Conditional continuum mass-gap crossover reduction
    (∀ (E Epos Eneg E₀ Vert G : Type)
      [Fintype E] [Fintype Epos] [Fintype Eneg] [Fintype E₀] [Group G]
      (N m_plaq : ℕ), 2 ≤ N →
      ∀ (μ : Measure (Matrix.unitaryGroup (Fin N) ℂ))
        [IsHaarMeasure μ] [IsProbabilityMeasure μ]
        (P : HalfSpacePartition E Epos Eneg E₀)
        (Wpos : (Epos → Matrix.unitaryGroup (Fin N) ℂ) → ℂ) (hW : BoundedMeasurable Wpos)
        (β₀ : ℝ) (hβ₀ : 0 ≤ β₀)
        (V_st : Fin m_plaq → (Epos → Matrix.unitaryGroup (Fin N) ℂ) →
          (E₀ → Matrix.unitaryGroup (Fin N) ℂ) → Matrix.unitaryGroup (Fin N) ℂ)
        (hV_st : ∀ p, Measurable (Function.uncurry (V_st p)))
        (tree : RootedSpanningTree Vert) (U_link : Vert → Vert → G)
        (X : Matrix (Fin N) (Fin N) ℂ) (_hX : X.IsHermitian)
        (a β : ℕ → ℝ) (k : ℕ → ℕ),
        (∀ n : ℕ, 0 < a n) → Tendsto a atTop (nhds 0) → Tendsto β atTop atTop →
        ∀ (V_seq : ℕ → Type) [∀ n, AddCommGroup (V_seq n)] [∀ n, Module ℂ (V_seq n)]
          (B_seq : ∀ n : ℕ, OSHermitianForm (V_seq n))
          (T_seq : ∀ n : ℕ, OSLinearSemigroup (B_seq n))
          (m_eff : ℕ → ℝ) (m_star : ℝ), 0 < m_star →
          (∀ n : ℕ, m_star ≤ m_eff n / ((2 : ℝ) ^ (k n) * a n)) →
          ((∀ x : OSQuotient (wilsonMatrixOSHermitianForm μ P Wpos hW β₀ hβ₀ V_st hV_st),
              0 ≤ (osQuotientInner (wilsonMatrixOSHermitianForm μ P Wpos hW β₀ hβ₀ V_st hV_st) x x).re ∧
              (osQuotientInner (wilsonMatrixOSHermitianForm μ P Wpos hW β₀ hβ₀ V_st hV_st) x x = 0 ↔
                x = 0)) ∧
            (∀ v p : Vert, tree.parent v = some p →
              gaugeTransformLink (axialGaugeTransform tree U_link) U_link v p = 1) ∧
            ((∑ i : Fin N, ∑ j : Fin N, ‖X i j‖ ^ 2 ≤ 1) →
              (11 / 24 : ℝ) * (∑ i : Fin N, ∑ j : Fin N, ‖X i j‖ ^ 2) ≤
                (N : ℝ) - ((NormedSpace.exp (Complex.I • X)).trace).re ∧
              (N : ℝ) - ((NormedSpace.exp (Complex.I • X)).trace).re ≤
                (1 / 2 : ℝ) * (∑ i : Fin N, ∑ j : Fin N, ‖X i j‖ ^ 2))) ∧
          (∀ (n : ℕ) (x : OSQuotient (B_seq n)),
            (∃ C : ℝ, ∀ t : ℕ, 1 ≤ t →
              ‖osQuotientInner (B_seq n) x (osQuotientTransfer (T_seq n) t x)‖ ≤
                C * Real.exp (-m_eff n * (t : ℝ))) →
            let τ : ℝ := (2 : ℝ) ^ (k n) * a n
            0 < τ ∧
            (osQuotientInner (B_seq n) x x = 0 ↔ x = 0) ∧
            (∀ t : ℕ,
              ‖osQuotientInner (B_seq n) x (osQuotientTransfer (T_seq n) t x)‖ ≤
                Real.exp (-m_star * (t : ℝ) * τ) * (osQuotientInner (B_seq n) x x).re) ∧
            0 < 1 - Real.exp (-m_star * τ) ∧
            (1 - Real.exp (-m_star * τ)) * (osQuotientInner (B_seq n) x x).re ≤
              (osQuotientInner (B_seq n) x x -
                osQuotientInner (B_seq n) x (osQuotientTransfer (T_seq n) 1 x)).re ∧
            AnalyticOnNhd ℂ (physicalLaplaceResolvent (T_seq n) τ x) {z : ℂ | -m_star < z.re}) ∧
          (∀ Λ gCritSq c_p δ M : ℝ, 0 < Λ → 0 < gCritSq → 0 < c_p → 0 < δ → δ < 1 / 2 →
            Tendsto (fun n : ℕ => ymRunningCouplingSq N Λ (a n)) atTop (nhds 0) ∧
            (∃ n₀ : ℕ, ∀ n : ℕ, n₀ ≤ n → 0 < (β n)⁻¹ ∧ (β n)⁻¹ < gCritSq) ∧
            Tendsto (fun n : ℕ => ymConfinementStepCount N (β n)⁻¹ gCritSq) atTop atTop ∧
            Tendsto (fun n : ℕ => (Real.sqrt (β n)) ^ M * Real.exp (-(c_p ^ 2 * (β n) ^ δ)))
              atTop (nhds 0))) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro V _ _ B T
    exact thm_osterwalder_schrader_hilbert_quotient_transfer_semigroup_and_spectral_gap B T
  · intro V G _ tree U N X hX
    exact thm_su_n_small_field_wilson_quadratic_coercivity_and_axial_gauge_tree tree U N X hX
  · intro N hN
    exact thm_asymptotic_freedom_running_trajectory_and_multiscale_peierls_suppression N hN
  · intro E Epos Eneg E₀ Vert G _ _ _ _ _ N m_plaq hN μ _ _ P Wpos hW β₀ hβ₀ V_st hV_st
      tree U_link X hX a β k haPos haZero hβAtTop V_seq _ _ B_seq T_seq m_eff m_star hm_star hPhysGap
    exact thm_conditional_continuum_mass_gap_crossover_reduction N m_plaq hN μ P Wpos hW β₀ hβ₀
      V_st hV_st tree U_link X hX a β k haPos haZero hβAtTop V_seq B_seq T_seq m_eff m_star hm_star
      hPhysGap

/-! ## Section 3: Non-Abelian Regge Continuum Limit, 2-TT Gravitons & Curved Schläfli Identity -/

/-- **Headline Theorem 3 (Regge Continuum Limit, Non-Abelian Bianchi, 2-TT Gravitons & Curved Schläfli):**
    Bridges the four simplicial gravity pillars of `Work.ReggeCurvatureContinuumLimitAndNonAbelianBianchi`
    together with the curved `S², H², S³, H³` Schläfli theorem of
    `Work.NonEuclideanSchlafliDataProcessingAndTwoLoopRGE`:
    1. Non-Abelian `SO(4)` ordered loop-holonomy Bianchi identity, second-order BCH commutator
       balance `D_sum + (1/2) ∑_{i<j} [B_i, B_j] = 0`, and explicit non-commuting 3-hinge witness.
    2. 2D/4D Cheeger-Müller-Schrader `O(h²)` geodesic curvature-measure convergence, including
       the unconditional curved 4D product manifold `S²(K₁) × S²(K₂)`.
    3. 4D linearized Pauli-Fierz / Lichnerowicz 2-TT graviton polarization theorem: diffeomorphism
       invariance, linearized Bianchi identity, harmonic-gauge wave operator, `dim TT = 2`,
       positive-definite TT pairing `2(c_+² + c_×²)`, `dim PureGauge = 4`, null/TT orthogonality,
       and `TT ⊓ PureGauge = ⊥`.
    4. Discrete `D₄` graviton `O(a⁴)` rotational isotropy versus the strict `ℤ⁴` `O(a²)`
       anisotropy obstruction (with `D₄ < ℤ⁴` splitting for every `0 < a ≤ 9/10`).
    5. Curved 2D (`S²`, `H²`) and 3D (`S³`, `H³`) non-Euclidean Schläfli identity, Gram minor
       symmetry (`dω_κ = 0`), Milnor-Schläfli radial potential path independence, and explicit
       `S³`/`H³` non-vacuity witnesses.

    Does not prove: A non-perturbative quantum gravity measure over 4-geometries, nonlinear Einstein
    Cauchy well-posedness, or graviton loop renormalization on the `{3,4,3,4}` honeycomb. -/
theorem thm_cyrs_regge_continuum_bianchi_graviton_and_curved_schlafli :
    -- (1) Non-Abelian `SO(4)` ordered loop-holonomy Bianchi & 2nd-order BCH balance
    ((∀ B ∈ so4Lie,
        so4Exp B ∈ Matrix.specialOrthogonalGroup (Fin 4) ℝ ∧
        B.trace = 0 ∧
        (so4Exp B).det = Real.exp B.trace) ∧
      (∀ X : Matrix (Fin 4) (Fin 4) ℝ,
        ‖so4Exp X - (1 + X)‖ ≤ (1 / 2 : ℝ) * ‖X‖ ^ 2 * Real.exp ‖X‖) ∧
      (∀ Bs : List (Matrix (Fin 4) (Fin 4) ℝ),
        ‖orderedHolonomy Bs - (1 + Bs.sum)‖ ≤
          (normSum Bs) ^ 2 * Real.exp (normSum Bs) ∧
        ‖orderedHolonomy Bs - (1 + Bs.sum + (1 / 2 : ℝ) • (Bs.sum ^ 2 + orderedBchCommSum Bs))‖ ≤
          (1 / 6 : ℝ) * (normSum Bs) ^ 3 * Real.exp (normSum Bs)) ∧
      (∀ Bs : List (Matrix (Fin 4) (Fin 4) ℝ),
        orderedHolonomy Bs = 1 →
        ‖Bs.sum‖ ≤ (normSum Bs) ^ 2 * Real.exp (normSum Bs)) ∧
      (∀ (Bs : List (Matrix (Fin 4) (Fin 4) ℝ)) (C δ : ℝ),
        0 ≤ C → 0 < δ →
        (∀ ε : ℝ, 0 < |ε| → |ε| < δ →
          ‖orderedHolonomy (Bs.map fun B => ε • B) - 1‖ ≤ C * ε ^ 2) →
        Bs.sum = 0) ∧
      (∀ (Bs Ds : List (Matrix (Fin 4) (Fin 4) ℝ)) (C δ : ℝ),
        Bs.length = Ds.length → 0 ≤ C → 0 < δ →
        (∀ ε : ℝ, 0 < |ε| → |ε| < δ →
          ‖orderedHolonomy (List.zipWith (fun B D => ε • B + (ε ^ 2) • D) Bs Ds) - 1‖ ≤
            C * |ε| ^ 3) →
        Bs.sum = 0 ∧ Ds.sum + (1 / 2 : ℝ) • orderedBchCommSum Bs = 0) ∧
      (witnessB1 ∈ so4Lie ∧ witnessB2 ∈ so4Lie ∧ witnessB3 ∈ so4Lie ∧
        orderedHolonomy [witnessB1, witnessB2, witnessB3] = 1 ∧
        matComm witnessB1 witnessB2 ≠ 0 ∧
        witnessB1 + witnessB2 + witnessB3 ≠ 0)) ∧
    -- (2) 2D/4D Cheeger-Müller-Schrader `O(h²)` geodesic curvature convergence including `S² × S²`
    ((∀ (K h : ℝ), 0 < K → 0 < h → h * Real.sqrt K < Real.pi / 2 →
        Real.cos (sphEquilatAngle K h) =
          Real.cos (h * Real.sqrt K) / (1 + Real.cos (h * Real.sqrt K)) ∧
        sphVertexExcess K h = 2 * K * sphEquilatArea K h ∧
        |sphVertexExcess K h - K * dualArea2D h| ≤ 6 * K ^ 2 * h ^ 4) ∧
      (∀ (K Ω h : ℝ) (N : ℕ), 0 < K → 0 < Ω → 0 < h → h * Real.sqrt K ≤ 1 →
        (N : ℝ) * dualArea2D h = Ω →
        |reggeVertexDeficit K h - K * dualArea2D h| ≤ 2 * K ^ 2 * h ^ 4 ∧
        |(∑ _v : Fin N, reggeVertexDeficit K h) - K * Ω| ≤
          (4 / Real.sqrt 3) * K ^ 2 * Ω * h ^ 2) ∧
      (∀ (K Ω : ℝ), 0 < K → 0 < Ω →
        Tendsto (fun h : ℝ => ∑ _v : Fin (Nat.floor (Ω / dualArea2D h)), reggeVertexDeficit K h)
          (nhdsWithin 0 (Set.Ioi 0)) (nhds (K * Ω))) ∧
      (∀ (K h : ℝ), 0 < K → 0 < h → h * Real.sqrt K ≤ 1 →
        Real.cos (hypEquilatAngle K h) =
          Real.cosh (h * Real.sqrt K) / (1 + Real.cosh (h * Real.sqrt K)) ∧
        hypVertexExcess K h = -2 * K * hypEquilatArea K h ∧
        |hypVertexExcess K h - (-K) * dualArea2D h| ≤ 6 * K ^ 2 * h ^ 4) ∧
      (∀ (ι : Type) [Fintype ι] (Q : CellDecomposition4D ι) (θ₀ Cfat : ℝ),
        0 < θ₀ → 0 ≤ Cfat → 0 < Q.meshSize →
        (∀ i : ι, θ₀ * Q.meshSize ^ 4 ≤ Q.cellVolume i) →
        (∀ i : ι, |Q.hingeArea i * Q.hingeDeficit i -
            (1 / 2 : ℝ) * Q.cellCurvatureIntegral i| ≤ Cfat * Q.meshSize ^ 6) →
        |reggeAction4D Q - (1 / 2 : ℝ) * totalScalarCurvature4D Q| ≤
          (Cfat * totalVolume4D Q / θ₀) * Q.meshSize ^ 2) ∧
      (∀ (ι : Type) [Fintype ι] (Q : CellDecomposition4D ι) (Rsample : ι → ℝ) (θ₀ Cfat L : ℝ),
        0 < θ₀ → 0 ≤ Cfat → 0 ≤ L → 0 < Q.meshSize →
        (∀ i : ι, θ₀ * Q.meshSize ^ 4 ≤ Q.cellVolume i) →
        (∀ i : ι, |Q.cellCurvatureIntegral i - Rsample i * Q.cellVolume i| ≤
            L * Q.meshSize * Q.cellVolume i) →
        (∀ i : ι, |Q.hingeArea i * Q.hingeDeficit i -
            (1 / 2 : ℝ) * (Rsample i * Q.cellVolume i)| ≤ Cfat * Q.meshSize ^ 6) →
        |reggeAction4D Q - (1 / 2 : ℝ) * totalScalarCurvature4D Q| ≤
          (1 / 2 : ℝ) * L * totalVolume4D Q * Q.meshSize +
            (Cfat * totalVolume4D Q / θ₀) * Q.meshSize ^ 2) ∧
      (∀ (K₁ K₂ Ω₁ Ω₂ h : ℝ) (N₁ N₂ : ℕ),
        0 < K₁ → 0 < K₂ → 0 < Ω₁ → 0 < Ω₂ → 0 < h →
        h * Real.sqrt K₁ ≤ 1 → h * Real.sqrt K₂ ≤ 1 →
        (N₁ : ℝ) * dualArea2D h = Ω₁ → (N₂ : ℝ) * dualArea2D h = Ω₂ →
        |reggeAction4D (productS2S2ReggeDecomposition K₁ K₂ h N₁ N₂) -
            (1 / 2 : ℝ) * (2 * (K₁ + K₂)) * (Ω₁ * Ω₂)| ≤
          ((4 / Real.sqrt 3) * (K₁ ^ 2 + K₂ ^ 2) * (Ω₁ * Ω₂)) * h ^ 2) ∧
      (∀ (K₁ K₂ Ω₁ Ω₂ : ℝ), 0 < K₁ → 0 < K₂ → 0 < Ω₁ → 0 < Ω₂ →
        Tendsto
          (fun h : ℝ =>
            reggeAction4D
              (productS2S2ReggeDecomposition K₁ K₂ h
                (Nat.floor (Ω₁ / dualArea2D h)) (Nat.floor (Ω₂ / dualArea2D h))))
          (nhdsWithin 0 (Set.Ioi 0))
          (nhds ((1 / 2 : ℝ) * (2 * (K₁ + K₂)) * (Ω₁ * Ω₂))))) ∧
    -- (3) 4D linearized Pauli-Fierz / Lichnerowicz 2-TT graviton polarization proof
    ((∀ k ξ : Fin 4 → ℝ, G_lin k (pureGauge k ξ) = 0) ∧
      (∀ (k : Fin 4 → ℝ) (h : Matrix (Fin 4) (Fin 4) ℝ) (ν : Fin 4),
        (∑ μ : Fin 4, minkowskiDiag μ * k μ * G_lin k h μ ν) = 0) ∧
      (∀ (k : Fin 4 → ℝ) (h : Matrix (Fin 4) (Fin 4) ℝ),
        deDonder k h = 0 → (2 : ℝ) • G_lin k h = (-(minkowskiNormSq k)) • hBar h) ∧
      (∀ ω : ℝ, ω ≠ 0 →
        minkowskiNormSq (nullWavevector ω) = 0 ∧
        Module.finrank ℝ (TTSubspace ω) = 2 ∧
        (∀ h : Matrix (Fin 4) (Fin 4) ℝ,
          h ∈ TTSubspace ω ↔ ∃ cPlus cCross : ℝ, h = ttMode cPlus cCross) ∧
        (∀ cPlus cCross : ℝ,
          pauliFierzPairing (ttMode cPlus cCross) (ttMode cPlus cCross) =
            2 * (cPlus ^ 2 + cCross ^ 2)) ∧
        (∀ cPlus cCross : ℝ, (cPlus ≠ 0 ∨ cCross ≠ 0) →
          0 < pauliFierzPairing (ttMode cPlus cCross) (ttMode cPlus cCross)) ∧
        Module.finrank ℝ (PureGaugeSubspace (nullWavevector ω)) = 4 ∧
        (∀ ξ₁ ξ₂ : Fin 4 → ℝ,
          pauliFierzPairing (pureGauge (nullWavevector ω) ξ₁)
            (pureGauge (nullWavevector ω) ξ₂) = 0) ∧
        (∀ (ξ : Fin 4 → ℝ) (h : Matrix (Fin 4) (Fin 4) ℝ),
          h ∈ TTSubspace ω → pauliFierzPairing (pureGauge (nullWavevector ω) ξ) h = 0) ∧
        TTSubspace ω ⊓ PureGaugeSubspace (nullWavevector ω) = ⊥)) ∧
    -- (4) `D₄` `O(a⁴)` graviton isotropy vs `ℤ⁴` `O(a²)` anisotropy obstruction
    ((∀ cPlus cCross : ℝ,
        ‖ttMode cPlus cCross‖ = Real.sqrt (2 * (cPlus ^ 2 + cCross ^ 2))) ∧
      (∀ (ω : ℝ) (k : Fin 4 → ℝ) (cPlus cCross a : ℝ),
        d4GravitonOp k (ttMode cPlus cCross) a ∈ TTSubspace ω ∧
        z4GravitonOp k (ttMode cPlus cCross) a ∈ TTSubspace ω) ∧
      (∀ (k : Fin 4 → ℝ) (cPlus cCross a : ℝ), 0 < a →
        ‖d4GravitonOp k (ttMode cPlus cCross) a - lichnerowiczIsoOp k (ttMode cPlus cCross) a‖ ≤
          (a ^ 4 / 180) * (euclidNormSq k) ^ 3 * Real.sqrt (2 * (cPlus ^ 2 + cCross ^ 2))) ∧
      (∀ (k₁ k₂ : Fin 4 → ℝ) (cPlus cCross a : ℝ), 0 < a → euclidNormSq k₁ = euclidNormSq k₂ →
        ‖d4GravitonOp k₁ (ttMode cPlus cCross) a - d4GravitonOp k₂ (ttMode cPlus cCross) a‖ ≤
          (a ^ 4 / 90) * (euclidNormSq k₁) ^ 3 * Real.sqrt (2 * (cPlus ^ 2 + cCross ^ 2))) ∧
      (∀ (cPlus cCross a : ℝ), 0 < a →
        ‖z4GravitonOp kDiag (ttMode cPlus cCross) a - z4GravitonOp kAxis (ttMode cPlus cCross) a‖ =
          ((16 / a ^ 2) * (Real.sin (a / 4)) ^ 4) * Real.sqrt (2 * (cPlus ^ 2 + cCross ^ 2))) ∧
      (∀ (cPlus cCross a : ℝ), (cPlus ≠ 0 ∨ cCross ≠ 0) → 0 < a → a < 4 * Real.pi →
        0 < (16 / a ^ 2) * (Real.sin (a / 4)) ^ 4 ∧
        0 < ‖z4GravitonOp kDiag (ttMode cPlus cCross) a - z4GravitonOp kAxis (ttMode cPlus cCross) a‖) ∧
      (∀ (cPlus cCross a : ℝ), 0 < a → a ≤ 2 * Real.pi →
        ((1 / Real.pi ^ 4) * a ^ 2) * Real.sqrt (2 * (cPlus ^ 2 + cCross ^ 2)) ≤
          ‖z4GravitonOp kDiag (ttMode cPlus cCross) a - z4GravitonOp kAxis (ttMode cPlus cCross) a‖) ∧
      (∀ (cPlus cCross a : ℝ), (cPlus ≠ 0 ∨ cCross ≠ 0) → 0 < a → a ≤ 9 / 10 →
        ‖d4GravitonOp kDiag (ttMode cPlus cCross) a - d4GravitonOp kAxis (ttMode cPlus cCross) a‖ <
          ‖z4GravitonOp kDiag (ttMode cPlus cCross) a - z4GravitonOp kAxis (ttMode cPlus cCross) a‖)) ∧
    -- (5) Curved `S², H², S³, H³` non-Euclidean Schläfli identity & witnesses
    ((∀ (κ : ℝ) (α β γ : ℝ → ℝ) (α' β' γ' t₀ : ℝ),
        HasDerivAt α α' t₀ → HasDerivAt β β' t₀ → HasDerivAt γ γ' t₀ →
        HasDerivAt (fun t => nonEucTriArea κ (α t) (β t) (γ t)) (κ * (α' + β' + γ')) t₀) ∧
      (∀ u v w : Fin 3 → ℝ,
        eucDot3 u u = 1 → eucDot3 v v = 1 → eucDot3 w w = 1 → (rowMat3 u v w).det ≠ 0 →
        Real.cos (sphEdgeLen u v) =
          Real.cos (sphEdgeLen v w) * Real.cos (sphEdgeLen w u) +
            Real.sin (sphEdgeLen v w) * Real.sin (sphEdgeLen w u) * Real.cos (sphAngle u v w) ∧
        Real.cos (sphAngle u v w) =
          -Real.cos (sphAngle v w u) * Real.cos (sphAngle w u v) +
            Real.sin (sphAngle v w u) * Real.sin (sphAngle w u v) * Real.cos (sphEdgeLen u v) ∧
        0 < nonEucTriArea 1 (sphAngle v w u) (sphAngle w u v) (sphAngle u v w)) ∧
      (∀ u v w : Fin 3 → ℝ,
        minkDot3 u u = -1 → minkDot3 v v = -1 → minkDot3 w w = -1 →
        0 < u 2 → 0 < v 2 → 0 < w 2 → (rowMat3 u v w).det ≠ 0 →
        Real.cosh (hypEdgeLen u v) =
          Real.cosh (hypEdgeLen v w) * Real.cosh (hypEdgeLen w u) -
            Real.sinh (hypEdgeLen v w) * Real.sinh (hypEdgeLen w u) * Real.cos (hypAngle u v w) ∧
        Real.cos (hypAngle u v w) =
          -Real.cos (hypAngle v w u) * Real.cos (hypAngle w u v) +
            Real.sin (hypAngle v w u) * Real.sin (hypAngle w u v) * Real.cosh (hypEdgeLen u v) ∧
        0 < nonEucTriArea (-1) (hypAngle v w u) (hypAngle w u v) (hypAngle u v w)) ∧
      (∀ (κ : ℝ), (κ = 1 ∨ κ = -1) →
        (∀ (θ : Edge4 → ℝ), IsValidNonEucGram κ θ →
          (∀ e : Edge4,
            (gramMat4 θ)⁻¹ (oppEdge e).1.1 (oppEdge e).1.1 *
                (gramMat4 θ)⁻¹ (oppEdge e).1.2 (oppEdge e).1.2 -
              (gramMat4 θ)⁻¹ (oppEdge e).1.1 (oppEdge e).1.2 *
                (gramMat4 θ)⁻¹ (oppEdge e).1.1 (oppEdge e).1.2 =
            (gramMat4 θ).det⁻¹ * Real.sin (θ e) ^ 2) ∧
          (∀ e₁ e₂ : Edge4, partialNonEucEdgeLen κ θ e₁ e₂ = partialNonEucEdgeLen κ θ e₂ e₁)) ∧
        (∀ (V₀ : ℝ) (θ₀ : Edge4 → ℝ) (γ γ' : ℝ → Edge4 → ℝ) (a b : ℝ),
          a ≤ b →
          (∀ t : ℝ, ∀ e : Edge4, HasDerivAt (fun τ => γ τ e) (γ' t e) t) →
          (∀ e : Edge4, Continuous (fun t => γ' t e)) →
          (∀ t ∈ Icc (a - 1) (b + 1), ∀ s ∈ Icc (0 : ℝ) 1,
            IsValidNonEucGram κ (angleSegment θ₀ (γ t) s)) →
          (∀ t ∈ Icc a b,
            HasDerivAt (fun τ => schlafliPotential κ V₀ θ₀ (γ τ))
              ((κ / 2) * ∑ e : Edge4, nonEucEdgeLen κ (γ t) e * γ' t e) t) ∧
          (∫ t in a..b, (κ / 2) * ∑ e : Edge4, nonEucEdgeLen κ (γ t) e * γ' t e) =
            schlafliPotential κ V₀ θ₀ (γ b) - schlafliPotential κ V₀ θ₀ (γ a) ∧
          (γ b = γ a →
            (∫ t in a..b, (κ / 2) * ∑ e : Edge4, nonEucEdgeLen κ (γ t) e * γ' t e) = 0))) ∧
      (IsValidNonEucGram 1 rightSphericalAngles ∧
        (∀ e : Edge4, nonEucEdgeLen 1 rightSphericalAngles e = Real.pi / 2) ∧
        IsValidNonEucGram (-1) compactHyperbolicAngles ∧
        (∀ e : Edge4, Real.cosh (nonEucEdgeLen (-1) compactHyperbolicAngles e) = 2))) := by
  have hCMS := thm_cheeger_muller_schrader_geodesic_curvature_measure_convergence
  refine ⟨thm_nonabelian_so4_loop_holonomy_bianchi_identity_and_bch_cancellation,
    ⟨hCMS.1, hCMS.2.1, hCMS.2.2.1, hCMS.2.2.2.1,
      fun ι _ Q θ₀ Cfat hθ hC hm hV hH => hCMS.2.2.2.2.1 Q θ₀ Cfat hθ hC hm hV hH,
      fun ι _ Q Rsample θ₀ Cfat L hθ hC hL hm hV hS hH =>
        hCMS.2.2.2.2.2.1 Q Rsample θ₀ Cfat L hθ hC hL hm hV hS hH,
      hCMS.2.2.2.2.2.2.1, hCMS.2.2.2.2.2.2.2⟩,
    thm_4d_linearized_pauli_fierz_lichnerowicz_two_tt_graviton_polarizations,
    thm_d4_discrete_graviton_o_h4_isotropy_and_z4_anisotropy_obstruction,
    thm_non_euclidean_spherical_and_hyperbolic_schlafli_identity⟩

/-! ## Section 4: Infinite-Volume Lieb-Robinson, Local ADHH, Gap Bootstrap & `ZMod 3` 4D Codes -/

/-- **Headline Theorem 4 (Infinite-Volume Lieb-Robinson, Local ADHH, Gap Bootstrap & 4D Codes):**
    Bridges the four many-body dynamics and homological-code pillars of
    `Work.InfiniteVolumeLiebRobinsonADHHAndHomologicalCodes` paired alongside
    `Vibe.CoxeterTransport` and `Vibe.CuspGrowth`:
    1. Infinite-volume Lieb-Robinson Cauchy thermodynamic limit, compact-interval uniform
       convergence, exponential tail bound, and inherited infinite-volume light cone.
    2. Extensive-norm local ADHH Floquet-Magnus prethermalization with optimal truncation order
       `n_* = ⌊ω / (640 π Δ j_loc)⌋` and system-size-independent heating density per edge even
       when `|E| j_loc ≫ ω`.
    3. Weyl Hermitian eigenvalue perturbation stability and Gosset-Mozgunov quadratic
       `1 / (n (n + 1))` frustration-free spectral-gap bootstrap with explicit `ZMod 6` separation
       witness beyond classical Knabe.
    4. `ZMod 3` hypergraph product codes (`HGP(M₁, M₂)`), general CSS error-path intermediate
       weight localization, and 4D homological product toric codes `T⁴_L` (`L ≥ 3`) with exact
       logical dimension `dim H₂ = 6`, exact distance `d = L²`, and macroscopic `2 L` syndrome
       energy barrier.
    5. Paired alongside Vibe's `{3,4,3,4}` Coxeter transport (`O^+(4,1; ℤ[√2])` closure and
       antipodal inverse), honeycomb stream reversal `S R S = R`, and unconditional `18^D` cusp
       growth.

    Does not prove: Dynamical derivation of a specific 4D `ZMod 3` self-correcting thermal memory
    below a critical temperature, or explicit construction of the infinite-volume interaction graph
    directly from `Vibe.CoxeterTransport`. -/
theorem thm_cyrs_infinite_volume_lr_adhh_gap_bootstrap_and_homological_codes
    {𝓐 : Type*} [NormedRing 𝓐] [NormedAlgebra ℝ 𝓐] [CompleteSpace 𝓐] :
    -- (1) Infinite-volume Lieb-Robinson Cauchy thermodynamic limit
    (∀ (V E_all : Type) [DecidableEq V] [DecidableEq E_all]
      (supp : E_all → Finset V) (h : E_all → 𝓐)
      (J : ℝ), 0 ≤ J → (∀ e : E_all, ‖h e‖ ≤ J) →
      (∀ e₁ e₂ : E_all, Disjoint (supp e₁) (supp e₂) →
        Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h e₁) (h e₂) = 0) →
      (∀ (S : Finset E_all) (s : ℝ) (Z : 𝓐),
        ‖heisenbergEvol (∑ e ∈ S, h e) s Z‖ ≤ ‖Z‖) →
      ∀ (Δ : ℕ), 1 ≤ Δ →
      (∀ (S : Finset E_all) (e : E_all),
        (S.filter fun e' => ¬ Disjoint (supp e') (supp e)).card ≤ Δ) →
      ∀ (E_seq : ℕ → Finset E_all), Monotone E_seq →
      ∀ (X : Finset V) (A : 𝓐),
        (∀ e : E_all, Disjoint (supp e) X →
          Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h e) A = 0) →
        ∀ (d : ℕ → ℕ), Tendsto d atTop atTop →
        (∀ n m : ℕ, n ≤ m → ∀ e ∈ E_seq m \ E_seq n, SeparatedBy supp X (supp e) (d n)) →
        ∀ (μ : ℝ), 0 < μ →
          (∀ (T : ℝ), 0 ≤ T → ∀ (n m : ℕ), n ≤ m → ∀ (t : ℝ), |t| ≤ T →
            ‖heisenbergEvol (∑ e ∈ E_seq m, h e) t A - heisenbergEvol (∑ e ∈ E_seq n, h e) t A‖ ≤
              2 * ‖A‖ * J * ((X.card : ℝ) ^ 2) * (Δ : ℝ) * T *
                (Real.exp (4 * J * ((Δ : ℝ) ^ 2) * Real.exp μ * T) - 1) *
                Real.exp (-μ * (d n : ℝ))) ∧
          (∃ τ_inf : ℝ → 𝓐,
            (∀ t : ℝ, Tendsto (fun n => heisenbergEvol (∑ e ∈ E_seq n, h e) t A) atTop (𝓝 (τ_inf t))) ∧
            (∀ T : ℝ, 0 ≤ T →
              TendstoUniformlyOn (fun n t => heisenbergEvol (∑ e ∈ E_seq n, h e) t A)
                τ_inf atTop (Set.Icc (-T) T)) ∧
            (∀ (T : ℝ), 0 ≤ T → ∀ (n : ℕ) (t : ℝ), |t| ≤ T →
              ‖τ_inf t - heisenbergEvol (∑ e ∈ E_seq n, h e) t A‖ ≤
                2 * ‖A‖ * J * ((X.card : ℝ) ^ 2) * (Δ : ℝ) * T *
                  (Real.exp (4 * J * ((Δ : ℝ) ^ 2) * Real.exp μ * T) - 1) *
                  Real.exp (-μ * (d n : ℝ))) ∧
            (∀ (Y : Finset V) (d_XY : ℕ), 1 ≤ d_XY → SeparatedBy supp X Y d_XY →
              ∀ (B : 𝓐),
                (∀ e : E_all, Disjoint (supp e) Y →
                  Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h e) B = 0) →
                (Disjoint X Y → Work.BanachOperatorLieTrotterAndLiebRobinson.comm A B = 0) →
                ∀ (μ' : ℝ), 0 < μ' → ∀ (t : ℝ),
                  ‖Work.BanachOperatorLieTrotterAndLiebRobinson.comm (τ_inf t) B‖ ≤
                    2 * ‖A‖ * ‖B‖ * (X.card : ℝ) *
                      (Real.exp (2 * J * (Δ : ℝ) * Real.exp μ' * |t|) - 1) *
                      Real.exp (-μ' * (d_XY : ℝ))))) ∧
    -- (2) Extensive-norm local ADHH Floquet-Magnus prethermalization
    (∀ (V E : Type) [Fintype E] [DecidableEq V] [DecidableEq E]
      (supp : E → Finset V) (h₁ h₂ : E → 𝓐)
      (j_loc : ℝ), 0 ≤ j_loc →
      (∀ e : E, ‖h₁ e‖ ≤ j_loc) → (∀ e : E, ‖h₂ e‖ ≤ j_loc) →
      (∀ e₁ e₂ : E, Disjoint (supp e₁) (supp e₂) →
        Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h₁ e₁) (h₁ e₂) = 0 ∧
        Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h₁ e₁) (h₂ e₂) = 0 ∧
        Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h₂ e₁) (h₁ e₂) = 0 ∧
        Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h₂ e₁) (h₂ e₂) = 0) →
      ∀ (Δ : ℕ), 1 ≤ Δ → (∀ e : E, (overlapNeighbors supp e).card ≤ Δ) →
      (∀ (S : Finset V) (O : 𝓐),
        (∀ e : E, Disjoint (supp e) S →
          Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h₁ e) O = 0 ∧
          Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h₂ e) O = 0) →
        ∀ (a : List Bool),
          ‖iterAd (∑ e : E, h₁ e) (∑ e : E, h₂ e) a O‖ ≤
            (∏ k ∈ Finset.range a.length, ((S.card + k : ℕ) : ℝ)) *
              (2 * (Δ : ℝ) * j_loc) ^ a.length * ‖O‖ ∧
          (S.card = 1 →
            ‖iterAd (∑ e : E, h₁ e) (∑ e : E, h₂ e) a O‖ ≤
              ((a.length ! : ℕ) : ℝ) * (2 * (Δ : ℝ) * j_loc) ^ a.length * ‖O‖) ∧
          (1 ≤ S.card →
            ‖iterAd (∑ e : E, h₁ e) (∑ e : E, h₂ e) a O‖ ≤
              (2 : ℝ) ^ (S.card - 1) * ((a.length ! : ℕ) : ℝ) *
                (4 * (Δ : ℝ) * j_loc) ^ a.length * ‖O‖)) ∧
      (∀ (ω : ℝ), 0 < j_loc → 640 * Real.pi * (Δ : ℝ) * j_loc ≤ ω →
        let n_star : ℕ := Nat.floor (ω / (640 * Real.pi * (Δ : ℝ) * j_loc))
        let T : ℝ := 2 * Real.pi / ω
        1 ≤ n_star ∧ 0 ≤ T ∧ 20 * (n_star : ℝ) * (Δ : ℝ) * j_loc * T ≤ 1 / 16) ∧
      (∀ (ω : ℝ), 0 < ω →
        let T : ℝ := 2 * Real.pi / ω
        ∀ (n_star : ℕ), 1 ≤ n_star → 20 * (n_star : ℝ) * (Δ : ℝ) * j_loc * T ≤ 1 / 16 →
        (∀ (s : ℝ) (Z : 𝓐), ‖heisenbergEvol (∑ e : E, h₁ e) s Z‖ ≤ ‖Z‖) →
        (∀ (s : ℝ) (Z : 𝓐), ‖heisenbergEvol (∑ e : E, h₂ e) s Z‖ ≤ ‖Z‖) →
        (∀ (s : ℝ) (Z : 𝓐),
          ‖heisenbergEvol (localEffectiveHamiltonian (∑ e : E, h₁ e) (∑ e : E, h₂ e) n_star T) s Z‖ ≤
            ‖Z‖) →
        (∀ (S : Finset V) (O : 𝓐), S.card ≤ n_star →
          (∀ e : E, Disjoint (supp e) S →
            Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h₁ e) O = 0 ∧
            Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h₂ e) O = 0) →
          ‖floquetCycleHeisenberg (∑ e : E, h₁ e) (∑ e : E, h₂ e) T O -
              heisenbergEvol (localEffectiveHamiltonian (∑ e : E, h₁ e) (∑ e : E, h₂ e) n_star T) T O‖ ≤
            (3 / 2 : ℝ) * (S.card : ℝ) * ‖O‖ * ((2 : ℝ)⁻¹) ^ n_star ∧
          ∀ (N_cycles : ℕ),
            ‖(floquetCycleHeisenberg (∑ e : E, h₁ e) (∑ e : E, h₂ e) T)^[N_cycles] O - O‖ ≤
              (3 / 2 : ℝ) * (S.card : ℝ) * ‖O‖ * (N_cycles : ℝ) * ((2 : ℝ)⁻¹) ^ n_star +
                (N_cycles : ℝ) * T *
                  ‖Work.BanachOperatorLieTrotterAndLiebRobinson.comm
                    (localEffectiveHamiltonian (∑ e : E, h₁ e) (∑ e : E, h₂ e) n_star T) O‖) ∧
        (∀ (N_cycles : ℕ),
          ‖(floquetCycleHeisenberg (∑ e : E, h₁ e) (∑ e : E, h₂ e) T)^[N_cycles]
              (localEffectiveHamiltonian (∑ e : E, h₁ e) (∑ e : E, h₂ e) n_star T) -
            localEffectiveHamiltonian (∑ e : E, h₁ e) (∑ e : E, h₂ e) n_star T‖ ≤
            32 * (Fintype.card E : ℝ) * (Δ : ℝ) * j_loc * (N_cycles : ℝ) * ((2 : ℝ)⁻¹) ^ n_star))) ∧
    -- (3) Weyl gap stability & Gosset-Mozgunov quadratic gap bootstrap
    ((∀ (d : ℕ) (H V : Matrix (Fin d) (Fin d) ℂ)
        (hH : H.IsHermitian) (hV : V.IsHermitian),
        (∀ k : Fin d, |(hH.add hV).eigenvalues k - hH.eigenvalues k| ≤ l2OpNorm V) ∧
        (∀ k : Fin (Fintype.card (Fin d)),
          |(hH.add hV).eigenvalues₀ k - hH.eigenvalues₀ k| ≤ l2OpNorm V) ∧
        (∀ (k₁ k₂ : Fin (Fintype.card (Fin d))) (Δ : ℝ),
          Δ ≤ hH.eigenvalues₀ k₁ - hH.eigenvalues₀ k₂ →
          2 * l2OpNorm V < Δ →
          0 < Δ - 2 * l2OpNorm V ∧
          Δ - 2 * l2OpNorm V ≤ (hH.add hV).eigenvalues₀ k₁ - (hH.add hV).eigenvalues₀ k₂) ∧
        (∀ (E₀ Δ : ℝ),
          (∀ k : Fin d, hH.eigenvalues k = E₀ ∨ E₀ + Δ ≤ hH.eigenvalues k) →
          2 * l2OpNorm V < Δ →
          ∀ k_g k_e : Fin d, hH.eigenvalues k_g = E₀ → E₀ + Δ ≤ hH.eigenvalues k_e →
            0 < Δ - 2 * l2OpNorm V ∧
            Δ - 2 * l2OpNorm V ≤ (hH.add hV).eigenvalues k_e - (hH.add hV).eigenvalues k_g)) ∧
      (∀ (d : Type) [Fintype d] [DecidableEq d]
        (L n : ℕ) [NeZero L], 2 ≤ n → 2 * n ≤ L →
        ∀ (P : ZMod L → Matrix d d ℂ),
        (∀ i : ZMod L, P i * P i = P i) →
        (∀ i : ZMod L, (P i).IsHermitian) →
        (∀ i j : ZMod L, j ≠ i - 1 → j ≠ i → j ≠ i + 1 → P i * P j = P j * P i) →
        ∀ (γ : ℝ),
        (∀ i : ZMod L,
          (gmLocalHamiltonian P n i * gmLocalHamiltonian P n i -
            γ • gmLocalHamiltonian P n i).PosSemidef) →
        let δ_GM : ℝ :=
          ((5 * (n : ℝ) * ((n : ℝ) + 1)) / (((n : ℝ) - 1) * ((n : ℝ) + 3))) *
            (γ - 1 / ((n : ℝ) * ((n : ℝ) + 1)))
        (((gmWeightAutocorr n 1 : ℕ) : ℝ) •
            (knabeGlobalHamiltonian P * knabeGlobalHamiltonian P) =
          (∑ i : ZMod L, (gmWeightedBlock P n i * gmWeightedBlock P n i - gmWeightedBlock P n i)) +
          gmCommutingRemainder P n) ∧
        (gmCommutingRemainder P n).PosSemidef ∧
        (knabeGlobalHamiltonian P * knabeGlobalHamiltonian P -
          δ_GM • knabeGlobalHamiltonian P).PosSemidef ∧
        (∀ (E : ℝ) (ψ : d → ℂ), ψ ≠ 0 → 0 < E →
          knabeGlobalHamiltonian P *ᵥ ψ = (E : ℂ) • ψ →
          δ_GM ≤ E ∧
          (1 / ((n : ℝ) * ((n : ℝ) + 1)) ≤ γ →
            ((n : ℝ) / ((n : ℝ) + 1)) * (γ - 1 / ((n : ℝ) * ((n : ℝ) + 1))) ≤ E)) ∧
        (1 / ((n : ℝ) * ((n : ℝ) + 1)) < 1 / (n : ℝ)) ∧
        (1 / ((n : ℝ) * ((n : ℝ) + 1)) < γ → 0 < δ_GM)) ∧
      ((∀ i : ZMod 6, gmWitnessProj i * gmWitnessProj i = gmWitnessProj i) ∧
       (∀ i : ZMod 6, (gmWitnessProj i).IsHermitian) ∧
       (∀ i j : ZMod 6, j ≠ i - 1 → j ≠ i → j ≠ i + 1 →
         gmWitnessProj i * gmWitnessProj j = gmWitnessProj j * gmWitnessProj i) ∧
       (1 / ((3 : ℝ) * (3 + 1)) < (7 / 80 : ℝ) ∧ (7 / 80 : ℝ) ≤ 1 / (3 : ℝ)) ∧
       (∀ γ : ℝ,
         (∀ i : ZMod 6,
           (knabeLocalHamiltonian gmWitnessProj 3 i * knabeLocalHamiltonian gmWitnessProj 3 i -
             γ • knabeLocalHamiltonian gmWitnessProj 3 i).PosSemidef) →
         γ < 1 / (3 : ℝ)) ∧
       (∀ (E : ℝ) (ψ : Fin 2 → ℂ), ψ ≠ 0 → 0 < E →
         knabeGlobalHamiltonian gmWitnessProj *ᵥ ψ = (E : ℂ) • ψ →
         (1 / 48 : ℝ) ≤ E))) ∧
    -- (4) `ZMod 3` hypergraph product & 4D homological product toric code `T^4_L`
    ((∀ (m₁ r₁ m₂ r₂ : ℕ)
        (M₁ : Matrix (Fin r₁) (Fin m₁) (ZMod 3))
        (M₂ : Matrix (Fin r₂) (Fin m₂) (ZMod 3)),
        ((hgpD1 M₁ M₂).comp (hgpD2 M₁ M₂) = 0) ∧
        ((hgpFlatD1 M₁ M₂).comp (hgpFlatD2 M₁ M₂) = 0) ∧
        (hgpHXMat M₁ M₂ * (hgpHZMat M₁ M₂)ᵀ = 0) ∧
        (Module.finrank (ZMod 3)
            (Matrix (Fin m₁) (Fin m₂) (ZMod 3) × Matrix (Fin r₁) (Fin r₂) (ZMod 3)) =
          m₁ * m₂ + r₁ * r₂) ∧
        (Module.finrank (ZMod 3)
            (LinearMap.ker (hgpD1 M₁ M₂) ⧸
              (LinearMap.range (hgpD2 M₁ M₂)).comap (LinearMap.ker (hgpD1 M₁ M₂)).subtype) =
          Module.finrank (ZMod 3) (LinearMap.ker M₁.mulVecLin) *
            Module.finrank (ZMod 3) (LinearMap.ker M₂.mulVecLin) +
          Module.finrank (ZMod 3) (LinearMap.ker M₁ᵀ.mulVecLin) *
            Module.finrank (ZMod 3) (LinearMap.ker M₂ᵀ.mulVecLin)) ∧
        (∀ (hcomp : (hgpFlatD1 M₁ M₂).comp (hgpFlatD2 M₁ M₂) = 0),
          Module.finrank (ZMod 3)
            ((cssChainComplex (hgpFlatD2 M₁ M₂) (hgpFlatD1 M₁ M₂) hcomp).homology 2) =
          Module.finrank (ZMod 3) (LinearMap.ker M₁.mulVecLin) *
            Module.finrank (ZMod 3) (LinearMap.ker M₂.mulVecLin) +
          Module.finrank (ZMod 3) (LinearMap.ker M₁ᵀ.mulVecLin) *
            Module.finrank (ZMod 3) (LinearMap.ker M₂ᵀ.mulVecLin)) ∧
        (∀ (d₁ d₂T : ℕ), HasMinDistance M₁ d₁ → HasMinDistance M₂ᵀ d₂T →
          ∀ c ∈ LinearMap.ker (hgpD1 M₁ M₂), c ∉ LinearMap.range (hgpD2 M₁ M₂) →
            min d₁ d₂T ≤ hgpWeight c ∧ min d₁ d₂T ≤ hammingWeight (hgpC1Equiv m₁ r₁ m₂ r₂ c)) ∧
        (∀ (d₂ d₁T : ℕ), HasMinDistance M₂ d₂ → HasMinDistance M₁ᵀ d₁T →
          ∀ c ∈ LinearMap.ker (hgpD2T M₁ M₂), c ∉ LinearMap.range (hgpD1T M₁ M₂) →
            min d₂ d₁T ≤ hgpWeight c) ∧
        (∀ (d₁ d₂ : ℕ), HasMinDistance M₁ d₁ → HasMinDistance M₂ d₂ →
          ∀ c ∈ LinearMap.ker (hgpD1 M₁ M₂ᵀ), c ∉ LinearMap.range (hgpD2 M₁ M₂ᵀ) →
            min d₁ d₂ ≤ hgpWeight c) ∧
        (∀ (d₁ d₂ : ℕ), HasMinDistance M₁ d₁ → HasMinDistance M₂ d₂ →
          LinearMap.ker M₁ᵀ.mulVecLin = ⊥ → LinearMap.ker M₂ᵀ.mulVecLin = ⊥ →
          (∀ c ∈ LinearMap.ker (hgpD1 M₁ M₂), c ∉ LinearMap.range (hgpD2 M₁ M₂) →
            min d₁ d₂ ≤ hgpWeight c) ∧
          (∀ c ∈ LinearMap.ker (hgpD2T M₁ M₂), c ∉ LinearMap.range (hgpD1T M₁ M₂) →
            min d₁ d₂ ≤ hgpWeight c) ∧
          (0 < Module.finrank (ZMod 3) (LinearMap.ker M₁.mulVecLin) →
           0 < Module.finrank (ZMod 3) (LinearMap.ker M₂.mulVecLin) →
            ∃ c ∈ LinearMap.ker (hgpD1 M₁ M₂),
              c ∉ LinearMap.range (hgpD2 M₁ M₂) ∧ min d₁ d₂ ≤ hgpWeight c))) ∧
      (∀ (n₃ n₂ n₁ d T : ℕ)
        (d2 : (Fin n₃ → ZMod 3) →ₗ[ZMod 3] (Fin n₂ → ZMod 3))
        (d1 : (Fin n₂ → ZMod 3) →ₗ[ZMod 3] (Fin n₁ → ZMod 3)),
        d1.comp d2 = 0 →
        3 ≤ d →
        (∀ c ∈ LinearMap.ker d1, c ∉ LinearMap.range d2 → d ≤ hammingWeight c) →
        ∀ (γ : Fin (T + 1) → (Fin n₂ → ZMod 3)),
          γ 0 = 0 →
          γ (Fin.last T) ∈ LinearMap.ker d1 →
          γ (Fin.last T) ∉ LinearMap.range d2 →
          (∀ t : Fin T, hammingWeight (γ t.succ - γ t.castSucc) ≤ 1) →
          (∃ t_r : Fin (T + 1),
            reducedWeight d2 (γ t_r) = d / 2 ∧
            d / 3 ≤ reducedWeight d2 (γ t_r) ∧ reducedWeight d2 (γ t_r) ≤ 2 * d / 3 ∧
            d / 2 ≤ hammingWeight (γ t_r)) ∧
          (∃ t_w : Fin (T + 1),
            hammingWeight (γ t_w) = d / 2 ∧
            d / 3 ≤ hammingWeight (γ t_w) ∧ hammingWeight (γ t_w) ≤ 2 * d / 3)) ∧
      (∀ (L : ℕ) [NeZero L], 3 ≤ L →
        ((toric4D_d2 L).comp (toric4D_d3 L) = 0) ∧
        (Module.finrank (ZMod 3)
            (LinearMap.ker (toric4D_d2 L) ⧸
              (LinearMap.range (toric4D_d3 L)).comap (LinearMap.ker (toric4D_d2 L)).subtype) = 6) ∧
        (∀ z ∈ LinearMap.ker (toric4D_d2 L), z ∉ LinearMap.range (toric4D_d3 L) →
          L ^ 2 ≤ toric4D_wt2 z) ∧
        (toric4D_sheet L 0 ∈ LinearMap.ker (toric4D_d2 L) ∧
          toric4D_sheet L 0 ∉ LinearMap.range (toric4D_d3 L) ∧
          toric4D_wt2 (toric4D_sheet L 0) = L ^ 2) ∧
        (∀ (T : ℕ) (γ : Fin (T + 1) → (Fin 6 → Toric4Vertex L → ZMod 3)),
          γ 0 = 0 →
          γ (Fin.last T) ∈ LinearMap.ker (toric4D_d2 L) →
          γ (Fin.last T) ∉ LinearMap.range (toric4D_d3 L) →
          (∀ t : Fin T, toric4D_wt2 (γ t.succ - γ t.castSucc) ≤ 1) →
          ∃ (p : Fin 6) (t_mid : Fin (T + 1)),
            toric4D_sliceWt p (γ t_mid) = L ^ 2 / 2 ∧
            L ^ 2 / 3 ≤ toric4D_sliceWt p (γ t_mid) ∧
            toric4D_sliceWt p (γ t_mid) ≤ 2 * L ^ 2 / 3 ∧
            L ^ 2 / 2 ≤ toric4D_reducedWt L (γ t_mid) ∧
            toric4D_reducedWt L (γ t_mid) ≤ toric4D_wt2 (γ t_mid) ∧
            2 * L ≤ toric4D_wt1 (toric4D_d2 L (γ t_mid)) ∧
            4 * L ^ 2 ≤ (toric4D_wt1 (toric4D_d2 L (γ t_mid))) ^ 2))) ∧
    -- (5) Vibe `{3,4,3,4}` Coxeter transport closure, antipodal reversal & `18^D` cusp growth
    ((∀ w : List (Fin 24),
        mat5Mul (mat5Transpose (evalTransportWord w))
          (mat5Mul twiceGram (evalTransportWord w)) = twiceGram ∧
        mat5Mul (evalTransportWord w) (evalTransportWord (revAntipodal w)) = mat5Id ∧
        mat5Mul (evalTransportWord (revAntipodal w)) (evalTransportWord w) = mat5Id) ∧
      (∀ (ψ : Mat5 → Fin 24 → ℂ),
        slotReverse (slotReverse ψ) = ψ ∧
        honeycombStream (slotReverse (honeycombStream ψ)) = slotReverse ψ) ∧
      (cuspShell 0 = 1 ∧
        (∀ D : ℕ, cuspShell (D + 1) ≥ 18 * cuspShell D) ∧
        (∀ D : ℕ, cuspShell D ≥ 18 ^ D))) := by
  refine ⟨?_, ?_, thm_weyl_perturbation_gap_stability_and_gosset_mozgunov_bootstrap,
    thm_zmod3_homological_product_code_distance_and_energy_barrier,
    ⟨thm_coxeter_word_lorentz_and_inverse, thm_honeycomb_stream_antipodal_reversal,
      thm_cusp_growth_ge_18.1, thm_cusp_growth_ge_18.2, thm_unconditional_cusp_shell_exp⟩⟩
  · intro V E_all _ _ supp h J hJ hnorm hloc hiso Δ hΔ hdeg E_seq hMono X A hA_supp d hd_inf
      hdist μ hμ
    exact thm_infinite_volume_lieb_robinson_cauchy_thermodynamic_limit supp h J hJ hnorm hloc hiso
      Δ hΔ hdeg E_seq hMono X A hA_supp d hd_inf hdist μ hμ
  · intro V E _ _ _ supp h₁ h₂ j_loc hj hnorm₁ hnorm₂ hloc Δ hΔ hdeg
    exact thm_local_extensive_norm_adhh_floquet_prethermalization supp h₁ h₂ j_loc hj hnorm₁ hnorm₂
      hloc Δ hΔ hdeg

/-! ## Section 5: Infinite-Dim Stone, Tomita Type `III_λ`, Haag Inequivalence & Quantum DPI/SSA -/

/-- **Headline Theorem 5 (Infinite-Dim Stone, Petz Biconditional, Tomita Type `III_λ`, Haag & DPI/SSA):**
    Bridges the four operator-algebraic QFT pillars of
    `Work.InfiniteDimStoneVonNeumannTomitaTypeIIIAndPetz` (infinite-dimensional Stone's theorem
    and Haag / Shale-Stinespring inequivalence, thermodynamic-limit Powers Type `III_λ`
    non-traciality, and finite-dimensional matrix Tomita-Takesaki and Petz recovery) together with
    the Quantum Data Processing Inequality and Strong Subadditivity from
    `Work.NonEuclideanSchlafliDataProcessingAndTwoLoopRGE`:
    1. Infinite-dimensional unbounded Stone's theorem on any complex Hilbert space `ℋ`: dense
       mollifier domain, closed symmetric graph, resolvent bounds and first resolvent identity,
       full deficiency ranges `ran(H ± i) = ℋ`, and exact self-adjointness `H* = H`.
    2. Full biconditional Petz relative-entropy equality recovery:
       `relEnt (Φ ρ) (Φ σ) ≤ relEnt ρ σ` and
       `relEnt (Φ ρ) (Φ σ) = relEnt ρ σ ↔ petzChannel K σ hσ hΦσ (krausChannel K ρ) = ρ`.
    3. Finite-dimensional matrix Tomita-Takesaki modular conjugation `J, Δ` (`J Δ^{1/2} = S`,
       `J M J = M'`, `Δ^{it} A Δ^{-it} = σ_t(A)`) and thermodynamic-limit Powers Type `III_λ`
       (`0 < λ < 1`) non-traciality and `ℓ¹` singularity `‖ρ_λ^{(N)} - τ_N‖_1 → 2`.
    4. Haag / Shale-Stinespring Bogoliubov unitary inequivalence: `SL(2, ℝ)` symplectic group law,
       exact vacuum-overlap sandwich, biconditional Fock equivalence `↔ Summable (sinh r_k)²`, and
       exponential overlap collapse under uniform infinite-volume mass shift.
    5. Unitary and tensor-ancilla invariance of quantum relative entropy, Quantum Data Processing
       Inequality, CPTP Petz sufficiency, and Strong Subadditivity of von Neumann entropy
       `S(ρ_{ABC}) + S(ρ_B) ≤ S(ρ_{AB}) + S(ρ_{BC})`.

    Does not prove: An interacting 4D Haag-Kastler Type `III_1` local QFT net, Connes's full
    classification of injective Type `III` factors, or general infinite-dimensional von Neumann
    algebra Tomita-Takesaki theory and Petz recovery. -/
theorem thm_cyrs_infinite_dim_stone_tomita_type_iii_haag_and_quantum_dpi :
    -- (1) Infinite-dimensional unbounded Stone's theorem `H* = H`
    (∀ (ℋ : Type) [NormedAddCommGroup ℋ] [InnerProductSpace ℂ ℋ] [CompleteSpace ℋ]
      (U : ℝ → (ℋ ≃ₗᵢ[ℂ] ℋ)),
      U 0 = LinearIsometryEquiv.refl ℂ ℋ →
      (∀ s t : ℝ, ∀ ψ : ℋ, U (s + t) ψ = U s (U t ψ)) →
      (∀ ψ : ℋ, Continuous fun t : ℝ => U t ψ) →
      (∀ ψ φ₁ φ₂ : ℋ, IsStoneGen U ψ φ₁ → IsStoneGen U ψ φ₂ → φ₁ = φ₂) ∧
      (IsStoneGen U 0 0 ∧
        (∀ ψ₁ φ₁ ψ₂ φ₂ : ℋ, IsStoneGen U ψ₁ φ₁ → IsStoneGen U ψ₂ φ₂ →
          IsStoneGen U (ψ₁ + ψ₂) (φ₁ + φ₂)) ∧
        (∀ (c : ℂ) (ψ ϕ : ℋ), IsStoneGen U ψ ϕ → IsStoneGen U (c • ψ) (c • ϕ))) ∧
      (∀ (s : ℝ) (ψ ϕ : ℋ), IsStoneGen U ψ ϕ →
        IsStoneGen U (U s ψ) (U s ϕ) ∧ HasDerivAt (fun t : ℝ => U t ψ) ((-Complex.I) • U s ϕ) s) ∧
      (∀ ψ₁ φ₁ ψ₂ φ₂ : ℋ, IsStoneGen U ψ₁ φ₁ → IsStoneGen U ψ₂ φ₂ →
        inner ℂ φ₁ ψ₂ = inner ℂ ψ₁ φ₂) ∧
      ((∀ (ε : ℝ) (ψ : ℋ), 0 < ε →
          IsStoneGen U (stoneMollify U ε ψ)
            ((Complex.I * ((ε⁻¹ : ℝ) : ℂ)) • (U ε ψ - ψ))) ∧
        (∀ ψ : ℋ, Tendsto (fun n : ℕ => stoneMollify U (1 / ((n : ℝ) + 1)) ψ) atTop (𝓝 ψ)) ∧
        Dense (stoneDomain U)) ∧
      ((∀ (z : ℂ) (ψ : ℋ), 0 < z.re →
          ‖stoneResolventPlus U z ψ‖ ≤ (1 / z.re) * ‖ψ‖ ∧
          ‖stoneResolventMinus U z ψ‖ ≤ (1 / z.re) * ‖ψ‖) ∧
        (∀ (z w : ℂ) (ψ : ℋ), 0 < z.re → 0 < w.re →
          stoneResolventPlus U z ψ - stoneResolventPlus U w ψ =
            (w - z) • stoneResolventPlus U z (stoneResolventPlus U w ψ))) ∧
      ((∀ χ : ℋ, ∃ ψ ϕ : ℋ, IsStoneGen U ψ ϕ ∧ ϕ - Complex.I • ψ = χ) ∧
        (∀ χ : ℋ, ∃ ψ ϕ : ℋ, IsStoneGen U ψ ϕ ∧ ϕ + Complex.I • ψ = χ)) ∧
      (∀ (ψSeq φSeq : ℕ → ℋ) (ψ ϕ : ℋ),
        (∀ n : ℕ, IsStoneGen U (ψSeq n) (φSeq n)) →
        Tendsto ψSeq atTop (𝓝 ψ) →
        Tendsto φSeq atTop (𝓝 ϕ) →
        IsStoneGen U ψ ϕ) ∧
      (∀ ψ ϕ : ℋ,
        (∀ ξ η : ℋ, IsStoneGen U ξ η → inner ℂ η ψ = inner ℂ ξ ϕ) →
        IsStoneGen U ψ ϕ)) ∧
    -- (2) Full biconditional Petz relative-entropy equality recovery
    (∀ (m n : Type) [Fintype m] [DecidableEq m] [Fintype n] [DecidableEq n] (k : ℕ)
      (K : Fin k → Matrix m n ℂ),
      (∑ a : Fin k, (K a)ᴴ * K a = 1) →
      ∀ (ρ σ : Matrix n n ℂ), ρ.PosDef → ∀ (hσ : σ.PosDef),
        (krausChannel K ρ).PosDef → ∀ (hΦσ : (krausChannel K σ).PosDef),
        relEnt (krausChannel K ρ) (krausChannel K σ) ≤ relEnt ρ σ ∧
        (relEnt (krausChannel K ρ) (krausChannel K σ) = relEnt ρ σ ↔
          petzChannel K σ hσ hΦσ (krausChannel K ρ) = ρ)) ∧
    -- (3) Tomita-Takesaki modular conjugation & Powers Type `III_λ` non-traciality
    (∀ (n : Type) [Fintype n] [DecidableEq n]
      (ρ : Matrix n n ℂ) (hρ : ρ.PosDef)
      (lam : ℝ), 0 < lam → lam < 1 →
      ((∀ A : Matrix n n ℂ, A ≠ 0 → 0 < (gnsInner ρ A A).re) ∧
        (∀ A : Matrix n n ℂ, tomitaJ ρ hρ (tomitaDelta ρ hρ (1 / 2) A) = tomitaS A) ∧
        (∀ A : Matrix n n ℂ, tomitaJ ρ hρ (tomitaJ ρ hρ A) = A) ∧
        (∀ (c : ℂ) (A B : Matrix n n ℂ),
          tomitaJ ρ hρ (c • A + B) = star c • tomitaJ ρ hρ A + tomitaJ ρ hρ B) ∧
        (∀ A B : Matrix n n ℂ,
          gnsInner ρ (tomitaJ ρ hρ A) (tomitaJ ρ hρ B) = star (gnsInner ρ A B)) ∧
        (∀ A : Matrix n n ℂ,
          tomitaJ ρ hρ (tomitaDelta ρ hρ (1 / 2) (tomitaJ ρ hρ A)) =
            tomitaDelta ρ hρ (-1 / 2) A) ∧
        (∀ A X : Matrix n n ℂ,
          tomitaJ ρ hρ (leftMul A (tomitaJ ρ hρ X)) = rightMul (tomitaJ ρ hρ A) X) ∧
        (∀ A B X : Matrix n n ℂ,
          leftMul B (tomitaJ ρ hρ (leftMul A (tomitaJ ρ hρ X))) =
            tomitaJ ρ hρ (leftMul A (tomitaJ ρ hρ (leftMul B X)))) ∧
        (∀ A : Matrix n n ℂ, ∃ B : Matrix n n ℂ, ∀ X : Matrix n n ℂ,
          tomitaJ ρ hρ (leftMul B (tomitaJ ρ hρ X)) = rightMul A X) ∧
        (∀ A Y : Matrix n n ℂ, tomitaS (leftMul A (tomitaS Y)) = rightMul Aᴴ Y) ∧
        (∀ (t : ℝ) (A X : Matrix n n ℂ),
          tomitaDelta ρ hρ (Complex.I * (t : ℂ))
            (leftMul A (tomitaDelta ρ hρ (-(Complex.I * (t : ℂ))) X)) =
              leftMul (modularFlow ρ hρ (t : ℂ) A) X)) ∧
      ((∀ N : ℕ, (powersState lam N).PosDef ∧ (powersState lam N).trace = 1) ∧
        (∀ (N : ℕ) (x y : Fin N → Bool),
          powersWeight lam x / powersWeight lam y =
            lam ^ (((Finset.univ.filter fun i : Fin N => x i = true).card : ℤ) -
              ((Finset.univ.filter fun i : Fin N => y i = true).card : ℤ))) ∧
        (∀ (N : ℕ) (k : ℤ), -(N : ℤ) ≤ k → k ≤ (N : ℤ) →
          ∃ x y : Fin N → Bool, powersWeight lam x / powersWeight lam y = lam ^ k) ∧
        (∀ N : ℕ, 1 ≤ N →
          let x₀ : Fin N → Bool := fun _ => false
          let x₁ : Fin N → Bool := fun i => decide (i.1 = 0)
          let E₀₁ : Matrix (Fin N → Bool) (Fin N → Bool) ℂ := Matrix.single x₀ x₁ 1
          let E₁₀ : Matrix (Fin N → Bool) (Fin N → Bool) ℂ := Matrix.single x₁ x₀ 1
          (powersState lam N * E₁₀ * E₀₁).trace = (lam : ℂ) * (powersState lam N * E₀₁ * E₁₀).trace ∧
          ∀ ω : Matrix (Fin N → Bool) (Fin N → Bool) ℂ,
            (ω * E₁₀ * E₀₁).trace = (lam : ℂ) * (ω * E₀₁ * E₁₀).trace →
            (ω * E₀₁ * E₁₀).trace ≠ 0 →
            ¬ (∀ A B : Matrix (Fin N → Bool) (Fin N → Bool) ℂ,
              (ω * A * B).trace = (ω * B * A).trace)) ∧
        (∀ N : ℕ,
          2 - 2 * ((1 + Real.sqrt lam) / Real.sqrt (2 * (1 + lam))) ^ N ≤
            ∑ x : Fin N → Bool, |powersWeight lam x - (2 : ℝ)⁻¹ ^ N| ∧
          ∑ x : Fin N → Bool, |powersWeight lam x - (2 : ℝ)⁻¹ ^ N| ≤ 2) ∧
        Tendsto (fun N : ℕ => ∑ x : Fin N → Bool, |powersWeight lam x - (2 : ℝ)⁻¹ ^ N|)
          atTop (𝓝 2))) ∧
    -- (4) Haag / Shale-Stinespring Bogoliubov unitary inequivalence
    (((∀ r : ℝ, (bogoMatrix r).det = 1) ∧
        (∀ r : ℝ, (bogoMatrix r)ᵀ * symplecticJ * bogoMatrix r = symplecticJ) ∧
        (∀ r₁ r₂ : ℝ, bogoMatrix r₁ * bogoMatrix r₂ = bogoMatrix (r₁ + r₂))) ∧
      (∀ (r : ℕ → ℝ) (N : ℕ),
        Real.exp (-(1 / 2) * ∑ k ∈ Finset.range N, (Real.sinh (r k)) ^ 2) ≤ bogoOverlap r N ∧
        bogoOverlap r N ≤ (Real.sqrt (1 + ∑ k ∈ Finset.range N, (Real.sinh (r k)) ^ 2))⁻¹) ∧
      (∀ r : ℕ → ℝ,
        ((∃ L : ℝ, 0 < L ∧ Tendsto (bogoOverlap r) atTop (𝓝 L)) ↔
          Summable (fun k : ℕ => (Real.sinh (r k)) ^ 2)) ∧
        (Tendsto (bogoOverlap r) atTop (𝓝 0) ↔
          ¬ Summable (fun k : ℕ => (Real.sinh (r k)) ^ 2)) ∧
        (Summable (fun k : ℕ => (Real.sinh (r k)) ^ 2) →
          0 < Real.exp (-(1 / 2) * ∑' k : ℕ, (Real.sinh (r k)) ^ 2) ∧
          ∀ N : ℕ, Real.exp (-(1 / 2) * ∑' k : ℕ, (Real.sinh (r k)) ^ 2) ≤ bogoOverlap r N)) ∧
      (∀ (r : ℕ → ℝ) (r₀ : ℝ), 0 < r₀ → (∀ k : ℕ, r₀ ≤ |r k|) →
        ¬ Summable (fun k : ℕ => (Real.sinh (r k)) ^ 2) ∧
        (0 < (Real.cosh r₀)⁻¹ ∧ (Real.cosh r₀)⁻¹ < 1) ∧
        (∀ N : ℕ, bogoOverlap r N ≤ ((Real.cosh r₀)⁻¹) ^ N) ∧
        Tendsto (bogoOverlap r) atTop (𝓝 0))) ∧
    -- (5) Quantum Data Processing Inequality & Strong Subadditivity of von Neumann entropy
    ((∀ {n : Type} [Fintype n] [DecidableEq n] (ρ σ : Matrix n n ℂ),
        ρ.PosDef → σ.PosDef → ∀ U : Matrix.unitaryGroup n ℂ,
        relEntropy ((U : Matrix n n ℂ) * ρ * (U : Matrix n n ℂ)ᴴ)
          ((U : Matrix n n ℂ) * σ * (U : Matrix n n ℂ)ᴴ) = relEntropy ρ σ) ∧
      (∀ {A B : Type} [Fintype A] [DecidableEq A] [Fintype B] [DecidableEq B]
        (ρ σ : Matrix A A ℂ) (τ : Matrix B B ℂ),
        ρ.PosDef → σ.PosDef → τ.PosDef → τ.trace = 1 →
        relEntropy (Matrix.kronecker ρ τ) (Matrix.kronecker σ τ) = relEntropy ρ σ) ∧
      (∀ {m n : Type} [Fintype m] [DecidableEq m] [Fintype n] [DecidableEq n] {k : ℕ}
        (K : Fin k → Matrix m n ℂ) (_hTP : ∑ a : Fin k, (K a)ᴴ * K a = 1)
        (ρ σ : Matrix n n ℂ) (_hρ : ρ.PosDef) (hσ : σ.PosDef)
        (_hΦρ : (krausChannel K ρ).PosDef) (hΦσ : (krausChannel K σ).PosDef),
        relEntropy (krausChannel K ρ) (krausChannel K σ) ≤ relEntropy ρ σ ∧
        (∑ a : Fin k, (petzKraus K σ hσ hΦσ a)ᴴ * petzKraus K σ hσ hΦσ a = 1) ∧
        (∀ (r : Type) [Fintype r] [DecidableEq r] (Z : Matrix (r × m) (r × m) ℂ),
          Z.PosSemidef → (amplifyMap r (petzChannel K σ hσ hΦσ) Z).PosSemidef) ∧
        petzChannel K σ hσ hΦσ (krausChannel K σ) = σ ∧
        (relEntropy (krausChannel K ρ) (krausChannel K σ) = relEntropy ρ σ ↔
          petzChannel K σ hσ hΦσ (krausChannel K ρ) = ρ)) ∧
      (∀ {A B C : Type} [Fintype A] [DecidableEq A] [Nonempty A]
        [Fintype B] [DecidableEq B] [Nonempty B]
        [Fintype C] [DecidableEq C] [Nonempty C]
        (ρ : Matrix (A × B × C) (A × B × C) ℂ),
        ρ.PosDef →
        vnEntropy ρ + vnEntropy (partialTraceLeft (partialTraceThird ρ)) ≤
          vnEntropy (partialTraceThird ρ) + vnEntropy (partialTraceLeft ρ))) := by
  refine ⟨?_, ?_, ?_, thm_haag_shale_stinespring_bogoliubov_unitary_inequivalence,
    thm_quantum_data_processing_strong_subadditivity_and_petz_sufficiency⟩
  · intro ℋ _ _ _ U hZero hAdd hCont
    exact thm_infinite_dim_unbounded_stone_dense_domain_resolvent_and_self_adjoint U hZero hAdd hCont
  · intro m n _ _ _ _ k K hTP ρ σ hρ hσ hΦρ hΦσ
    exact thm_petz_relative_entropy_equality_sufficiency_iff_recovery K hTP ρ σ hρ hσ hΦρ hΦσ
  · intro n _ _ ρ hρ lam hlam hlam1
    exact thm_tomita_takesaki_modular_conjugation_and_powers_type_iii_nontraciality ρ hρ hlam hlam1

/-! ## Section 6: Master Scope Boundary Certificate -/

/-- Certified Tier-A invariant bundle and explicit Tier-C open-frontier markers for the continuum
    Yang-Mills, Regge gravity, infinite-volume dynamics, and Stone/Type-III QFT bridge. -/
structure ScopeBoundary where
  /-- Tier-A: Arbitrary-`N` `U(N)` Wilson Haar OS, Dobrushin limit, Fekete/Ursell & Peter-Weyl. -/
  unitaryWilsonDobrushinPeterWeylProved : Prop
  /-- Tier-A: OS quotient/gap, axial gauge/coercivity, asymptotic freedom & conditional crossover. -/
  osReconstructionAndBalabanCoercivityProved : Prop
  /-- Tier-A: Non-Abelian `SO(4)` Bianchi, CMS `O(h²)` Regge, 2-TT gravitons, `D₄` isotropy & Schläfli. -/
  reggeContinuumGravitonAndSchlafliProved : Prop
  /-- Tier-A: Master projection of the `ZMod 3` 4D toric code `T⁴_L` and Gosset-Mozgunov witness
      from Headline Theorem 4 (which proves infinite-volume Lieb-Robinson and local ADHH
      prethermalization in full generality). -/
  infiniteVolumeDynamicsAndCodesProved : Prop
  /-- Tier-A: Infinite-dim Stone `H* = H`, Petz iff, Powers Type `III_λ`, Haag & Quantum DPI/SSA. -/
  stoneTomitaHaagAndQuantumDPIProved : Prop
  /-- Tier-C (open): Unconditional 4D `SU(N)` Yang-Mills weak-to-strong continuum crossover & mass gap. -/
  continuumYangMillsCrossoverOpen : Bool
  /-- Tier-C (open): Non-perturbative quantum gravity measure over 4-geometries. -/
  nonPerturbativeQuantumGravityMeasureOpen : Bool
  /-- Tier-C (open): Interacting 4D Haag-Kastler Type `III_1` local quantum field net. -/
  interacting4DTypeIII1NetOpen : Bool

/-- Concrete scope boundary record pairing the five Tier-A mathematical pillars with explicit
    Tier-C open-frontier flags. -/
def certifiedScopeBoundary : ScopeBoundary where
  unitaryWilsonDobrushinPeterWeylProved :=
    (∀ (E Epos Eneg E₀ : Type) [Fintype E] [Fintype Epos] [Fintype Eneg] [Fintype E₀]
      (N m : ℕ)
      (μ : Measure (Matrix.unitaryGroup (Fin N) ℂ))
      [IsHaarMeasure μ] [IsProbabilityMeasure μ]
      (P : HalfSpacePartition E Epos Eneg E₀)
      (Wpos : (Epos → Matrix.unitaryGroup (Fin N) ℂ) → ℂ),
      BoundedMeasurable Wpos →
      ∀ (β : ℝ), 0 ≤ β →
      ∀ (V : Fin m → (Epos → Matrix.unitaryGroup (Fin N) ℂ) →
          (E₀ → Matrix.unitaryGroup (Fin N) ℂ) → Matrix.unitaryGroup (Fin N) ℂ),
        (∀ p, Measurable (Function.uncurry (V p))) →
        ∀ F : (Epos → Matrix.unitaryGroup (Fin N) ℂ) → ℂ, BoundedMeasurable F →
          0 ≤ (wilsonMatrixOsForm μ P Wpos β V F F).re ∧
          (wilsonMatrixOsForm μ P Wpos β V F F).im = 0) ∧
    (∀ (S : Type) [Nonempty S] (spec : DobrushinSpec S),
      ∃ μ_inf : ((ℕ → S) → ℝ) → ℝ,
        ∀ (μ_seq : ℕ → ProbExpectation S),
          (∀ n i : ℕ, i < n → ∀ g : (ℕ → S) → ℝ, DobrushinObs g →
            (μ_seq n).eval (spec.γ i g) = (μ_seq n).eval g) →
          ∀ f : (ℕ → S) → ℝ, DobrushinObs f →
            Tendsto (fun n : ℕ => (μ_seq n).eval f) atTop (𝓝 (μ_inf f))) ∧
    (∀ (G : Type) [Group G] [TopologicalSpace G] [IsTopologicalGroup G] [CompactSpace G]
      [MeasurableSpace G] [BorelSpace G]
      (μ : Measure G) [IsHaarMeasure μ] [IsProbabilityMeasure μ]
      (d₁ : ℕ) (ρ : G →* Matrix.unitaryGroup (Fin d₁) ℂ),
      Continuous ρ → IsIrreducibleRep ρ →
      ∫ g : G, starRingEnd ℂ (repChar ρ g) * repChar ρ g ∂μ = 1)
  osReconstructionAndBalabanCoercivityProved :=
    (∀ (V : Type) [AddCommGroup V] [Module ℂ V]
      (B : OSHermitianForm V) (T : OSLinearSemigroup B)
      (x : OSQuotient B) (m : ℝ), 0 < m →
      (∃ C : ℝ, ∀ n : ℕ, 1 ≤ n →
        ‖osQuotientInner B x (osQuotientTransfer T n x)‖ ≤ C * Real.exp (-m * (n : ℝ))) →
      (1 - Real.exp (-m)) * (osQuotientInner B x x).re ≤
        (osQuotientInner B x x - osQuotientInner B x (osQuotientTransfer T 1 x)).re) ∧
    (∀ (N : ℕ) (X : Matrix (Fin N) (Fin N) ℂ), X.IsHermitian →
      (∑ i : Fin N, ∑ j : Fin N, ‖X i j‖ ^ 2 ≤ 1) →
      (11 / 24 : ℝ) * (∑ i : Fin N, ∑ j : Fin N, ‖X i j‖ ^ 2) ≤
        (N : ℝ) - ((NormedSpace.exp (Complex.I • X)).trace).re ∧
      (N : ℝ) - ((NormedSpace.exp (Complex.I • X)).trace).re ≤
        (1 / 2 : ℝ) * (∑ i : Fin N, ∑ j : Fin N, ‖X i j‖ ^ 2)) ∧
    (∀ N : ℕ, 2 ≤ N → 0 < ymBeta0 N ∧ 0 < ymBeta1 N)
  reggeContinuumGravitonAndSchlafliProved :=
    (witnessB1 ∈ so4Lie ∧ orderedHolonomy [witnessB1, witnessB2, witnessB3] = 1 ∧
      matComm witnessB1 witnessB2 ≠ 0) ∧
    (∀ (K₁ K₂ Ω₁ Ω₂ : ℝ), 0 < K₁ → 0 < K₂ → 0 < Ω₁ → 0 < Ω₂ →
      Tendsto
        (fun h : ℝ =>
          reggeAction4D
            (productS2S2ReggeDecomposition K₁ K₂ h
              (Nat.floor (Ω₁ / dualArea2D h)) (Nat.floor (Ω₂ / dualArea2D h))))
        (nhdsWithin 0 (Set.Ioi 0))
        (nhds ((1 / 2 : ℝ) * (2 * (K₁ + K₂)) * (Ω₁ * Ω₂)))) ∧
    (∀ ω : ℝ, ω ≠ 0 →
      Module.finrank ℝ (TTSubspace ω) = 2 ∧
      TTSubspace ω ⊓ PureGaugeSubspace (nullWavevector ω) = ⊥) ∧
    (∀ (cPlus cCross a : ℝ), (cPlus ≠ 0 ∨ cCross ≠ 0) → 0 < a → a ≤ 9 / 10 →
      ‖d4GravitonOp kDiag (ttMode cPlus cCross) a - d4GravitonOp kAxis (ttMode cPlus cCross) a‖ <
        ‖z4GravitonOp kDiag (ttMode cPlus cCross) a - z4GravitonOp kAxis (ttMode cPlus cCross) a‖) ∧
    (IsValidNonEucGram 1 rightSphericalAngles ∧ IsValidNonEucGram (-1) compactHyperbolicAngles)
  infiniteVolumeDynamicsAndCodesProved :=
    (∀ (L : ℕ) [NeZero L], 3 ≤ L →
      ((toric4D_d2 L).comp (toric4D_d3 L) = 0) ∧
      (Module.finrank (ZMod 3)
          (LinearMap.ker (toric4D_d2 L) ⧸
            (LinearMap.range (toric4D_d3 L)).comap (LinearMap.ker (toric4D_d2 L)).subtype) = 6) ∧
      (∀ z ∈ LinearMap.ker (toric4D_d2 L), z ∉ LinearMap.range (toric4D_d3 L) →
        L ^ 2 ≤ toric4D_wt2 z)) ∧
    (∀ (E : ℝ) (ψ : Fin 2 → ℂ), ψ ≠ 0 → 0 < E →
      knabeGlobalHamiltonian gmWitnessProj *ᵥ ψ = (E : ℂ) • ψ → (1 / 48 : ℝ) ≤ E)
  stoneTomitaHaagAndQuantumDPIProved :=
    (∀ (ℋ : Type) [NormedAddCommGroup ℋ] [InnerProductSpace ℂ ℋ] [CompleteSpace ℋ]
      (U : ℝ → (ℋ ≃ₗᵢ[ℂ] ℋ)),
      U 0 = LinearIsometryEquiv.refl ℂ ℋ →
      (∀ s t : ℝ, ∀ ψ : ℋ, U (s + t) ψ = U s (U t ψ)) →
      (∀ ψ : ℋ, Continuous fun t : ℝ => U t ψ) →
      Dense (stoneDomain U) ∧
      (∀ ψ ϕ : ℋ,
        (∀ ξ η : ℋ, IsStoneGen U ξ η → inner ℂ η ψ = inner ℂ ξ ϕ) →
        IsStoneGen U ψ ϕ)) ∧
    (∀ (m n : Type) [Fintype m] [DecidableEq m] [Fintype n] [DecidableEq n] (k : ℕ)
      (K : Fin k → Matrix m n ℂ),
      (∑ a : Fin k, (K a)ᴴ * K a = 1) →
      ∀ (ρ σ : Matrix n n ℂ), ρ.PosDef → ∀ (hσ : σ.PosDef),
        (krausChannel K ρ).PosDef → ∀ (hΦσ : (krausChannel K σ).PosDef),
        relEnt (krausChannel K ρ) (krausChannel K σ) = relEnt ρ σ ↔
          petzChannel K σ hσ hΦσ (krausChannel K ρ) = ρ) ∧
    (∀ lam : ℝ, 0 < lam → lam < 1 →
      Tendsto (fun N : ℕ => ∑ x : Fin N → Bool, |powersWeight lam x - (2 : ℝ)⁻¹ ^ N|)
        atTop (𝓝 2)) ∧
    (∀ (r : ℕ → ℝ) (r₀ : ℝ), 0 < r₀ → (∀ k : ℕ, r₀ ≤ |r k|) →
      Tendsto (bogoOverlap r) atTop (𝓝 0)) ∧
    (∀ {A B C : Type} [Fintype A] [DecidableEq A] [Nonempty A]
      [Fintype B] [DecidableEq B] [Nonempty B]
      [Fintype C] [DecidableEq C] [Nonempty C]
      (ρ : Matrix (A × B × C) (A × B × C) ℂ),
      ρ.PosDef →
      vnEntropy ρ + vnEntropy (partialTraceLeft (partialTraceThird ρ)) ≤
        vnEntropy (partialTraceThird ρ) + vnEntropy (partialTraceLeft ρ))
  continuumYangMillsCrossoverOpen := true
  nonPerturbativeQuantumGravityMeasureOpen := true
  interacting4DTypeIII1NetOpen := true

private def trivialSpanningTree : RootedSpanningTree Unit where
  root := ()
  parent := fun _ => none
  depth := fun _ => 0
  parent_root := rfl
  parent_none_iff := fun u => ⟨fun _ => Subsingleton.elim u (), fun _ => rfl⟩
  depth_parent_lt := fun _ _ h => by cases h

/-- **Headline Theorem 6 (Unified Master Summary & Candid Tier-C Scope Boundary):**
    Certifies the five Tier-A Yang-Mills/Dobrushin/Peter-Weyl, OS/Balaban/asymptotic-freedom,
    Regge/Bianchi/2-TT-graviton/curved-Schläfli, infinite-volume Lieb-Robinson/ADHH/Gosset-Mozgunov/
    4D-toric-code, and infinite-dimensional Stone/Petz/Tomita-Type-`III_λ`/Haag/Quantum-DPI/SSA
    invariants paired alongside Vibe's exact `{3,4,3,4}` Coxeter transport, antipodal stream
    reversal `S R S = R`, and unconditional `18^D` cusp-shell growth, while explicitly flagging the
    three Tier-C open-frontier boundaries.

    Does not prove:
    - Unconditional 4D `SU(N)` Yang-Mills continuum crossover and mass gap without bulk phase
      transition (`continuumYangMillsCrossoverOpen = true`).
    - A non-perturbative quantum gravity path-integral measure over 4-geometries
      (`nonPerturbativeQuantumGravityMeasureOpen = true`).
    - An interacting 4D Haag-Kastler Type `III_1` local quantum field net
      (`interacting4DTypeIII1NetOpen = true`). -/
theorem thm_cyrs_master_scope_boundary :
    -- Tier-A: Certified Yang-Mills, Regge gravity, infinite-volume dynamics & Stone/Type-III QFT
    (certifiedScopeBoundary.unitaryWilsonDobrushinPeterWeylProved ∧
      certifiedScopeBoundary.osReconstructionAndBalabanCoercivityProved ∧
      certifiedScopeBoundary.reggeContinuumGravitonAndSchlafliProved ∧
      certifiedScopeBoundary.infiniteVolumeDynamicsAndCodesProved ∧
      certifiedScopeBoundary.stoneTomitaHaagAndQuantumDPIProved) ∧
    -- Tier-A: Vibe `{3,4,3,4}` Coxeter transport, antipodal reversal & `18^D` cusp growth
    ((∀ w : List (Fin 24),
        mat5Mul (mat5Transpose (evalTransportWord w))
          (mat5Mul twiceGram (evalTransportWord w)) = twiceGram ∧
        mat5Mul (evalTransportWord w) (evalTransportWord (revAntipodal w)) = mat5Id) ∧
      (∀ (ψ : Mat5 → Fin 24 → ℂ),
        honeycombStream (slotReverse (honeycombStream ψ)) = slotReverse ψ) ∧
      (∀ D : ℕ, cuspShell (D + 1) ≥ 18 * cuspShell D) ∧
      (∀ D : ℕ, cuspShell D ≥ 18 ^ D)) ∧
    -- Tier-C: Candid open-frontier markers
    (certifiedScopeBoundary.continuumYangMillsCrossoverOpen = true ∧
      certifiedScopeBoundary.nonPerturbativeQuantumGravityMeasureOpen = true ∧
      certifiedScopeBoundary.interacting4DTypeIII1NetOpen = true) := by
  refine ⟨⟨?_, ?_, ?_, ?_, ?_⟩,
    ⟨?_, ?_, thm_cusp_growth_ge_18.2, thm_unconditional_cusp_shell_exp⟩,
    ⟨rfl, rfl, rfl⟩⟩
  · dsimp only [certifiedScopeBoundary]
    refine ⟨?_, ?_, ?_⟩
    · intro E Epos Eneg E₀ _ _ _ _ N m μ _ _ P Wpos hW β hβ V hV F hF
      exact (thm_cyrs_unitary_wilson_dobrushin_fekete_and_peter_weyl.1 E Epos Eneg E₀ N m μ P Wpos
        hW β hβ V hV).2.2.2.1 F hF
    · intro S _ spec
      obtain ⟨μ_inf, _, _, _, hSeq⟩ :=
        (thm_cyrs_unitary_wilson_dobrushin_fekete_and_peter_weyl.2.1 S spec).2.2.2.2
      exact ⟨μ_inf, fun μ_seq hFinDLR f hf => (hSeq μ_seq hFinDLR).1 f hf |>.2⟩
    · intro G _ _ _ _ _ _ μ _ _ d₁ ρ hρC hρI
      exact ((thm_cyrs_unitary_wilson_dobrushin_fekete_and_peter_weyl.2.2.2 G μ d₁ d₁ ρ hρC ρ hρC).2.2
        hρI).2.2
  · dsimp only [certifiedScopeBoundary]
    refine ⟨?_, ?_, ?_⟩
    · intro V _ _ B T x m hm hClust
      exact ((thm_cyrs_os_reconstruction_balaban_coercivity_and_crossover.1 V B T).2.2.2.2 x m hm
        hClust).2.2.1
    · intro N X hX hFrob
      have hCoer := (thm_cyrs_os_reconstruction_balaban_coercivity_and_crossover.2.1 Unit Unit
        trivialSpanningTree (fun _ _ => ()) N X hX).2.2.2.2.2.2.2 hFrob
      exact ⟨hCoer.2.1, hCoer.2.2⟩
    · intro N hN
      exact (thm_cyrs_os_reconstruction_balaban_coercivity_and_crossover.2.2.1 N hN).1
  · dsimp only [certifiedScopeBoundary]
    have hReg := thm_cyrs_regge_continuum_bianchi_graviton_and_curved_schlafli
    refine ⟨⟨hReg.1.2.2.2.2.2.2.1, hReg.1.2.2.2.2.2.2.2.2.2.1, hReg.1.2.2.2.2.2.2.2.2.2.2.1⟩,
      hReg.2.1.2.2.2.2.2.2.2,
      fun ω hω => ⟨(hReg.2.2.1.2.2.2 ω hω).2.1, (hReg.2.2.1.2.2.2 ω hω).2.2.2.2.2.2.2.2⟩,
      hReg.2.2.2.1.2.2.2.2.2.2.2,
      ⟨hReg.2.2.2.2.2.2.2.2.1, hReg.2.2.2.2.2.2.2.2.2.2.1⟩⟩
  · dsimp only [certifiedScopeBoundary]
    have hDyn := thm_cyrs_infinite_volume_lr_adhh_gap_bootstrap_and_homological_codes (𝓐 := ℝ)
    refine ⟨?_, hDyn.2.2.1.2.2.2.2.2.2.2⟩
    intro L _ hL
    have hT := hDyn.2.2.2.1.2.2 L hL
    exact ⟨hT.1, hT.2.1, hT.2.2.1⟩
  · dsimp only [certifiedScopeBoundary]
    have hQFT := thm_cyrs_infinite_dim_stone_tomita_type_iii_haag_and_quantum_dpi
    refine ⟨?_, ?_, ?_, ?_, hQFT.2.2.2.2.2.2.2⟩
    · intro ℋ _ _ _ U hZero hAdd hCont
      have hSt := hQFT.1 ℋ U hZero hAdd hCont
      exact ⟨hSt.2.2.2.2.1.2.2, hSt.2.2.2.2.2.2.2.2⟩
    · intro m n _ _ _ _ k K hTP ρ σ hρ hσ hΦρ hΦσ
      exact (hQFT.2.1 m n k K hTP ρ σ hρ hσ hΦρ hΦσ).2
    · intro lam hlam hlam1
      have hIdPos : (1 : Matrix (Fin 1) (Fin 1) ℂ).PosDef := Matrix.PosDef.one
      exact (hQFT.2.2.1 (Fin 1) 1 hIdPos lam hlam hlam1).2.2.2.2.2.2
    · intro r r₀ hr₀ hbound
      exact (hQFT.2.2.2.1.2.2.2 r r₀ hr₀ hbound).2.2.2
  · intro w
    exact ⟨(thm_coxeter_word_lorentz_and_inverse w).1,
      (thm_coxeter_word_lorentz_and_inverse w).2.1⟩
  · intro ψ
    exact (thm_honeycomb_stream_antipodal_reversal ψ).2

end ContinuumYangMillsReggeAndStoneQFTBridge
end Vibe

end
