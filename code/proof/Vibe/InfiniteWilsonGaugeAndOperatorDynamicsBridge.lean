module

public import Vibe.CoxeterTransport
public import Vibe.CuspGrowth
public import Work.HaarGaugeReflectionPositivityAndClusterConvergence
public import Work.BanachOperatorLieTrotterAndLiebRobinson
public import Work.InfiniteVolumeWilsonOSAndUrsellClusterAnalyticity
public import Work.FiniteDimStoneConverseAndNonAmenableKMSModular

/-!
# Vibe Theory: Finite-Volume Uniform Wilson Gauge, Polymer Analyticity, and Operator Dynamics Bridge

Scope: Six constructive headline theorems pairing `Work`'s compact-group Haar gauge invariance,
finite-volume exponential Wilson Osterwalder-Schrader reflection positivity, transfer-matrix
spectral gap, Kotecký-Preiss polymer analyticity, Banach Lie-Trotter/Strang-Suzuki/Lieb-Robinson/
Floquet-Magnus dynamics, finite-dimensional Stone converse, modular KMS uniqueness, Kraus CPTP
Petz recovery, and `C*`-algebra Tsirelson bound alongside `Vibe.CoxeterTransport` and
`Vibe.CuspGrowth`:

1. `thm_iwgo_haar_gauge_invariance_and_exp_wilson_os_positivity`: Product Haar local gauge
   invariance, finite-sum and exponential (`β ≥ 0`) Wilson-type OS reflection positivity, and
   concrete 4D `D_4` six-forward-link slice and strong-coupling polymer (`u ≤ 1/120`) bounds.
2. `thm_iwgo_os_transfer_gap_and_polymer_analytic_decay`: OS transfer-semigroup `C`-independent
   spectral-gap contraction alongside Kotecký-Preiss non-vanishing, strengthened-KP exponential
   decay of pinned correlation ratios, and zero-free complex polydisk uniform pressure bounds.
3. `thm_iwgo_banach_lie_trotter_and_strang_suzuki_convergence`: Exact Duhamel commutator bounds,
   `O(1/n)` Lie-Trotter convergence, and BCH-sharp `O(1/n²)` Strang-Suzuki convergence over any
   complete normed unital `ℝ`-algebra.
4. `thm_iwgo_coxeter3434_lieb_robinson_and_floquet_magnus`: Abstract finite-graph Lieb-Robinson
   light cones (specialized to the abstract degree bound `Δ ≤ 47`, velocity `94 J e^μ / μ`, matching
   the 24-regular `{3,4,3,4}` honeycomb edge-overlap count) and convergent high-frequency
   (`ω ≥ 12π J`) Banach Floquet-Magnus prethermalization paired alongside `Vibe.CoxeterTransport`
   (`evalTransportWord`, `honeycombStream`) and `Vibe.CuspGrowth` (`cuspShell (D + 1) ≥ 18 * cuspShell D`).
5. `thm_iwgo_stone_converse_kms_petz_and_cstar_tsirelson`: Continuity-only finite-dimensional
   Stone converse, complex-time modular KMS strip analyticity and uniqueness, explicit CPTP Petz
   transpose recovery with exact algebraic congruence fixed-point characterization, and the
   unconditional `C*`-algebra Tsirelson bound `‖S‖ ≤ 2√2` with classical collapse `‖S‖ ≤ 2`.
6. `thm_iwgo_master_scope_boundary`: Unified summary certificate of the Tier-A mathematical
   invariants paired with explicit Tier-C open-boundary markers.

Does not prove: Infinite-volume `Λ ↑ ∞` pressure or Gibbs-measure limit existence and Ursell series
convergence, continuum 4D Yang-Mills existence or mass gap in the `a → 0` (`β → ∞`) limit,
dynamical coupling of a specific `SU(N)` plaquette action into one single OS/polymer measure,
infinite-dimensional unbounded Stone generators or Type III Tomita-Takesaki modular algebras,
Petz's relative-entropy equality sufficiency (`D(ρ ‖ σ) = D(Φ(ρ) ‖ Φ(σ)) ↔ ℛ(Φ(ρ)) = ρ`), or
extensive-norm many-body Magnus divergence (`j_loc ≪ ω ≪ N j_loc`).
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace InfiniteWilsonGaugeAndOperatorDynamicsBridge

open Filter Set Topology MeasureTheory MeasureTheory.Measure
open scoped BigOperators Matrix ComplexOrder
open Work.HaarGaugeReflectionPositivityAndClusterConvergence
open Work.InfiniteVolumeWilsonOSAndUrsellClusterAnalyticity
open Work.BanachOperatorLieTrotterAndLiebRobinson hiding comm
open Work.FiniteDimStoneConverseAndNonAmenableKMSModular hiding comm

/-! ## Section 1: Haar Local Gauge Invariance, Exponential Wilson OS Positivity & `D_4` Slice -/

/-- **Headline Theorem 1 (Haar Gauge Invariance, Exponential Wilson OS Positivity & `D_4` Slice):**
    For any compact topological group `G` equipped with probability Haar measure `μ`:
    1. `μ` is unimodular and inversion-invariant, and on every finite oriented lattice `L` the
       product Haar measure `μ_E`, all `ℝ`/`ℂ` Bochner integrals, and every conjugation-invariant
       closed-loop Wilson observable are strictly invariant under every local gauge map.
    2. On every finite half-space partition `P` with bounded measurable positive-half weight `Wpos`
       and finite nonnegative crossing decomposition `(c, h)`, both the finite-sum OS form `osForm`
       (with exact Fubini factorization, reflection positivity, Cauchy-Schwarz, and null-space
       quotient closure) and the exponential Wilson-type OS form `expOsForm` for every `β ≥ 0`
       (via power-series `tsum` interchange) are reflection-positive and obey OS Cauchy-Schwarz.
    3. On any 4D `D_4` six-forward-link slice (`D4SliceEdge Epos S`) paired with an independent
       `D_4` polymer space (`area ≥ 4`, `0 ≤ u ≤ 1/120`), exact `D_4` root-slice geometry,
       product Haar gauge invariance, OS reflection positivity, and polymer non-vanishing with
       `exp(area γ)` pinning bounds all hold simultaneously.

    Does not prove: Continuum `a → 0` 4D Yang-Mills existence or mass gap, or dynamical derivation
    of a single coupled `SU(N)` plaquette character expansion uniting the OS and polymer inputs. -/
theorem thm_iwgo_haar_gauge_invariance_and_exp_wilson_os_positivity
    {G : Type*} [Group G] [TopologicalSpace G] [IsTopologicalGroup G] [CompactSpace G]
    [MeasurableSpace G] [BorelSpace G]
    (μ : Measure G) [IsHaarMeasure μ] [IsProbabilityMeasure μ] :
    -- (1) Compact-group unimodularity, inversion invariance, local gauge invariance & Wilson loops
    (∀ (V E : Type) [Fintype E] (L : OrientedLattice V E),
      (IsMulRightInvariant μ ∧ IsInvInvariant μ) ∧
      (∀ U : E → G, gaugeAct L 1 U = U) ∧
      (∀ g₁ g₂ : V → G, ∀ U : E → G,
        gaugeAct L (g₁ * g₂) U = gaugeAct L g₁ (gaugeAct L g₂ U)) ∧
      (∀ g : V → G,
        Measure.map (gaugeAct L g) (Measure.pi fun _ : E => μ) = Measure.pi fun _ : E => μ) ∧
      (∀ g : V → G, ∀ Φ : (E → G) → ℝ,
        (Integrable (fun U => Φ (gaugeAct L g U)) (Measure.pi fun _ : E => μ) ↔
          Integrable Φ (Measure.pi fun _ : E => μ)) ∧
        (∫ U, Φ (gaugeAct L g U) ∂(Measure.pi fun _ : E => μ) =
          ∫ U, Φ U ∂(Measure.pi fun _ : E => μ))) ∧
      (∀ g : V → G, ∀ Φ : (E → G) → ℂ,
        (Integrable (fun U => Φ (gaugeAct L g U)) (Measure.pi fun _ : E => μ) ↔
          Integrable Φ (Measure.pi fun _ : E => μ)) ∧
        (∫ U, Φ (gaugeAct L g U) ∂(Measure.pi fun _ : E => μ) =
          ∫ U, Φ U ∂(Measure.pi fun _ : E => μ))) ∧
      (∀ g : V → G, ∀ U : E → G, ∀ v₀ : V, ∀ γ : List (OrientedStep E),
        IsValidPath L v₀ v₀ γ →
        pathHolonomy γ (gaugeAct L g U) = g v₀ * pathHolonomy γ U * (g v₀)⁻¹ ∧
        ∀ χ : G → ℂ, (∀ h x : G, χ (h * x * h⁻¹) = χ x) →
          χ (pathHolonomy γ (gaugeAct L g U)) = χ (pathHolonomy γ U))) ∧
    -- (2) Finite-sum Haar OS reflection positivity + exponential Wilson-type Haar OS positivity
    (∀ (E Epos Eneg E₀ I : Type)
      [Fintype E] [Fintype Epos] [Fintype Eneg] [Fintype E₀] [Fintype I]
      (P : HalfSpacePartition E Epos Eneg E₀)
      (Wpos : (Epos → G) → ℂ)
      (c : I → (E₀ → G) → ℝ)
      (h : I → (Epos → G) → (E₀ → G) → ℂ),
      BoundedMeasurable Wpos →
      (∀ α, BoundedMeasurable (c α)) →
      (∀ α U₀, 0 ≤ c α U₀) →
      (∀ α, BoundedMeasurable (Function.uncurry (h α))) →
      -- (2a) Finite-sum Haar OS factorization, reflection positivity, CS & null-space closure
      ((∀ F G_obs : (Epos → G) → ℂ, BoundedMeasurable F → BoundedMeasurable G_obs →
        osForm μ P Wpos c h F G_obs =
          ∑ α : I, ∫ U₀ : E₀ → G,
            (c α U₀ : ℂ) *
              starRingEnd ℂ (∫ Upos : Epos → G, F Upos * Wpos Upos * h α Upos U₀
                ∂(Measure.pi fun _ : Epos => μ)) *
              (∫ Upos : Epos → G, G_obs Upos * Wpos Upos * h α Upos U₀
                ∂(Measure.pi fun _ : Epos => μ))
            ∂(Measure.pi fun _ : E₀ => μ)) ∧
       (∀ F : (Epos → G) → ℂ, BoundedMeasurable F →
        0 ≤ (osForm μ P Wpos c h F F).re ∧ (osForm μ P Wpos c h F F).im = 0) ∧
       (∀ F G_obs : (Epos → G) → ℂ, BoundedMeasurable F → BoundedMeasurable G_obs →
        osForm μ P Wpos c h G_obs F = starRingEnd ℂ (osForm μ P Wpos c h F G_obs) ∧
        ‖osForm μ P Wpos c h F G_obs‖ ^ 2 ≤
          (osForm μ P Wpos c h F F).re * (osForm μ P Wpos c h G_obs G_obs).re) ∧
       ((fun _ : Epos → G => (0 : ℂ)) ∈ osNullSpace μ P Wpos c h ∧
        (∀ F₁ F₂ : (Epos → G) → ℂ,
          F₁ ∈ osNullSpace μ P Wpos c h → F₂ ∈ osNullSpace μ P Wpos c h →
          (fun u => F₁ u + F₂ u) ∈ osNullSpace μ P Wpos c h) ∧
        (∀ (a : ℂ) (F : (Epos → G) → ℂ),
          F ∈ osNullSpace μ P Wpos c h →
          (fun u => a * F u) ∈ osNullSpace μ P Wpos c h) ∧
        (∀ F G_obs : (Epos → G) → ℂ,
          F ∈ osNullSpace μ P Wpos c h → BoundedMeasurable G_obs →
          osForm μ P Wpos c h F G_obs = 0 ∧ osForm μ P Wpos c h G_obs F = 0) ∧
        (∀ F₁ F₂ G₁ G₂ : (Epos → G) → ℂ,
          BoundedMeasurable F₁ → BoundedMeasurable F₂ →
          BoundedMeasurable G₁ → BoundedMeasurable G₂ →
          (fun u => F₁ u - F₂ u) ∈ osNullSpace μ P Wpos c h →
          (fun u => G₁ u - G₂ u) ∈ osNullSpace μ P Wpos c h →
          osForm μ P Wpos c h F₁ G₁ = osForm μ P Wpos c h F₂ G₂))) ∧
      -- (2b) Exponential Wilson-type Haar OS reflection positivity for all `β ≥ 0`
      (∀ β : ℝ, 0 ≤ β →
        (∀ F G_obs : (Epos → G) → ℂ, BoundedMeasurable F → BoundedMeasurable G_obs →
          HasSum (fun n : ℕ => osForm μ P Wpos (expCrossCoeff β c n) (expCrossObs h n) F G_obs)
            (expOsForm μ P Wpos β c h F G_obs) ∧
          expOsForm μ P Wpos β c h F G_obs =
            ∑' n : ℕ, osForm μ P Wpos (expCrossCoeff β c n) (expCrossObs h n) F G_obs) ∧
        (∀ F : (Epos → G) → ℂ, BoundedMeasurable F →
          0 ≤ (expOsForm μ P Wpos β c h F F).re ∧ (expOsForm μ P Wpos β c h F F).im = 0) ∧
        (∀ F G_obs : (Epos → G) → ℂ, BoundedMeasurable F → BoundedMeasurable G_obs →
          expOsForm μ P Wpos β c h G_obs F = starRingEnd ℂ (expOsForm μ P Wpos β c h F G_obs) ∧
          ‖expOsForm μ P Wpos β c h F G_obs‖ ^ 2 ≤
            (expOsForm μ P Wpos β c h F F).re * (expOsForm μ P Wpos β c h G_obs G_obs).re) ∧
        (∀ (m : ℕ) (f : Fin m → (Epos → G) → (E₀ → G) → ℂ),
          (∀ j, BoundedMeasurable (Function.uncurry (f j))) →
          ∀ F : (Epos → G) → ℂ, BoundedMeasurable F →
            0 ≤ (∫ U : E → G,
              starRingEnd ℂ (F (P.reflectNeg (P.projNeg U))) *
              F (P.projPos U) *
              Complex.exp ((β : ℂ) * ∑ j : Fin m,
                starRingEnd ℂ (f j (P.reflectNeg (P.projNeg U)) (P.projCross U)) *
                f j (P.projPos U) (P.projCross U))
              ∂(Measure.pi fun _ : E => μ)).re))) ∧
    -- (3) Concrete 4D `D_4` six-forward-link slice & strong-coupling polymer instantiation
    (∀ (V Epos S I Poly : Type)
      [Fintype Epos] [Fintype S] [Fintype I] [DecidableEq Poly]
      (L : OrientedLattice V (D4SliceEdge Epos S))
      (flip : Epos → Bool)
      (Wpos : (Epos → G) → ℂ)
      (c : I → ((S × Fin 6) → G) → ℝ)
      (h : I → (Epos → G) → ((S × Fin 6) → G) → ℂ),
      BoundedMeasurable Wpos →
      (∀ α, BoundedMeasurable (c α)) →
      (∀ α U₀, 0 ≤ c α U₀) →
      (∀ α, BoundedMeasurable (Function.uncurry (h α))) →
      ∀ (incompat : Poly → Poly → Prop) [DecidableRel incompat],
        (∀ γ, incompat γ γ) →
        (∀ γ₁ γ₂, incompat γ₁ γ₂ → incompat γ₂ γ₁) →
        ∀ (z : Poly → ℂ) (area : Poly → ℕ) (Λ₀ : Finset Poly) (u : ℝ),
          0 ≤ u → u ≤ 1 / 120 →
          (∀ γ ∈ Λ₀, 4 ≤ area γ) →
          (∀ γ ∈ Λ₀, ‖z γ‖ ≤ u ^ area γ) →
          (∀ γ ∈ Λ₀, ∀ k : ℕ,
            (((incompatNbr incompat Λ₀ γ).filter (fun γ' => area γ' = k)).card : ℝ) ≤
              (area γ : ℝ) * (21 : ℝ) ^ k) →
          ((∀ j : Fin 6, d4ForwardRoot j 0 = 1) ∧
            (∀ j : Fin 6, (∑ ν : Fin 4, d4ForwardRoot j ν ^ 2) = 2) ∧
            (∀ j : Fin 6, d4SpatialRoot j 0 = 0) ∧
            (∀ j : Fin 6, (∑ ν : Fin 4, d4SpatialRoot j ν ^ 2) = 2) ∧
            (∀ j : Fin 6, d4TimeReflect (d4SpatialRoot j) = d4SpatialRoot j) ∧
            (∀ j : Fin 6, d4TimeReflect (d4ForwardRoot j) 0 = -1) ∧
            Fintype.card (S × Fin 6) = 6 * Fintype.card S) ∧
          (∀ g : V → G,
            (Measure.map (gaugeAct L g) (Measure.pi fun _ : D4SliceEdge Epos S => μ) =
              Measure.pi fun _ : D4SliceEdge Epos S => μ) ∧
            ∀ Φ : (D4SliceEdge Epos S → G) → ℂ,
              ∫ U, Φ (gaugeAct L g U) ∂(Measure.pi fun _ : D4SliceEdge Epos S => μ) =
                ∫ U, Φ U ∂(Measure.pi fun _ : D4SliceEdge Epos S => μ)) ∧
          (∀ F G_obs : (Epos → G) → ℂ, BoundedMeasurable F → BoundedMeasurable G_obs →
            0 ≤ (osForm μ (d4SlicePartition Epos S flip) Wpos c h F F).re ∧
            (osForm μ (d4SlicePartition Epos S flip) Wpos c h F F).im = 0 ∧
            ‖osForm μ (d4SlicePartition Epos S flip) Wpos c h F G_obs‖ ^ 2 ≤
              (osForm μ (d4SlicePartition Epos S flip) Wpos c h F F).re *
              (osForm μ (d4SlicePartition Epos S flip) Wpos c h G_obs G_obs).re) ∧
          (∀ Λ : Finset Poly, Λ ⊆ Λ₀ →
            polymerZ incompat z Λ ≠ 0 ∧
            ∀ γ ∈ Λ,
              ‖polymerZ incompat z (Λ.erase γ) / polymerZ incompat z Λ‖ ≤
                Real.exp (area γ : ℝ) ∧
              ‖polymerZ incompat z (Λ \ incompatNbr incompat Λ γ) / polymerZ incompat z Λ‖ ≤
                Real.exp (area γ : ℝ))) := by
  refine ⟨?_, ?_, ?_⟩
  · intro V E _ L
    exact thm_haar_lattice_local_gauge_invariance μ L
  · intro E Epos Eneg E₀ I _ _ _ _ _ P Wpos c h hW hc hcPos hh
    exact ⟨thm_haar_reflection_positivity_and_os_semidefinite μ P Wpos c h hW hc hcPos hh,
      fun β hβ => thm_wilson_exponential_tsum_haar_os_positivity μ P Wpos β hβ c h hW hc hcPos hh⟩
  · intro V Epos S I Poly _ _ _ _ L flip Wpos c h hW hc hcPos hh incompat _ hRefl hSymm z area Λ₀
      u hu0 huLe hAreaMin hAct hCount
    exact thm_d4_six_forward_slice_os_and_polymer_bridge μ L flip Wpos c h hW hc hcPos hh
      incompat hRefl hSymm z area Λ₀ u hu0 huLe hAreaMin hAct hCount

/-! ## Section 2: OS Transfer-Operator Spectral Gap & Polymer Cluster Analyticity -/

/-- **Headline Theorem 2 (OS Transfer-Operator Spectral Gap & Polymer Cluster Analyticity):**
    Combines four independent statistical-mechanics and spectral-gap pillars without conflating
    the abstract OS transfer semigroup with the polymer space:
    1. OS transfer-operator even-step positivity, correlation log-convexity, iterated Cauchy-Schwarz,
       and sharp `C`-independent spectral-gap contraction `‖⟨f, T_t f⟩‖ ≤ exp(-m t) ⟨f, f⟩`
       (applicable in particular to `expOsPreHilbertForm` from Theorem 1).
    2. Full Kotecký-Preiss / Dobrushin polymer partition non-vanishing (`Z(Λ) ≠ 0`), deletion and
       pinning ratio bounds, and arbitrary subvolume telescoping bounds.
    3. Strengthened-KP (`∑ ‖z γ'‖ exp(a γ' + δ diam γ') ≤ a γ`) volume-uniform exponential decay
       of single-polymer, multi-polymer `polymerCorr`, and full pinned correlation-ratio differences
       between separated regions `A` and `B`.
    4. Zero-freeness and complex line holomorphicity of `polymerZ` across the closed polydisk
       `ClosedPolymerPolydisk R Λ₀`, two-sided partition bounds, and uniform finite-volume pressure
       bounds `|(1/|Λ|) log ‖Z(Λ)‖| ≤ M`.

    Does not prove: Infinite-volume `Λ ↑ ∞` pressure limit existence, Ursell series convergence,
    or dynamical coupling between the OS measure and the polymer activities. -/
theorem thm_iwgo_os_transfer_gap_and_polymer_analytic_decay :
    -- (1) OS transfer-operator even-step positivity, log-convexity, iterated CS & spectral gap
    (∀ (V : Type) (B : OSPreHilbertForm V) (T : OSTransferSemigroup B) (f : V),
      (∀ n : ℕ, 0 ≤ (B.inner f (T.step (2 * n) f)).re ∧ (B.inner f (T.step (2 * n) f)).im = 0) ∧
      (∀ s t : ℕ, ‖B.inner f (T.step (s + t) f)‖ ^ 2 ≤
        (B.inner f (T.step (2 * s) f)).re * (B.inner f (T.step (2 * t) f)).re) ∧
      (∀ k : ℕ, ‖B.inner f (T.step 1 f)‖ ^ (2 ^ k) ≤
        (B.inner f f).re ^ (2 ^ k - 1) * ‖B.inner f (T.step (2 ^ k) f)‖) ∧
      ((0 ≤ (B.inner f (T.step 1 f)).re ∧ (B.inner f (T.step 1 f)).im = 0) →
        ∀ k : ℕ, (B.inner f (T.step 1 f)).re ^ (2 ^ k) ≤
          (B.inner f f).re ^ (2 ^ k - 1) * (B.inner f (T.step (2 ^ k) f)).re) ∧
      (∀ m C : ℝ,
        (∀ n : ℕ, 1 ≤ n → ‖B.inner f (T.step n f)‖ ≤ C * Real.exp (-m * (n : ℝ))) →
        ‖B.inner f (T.step 1 f)‖ ≤ Real.exp (-m) * (B.inner f f).re ∧
        (B.inner f (T.step 1 f)).re ≤ Real.exp (-m) * (B.inner f f).re ∧
        (∀ t : ℕ, ‖B.inner f (T.step t f)‖ ≤ Real.exp (-m * (t : ℝ)) * (B.inner f f).re) ∧
        (∀ t : ℕ, Real.sqrt (B.inner (T.step t f) (T.step t f)).re ≤
          Real.exp (-m * (t : ℝ)) * Real.sqrt (B.inner f f).re))) ∧
    -- (2)-(4) Abstract KP cluster bounds, strengthened-KP exponential correlation decay & polydisk
    (∀ (Poly : Type) [DecidableEq Poly] (incompat : Poly → Poly → Prop) [DecidableRel incompat],
      (∀ γ, incompat γ γ) →
      (∀ γ₁ γ₂, incompat γ₁ γ₂ → incompat γ₂ γ₁) →
      -- (2) Kotecký-Preiss non-vanishing & ratio bounds
      (∀ (z : Poly → ℂ) (a : Poly → ℝ) (Λ₀ : Finset Poly),
        KoteckyPreissCond incompat z a Λ₀ →
        ∀ Λ : Finset Poly, Λ ⊆ Λ₀ →
          polymerZ incompat z Λ ≠ 0 ∧
          (∀ γ ∈ Λ,
            ‖polymerZ incompat z (Λ.erase γ) / polymerZ incompat z Λ‖ ≤
              Real.exp (‖z γ‖ * Real.exp (a γ)) ∧
            ‖polymerZ incompat z (Λ.erase γ) / polymerZ incompat z Λ‖ ≤ Real.exp (a γ) ∧
            ‖polymerZ incompat z (Λ \ incompatNbr incompat Λ γ) / polymerZ incompat z Λ‖ ≤
              Real.exp (a γ) ∧
            ‖(polymerZ incompat z Λ - polymerZ incompat z (Λ.erase γ)) / polymerZ incompat z Λ‖ ≤
              ‖z γ‖ * Real.exp (a γ) ∧
            ‖z γ‖ * Real.exp (a γ) ≤ a γ) ∧
          (∀ Δ : Finset Poly, Δ ⊆ Λ →
            ‖polymerZ incompat z Δ / polymerZ incompat z Λ‖ ≤
              Real.exp (∑ δ ∈ Λ \ Δ, ‖z δ‖ * Real.exp (a δ)))) ∧
      -- (3) Strengthened-KP exponential decay of pinned polymer correlations
      (∀ (z : Poly → ℂ) (a diam : Poly → ℝ) (δ : ℝ), 0 ≤ δ →
        ∀ (Λ₀ : Finset Poly), (∀ γ ∈ Λ₀, 0 ≤ diam γ) →
        StrengthenedKoteckyPreissCond incompat z a diam δ Λ₀ →
        ∀ (Λ A B : Finset Poly) (D : ℝ),
          Λ ⊆ Λ₀ → A ⊆ Λ → B ⊆ Λ → Disjoint A B → 0 ≤ D →
          (∀ γ ∈ A, ∀ η ∈ B, ∀ π : List Poly,
            IsPolymerChain incompat Λ γ η π → D ≤ chainDiam diam π) →
          (∀ γ ∈ A,
            ‖polymerZ incompat z ((Λ \ B).erase γ) / polymerZ incompat z (Λ \ B) -
              polymerZ incompat z (Λ.erase γ) / polymerZ incompat z Λ‖ ≤
              ‖z γ‖ * Real.exp (a γ) * Real.exp (-δ * D)) ∧
          (∀ Γ : Finset Poly, Γ.Nonempty → Γ ⊆ A → Compatible incompat Γ →
            ‖polymerCorr incompat z Λ Γ - polymerCorr incompat z (Λ \ B) Γ‖ ≤
              (∏ γ ∈ Γ, ‖z γ‖ * Real.exp (a γ)) * Real.exp (-δ * D)) ∧
          (‖polymerZ incompat z (Λ \ (A ∪ B)) / polymerZ incompat z (Λ \ B) -
              polymerZ incompat z (Λ \ A) / polymerZ incompat z Λ‖ ≤
              (∑ γ ∈ A, ‖z γ‖ * Real.exp (a γ)) *
                Real.exp (∑ γ ∈ A, ‖z γ‖ * Real.exp (a γ)) * Real.exp (-δ * D)) ∧
          (‖polymerZ incompat z (Λ \ (A ∪ B)) / polymerZ incompat z (Λ \ B) -
              polymerZ incompat z (Λ \ A) / polymerZ incompat z Λ‖ ≤
              (∑ γ ∈ A, a γ) * Real.exp (∑ γ ∈ A, a γ) * Real.exp (-δ * D))) ∧
      -- (4) Zero-free closed complex polydisk, holomorphicity & uniform finite-volume pressure
      (∀ (R a : Poly → ℝ) (Λ₀ : Finset Poly),
        RadiusKoteckyPreissCond incompat R a Λ₀ →
        ∀ w ∈ ClosedPolymerPolydisk R Λ₀, ∀ Λ : Finset Poly, Λ ⊆ Λ₀ →
          (polymerZ incompat w Λ ≠ 0 ∧ 0 < ‖polymerZ incompat w Λ‖ ∧
            ∀ v : Poly → ℂ,
              Differentiable ℂ (fun t : ℂ => polymerZ incompat (fun γ => w γ + t * v γ) Λ)) ∧
          (‖polymerZ incompat w Λ‖ ≤ ∏ γ ∈ Λ, (1 + ‖w γ‖) ∧
            ‖polymerZ incompat w Λ‖ ≤ ∏ γ ∈ Λ, (1 + R γ) ∧
            ∏ γ ∈ Λ, Real.exp (-a γ) ≤ ∏ γ ∈ Λ, Real.exp (-(‖w γ‖ * Real.exp (a γ))) ∧
            ∏ γ ∈ Λ, Real.exp (-(‖w γ‖ * Real.exp (a γ))) ≤ ‖polymerZ incompat w Λ‖) ∧
          (-(∑ γ ∈ Λ, a γ) ≤ Real.log ‖polymerZ incompat w Λ‖ ∧
            Real.log ‖polymerZ incompat w Λ‖ ≤ ∑ γ ∈ Λ, ‖w γ‖ ∧
            (∀ hΛ : Λ.Nonempty,
              |(1 / (Λ.card : ℝ)) * Real.log ‖polymerZ incompat w Λ‖| ≤
                Λ.sup' hΛ (fun γ => max (a γ) ‖w γ‖) ∧
              |(1 / (Λ.card : ℝ)) * Real.log ‖polymerZ incompat w Λ‖| ≤ Λ.sup' hΛ a) ∧
            (∀ M : ℝ, 0 ≤ M → (∀ γ ∈ Λ₀, max (a γ) (R γ) ≤ M) →
              |(1 / (Λ.card : ℝ)) * Real.log ‖polymerZ incompat w Λ‖| ≤ M)))) := by
  refine ⟨fun V B T f => thm_os_transfer_operator_spectral_gap_from_correlation_decay B T f, ?_⟩
  intro Poly _ incompat _ hRefl hSymm
  refine ⟨fun z a Λ₀ hKP =>
      thm_kotecky_preiss_abstract_polymer_cluster_expansion incompat hRefl hSymm z a Λ₀ hKP,
    fun z a diam δ hδ Λ₀ hDiam hSKP =>
      thm_polymer_pinned_correlation_exponential_decay incompat hRefl hSymm z a diam δ hδ Λ₀ hDiam
        hSKP,
    fun R a Λ₀ hRKP =>
      thm_polymer_zero_free_polydisk_and_log_partition_bound incompat hRefl hSymm R a Λ₀ hRKP⟩

/-! ## Section 3: Banach Lie-Trotter & Strang-Suzuki Operator Splitting Convergence -/

/-- **Headline Theorem 3 (Banach Lie-Trotter & Strang-Suzuki Operator Splitting Convergence):**
    Over any complete normed unital `ℝ`-algebra `𝓐` and any two (not necessarily commuting)
    elements `A, B : 𝓐`:
    1. Exact commutator-exponential and Duhamel integral identities, sharp `t² / 2` single-step
       commutator norm bound, `O(1 / n)` global Lie-Trotter bound, and operator-norm convergence
       `(exp((t / n) • A) * exp((t / n) • B)) ^ n → exp(t • (A + B))`.
    2. Exact `O(t)` and `O(t²)` error cancellation for the palindromic Strang-Suzuki splitting
       `strangSplit A B t = exp((t / 2) • A) * exp(t • B) * exp((t / 2) • A)`, BCH-sharp `1 / 24`
       and `1 / 12` double-commutator `|t|³` remainder bound, `O(1 / n²)` global error bound, and
       operator-norm convergence.

    Does not prove: Unbounded generator Trotter-Kato semigroups beyond bounded Banach algebras. -/
theorem thm_iwgo_banach_lie_trotter_and_strang_suzuki_convergence
    {𝓐 : Type*} [NormedRing 𝓐] [NormedAlgebra ℝ 𝓐] [CompleteSpace 𝓐]
    (A B : 𝓐) :
    -- (1) Exact Duhamel identities, sharp `t^2 / 2` commutator bound & `O(1/n)` Lie-Trotter
    ((∀ s : ℝ,
        A * NormedSpace.exp (s • B) - NormedSpace.exp (s • B) * A =
          ∫ u in (0 : ℝ)..s,
            NormedSpace.exp (u • B) *
              Work.BanachOperatorLieTrotterAndLiebRobinson.comm A B *
              NormedSpace.exp ((s - u) • B)) ∧
      (∀ t : ℝ,
        NormedSpace.exp (t • A) * NormedSpace.exp (t • B) - NormedSpace.exp (t • (A + B)) =
          ∫ s in (0 : ℝ)..t,
            NormedSpace.exp (s • A) * (A * NormedSpace.exp (s • B) - NormedSpace.exp (s • B) * A) *
              NormedSpace.exp ((t - s) • (A + B))) ∧
      (∀ t : ℝ,
        ‖NormedSpace.exp (t • A) * NormedSpace.exp (t • B) - NormedSpace.exp (t • (A + B))‖ ≤
          (t ^ 2 / 2) * ‖Work.BanachOperatorLieTrotterAndLiebRobinson.comm A B‖ *
            Real.exp (|t| * (‖A‖ + ‖B‖))) ∧
      (∀ (t : ℝ) (n : ℕ), 1 ≤ n →
        ‖(NormedSpace.exp ((t / (n : ℝ)) • A) * NormedSpace.exp ((t / (n : ℝ)) • B)) ^ n -
            NormedSpace.exp (t • (A + B))‖ ≤
          (t ^ 2 / (2 * (n : ℝ))) * ‖Work.BanachOperatorLieTrotterAndLiebRobinson.comm A B‖ *
            Real.exp (|t| * (‖A‖ + ‖B‖))) ∧
      (∀ t : ℝ,
        Tendsto
          (fun n : ℕ =>
            (NormedSpace.exp ((t / (n : ℝ)) • A) * NormedSpace.exp ((t / (n : ℝ)) • B)) ^ n)
          atTop (𝓝 (NormedSpace.exp (t • (A + B)))))) ∧
    -- (2) Palindromic Strang-Suzuki `O(t)` & `O(t^2)` cancellation, BCH-sharp `|t|^3` & `O(1/n^2)`
    (HasDerivAt (fun t : ℝ => strangSplit A B t - NormedSpace.exp (t • (A + B))) 0 0 ∧
      Tendsto
        (fun t : ℝ => (t ^ 2)⁻¹ • (strangSplit A B t - NormedSpace.exp (t • (A + B))))
        (𝓝[≠] (0 : ℝ)) (𝓝 0) ∧
      (∀ t : ℝ,
        ‖strangSplit A B t - NormedSpace.exp (t • (A + B))‖ ≤
          |t| ^ 3 *
            ((1 / 24 : ℝ) *
                ‖Work.BanachOperatorLieTrotterAndLiebRobinson.comm A
                  (Work.BanachOperatorLieTrotterAndLiebRobinson.comm A B)‖ +
              (1 / 12 : ℝ) *
                ‖Work.BanachOperatorLieTrotterAndLiebRobinson.comm B
                  (Work.BanachOperatorLieTrotterAndLiebRobinson.comm A B)‖) *
            Real.exp (|t| * (‖A‖ + ‖B‖))) ∧
      (∀ (t : ℝ) (n : ℕ), 1 ≤ n →
        ‖(strangSplit A B (t / (n : ℝ))) ^ n - NormedSpace.exp (t • (A + B))‖ ≤
          (|t| ^ 3 / (n : ℝ) ^ 2) *
            ((1 / 24 : ℝ) *
                ‖Work.BanachOperatorLieTrotterAndLiebRobinson.comm A
                  (Work.BanachOperatorLieTrotterAndLiebRobinson.comm A B)‖ +
              (1 / 12 : ℝ) *
                ‖Work.BanachOperatorLieTrotterAndLiebRobinson.comm B
                  (Work.BanachOperatorLieTrotterAndLiebRobinson.comm A B)‖) *
            Real.exp (|t| * (‖A‖ + ‖B‖))) ∧
      (∀ t : ℝ,
        Tendsto
          (fun n : ℕ => (strangSplit A B (t / (n : ℝ))) ^ n)
          atTop (𝓝 (NormedSpace.exp (t • (A + B)))))) :=
  ⟨thm_banach_duhamel_and_lie_trotter_commutator_bound A B,
    thm_banach_strang_suzuki_second_order_cancellation A B⟩

/-! ## Section 4: `{3,4,3,4}` Lieb-Robinson Light Cone, Floquet-Magnus & Honeycomb Substrate -/

/-- **Headline Theorem 4 (`{3,4,3,4}` Lieb-Robinson Light Cone, Floquet-Magnus & Honeycomb Pairing):**
    Over any complete normed unital `ℝ`-algebra `𝓐`, pairs:
    1. General finite-graph Heisenberg Lieb-Robinson exponential light-cone bounds (boundary-area,
       vertex-cardinality, and outside-light-cone `exp(-(μ / 2) d)` suppression).
    2. Specialization to abstract finite interaction graphs obeying the overlap-degree hypothesis
       `Δ ≤ 47` (matching the 2-body edge-overlap count of the 24-regular `{3,4,3,4}` honeycomb,
       velocity `94 J e^μ / μ`; the graph is abstract rather than constructed from
       `Vibe.CoxeterTransport`).
    3. Operator-valued Banach Floquet-Magnus prethermalization in the convergent total-norm
       high-frequency regime (`ω ≥ 12π J`) for periodic two-step drives (`Ω₁`, `Ω₂`, `Ω₃`,
       `exp(banachLog(U(T))) = U(T)`, `O((3 J T)^{m+1})` matching, and `N`-cycle quasi-conservation).
    4. Alongside Vibe's `{3,4,3,4}` Coxeter transport (`O^+(4,1; ℤ[√2])` word closure and
       antipodal inverse `evalTransportWord`, infinite-honeycomb stream reversal `S R S = R`) and
       unconditional cusp-shell growth (`cuspShell (D + 1) ≥ 18 * cuspShell D`, `cuspShell D ≥ 18^D`).

    Does not prove: Infinite-volume thermodynamic limits beyond finite interaction graphs, explicit
    construction of the `Δ = 47` overlap graph from `Vibe.CoxeterTransport`, or extensive-norm
    many-body prethermalization in the divergent Magnus regime (`j_loc ≪ ω ≪ N j_loc`). -/
theorem thm_iwgo_coxeter3434_lieb_robinson_and_floquet_magnus
    {𝓐 : Type*} [NormedRing 𝓐] [NormedAlgebra ℝ 𝓐] [CompleteSpace 𝓐] :
    -- (1) General finite-graph Lieb-Robinson exponential light cone
    (∀ (V E : Type) [Fintype E] [DecidableEq V]
      (supp : E → Finset V) (h : E → 𝓐)
      (J : ℝ), 0 ≤ J → (∀ e : E, ‖h e‖ ≤ J) →
      (∀ e₁ e₂ : E, Disjoint (supp e₁) (supp e₂) →
        Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h e₁) (h e₂) = 0) →
      (∀ (S : Finset E) (s : ℝ) (Z : 𝓐), ‖heisenbergEvol (∑ e ∈ S, h e) s Z‖ ≤ ‖Z‖) →
      ∀ (Δ : ℕ), 1 ≤ Δ → (∀ e : E, (overlapNeighbors supp e).card ≤ Δ) →
      ∀ (X Y : Finset V) (d : ℕ), 1 ≤ d → SeparatedBy supp X Y d →
      ∀ (A B : 𝓐),
        (∀ e : E, Disjoint (supp e) X →
          Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h e) A = 0) →
        (∀ e : E, Disjoint (supp e) Y →
          Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h e) B = 0) →
        (Disjoint X Y → Work.BanachOperatorLieTrotterAndLiebRobinson.comm A B = 0) →
        ∀ (μ : ℝ), 0 < μ → ∀ t : ℝ,
          ‖Work.BanachOperatorLieTrotterAndLiebRobinson.comm
              (heisenbergEvol (∑ e : E, h e) t A) B‖ ≤
            2 * ‖A‖ * ‖B‖ * ((boundaryEdges supp X).card / (Δ : ℝ)) *
              (Real.exp (2 * J * (Δ : ℝ) * Real.exp μ * |t|) - 1) * Real.exp (-μ * (d : ℝ)) ∧
          ‖Work.BanachOperatorLieTrotterAndLiebRobinson.comm
              (heisenbergEvol (∑ e : E, h e) t A) B‖ ≤
            2 * ‖A‖ * ‖B‖ * (X.card : ℝ) *
              (Real.exp (2 * J * (Δ : ℝ) * Real.exp μ * |t|) - 1) * Real.exp (-μ * (d : ℝ)) ∧
          (2 * J * (Δ : ℝ) * Real.exp μ * |t| ≤ (μ / 2) * (d : ℝ) →
            ‖Work.BanachOperatorLieTrotterAndLiebRobinson.comm
                (heisenbergEvol (∑ e : E, h e) t A) B‖ ≤
              2 * ‖A‖ * ‖B‖ * (X.card : ℝ) * Real.exp (-(μ / 2) * (d : ℝ)))) ∧
    -- (2) `{3,4,3,4}` 24-regular edge-overlap `Δ = 47`, velocity `94 J e^μ / μ` specialization
    (∀ (V E : Type) [Fintype E] [DecidableEq V]
      (supp : E → Finset V) (h : E → 𝓐)
      (J : ℝ), 0 ≤ J → (∀ e : E, ‖h e‖ ≤ J) →
      (∀ e₁ e₂ : E, Disjoint (supp e₁) (supp e₂) →
        Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h e₁) (h e₂) = 0) →
      (∀ (S : Finset E) (s : ℝ) (Z : 𝓐), ‖heisenbergEvol (∑ e ∈ S, h e) s Z‖ ≤ ‖Z‖) →
      (∀ e : E, (overlapNeighbors supp e).card ≤ 47) →
      ∀ (X Y : Finset V) (d : ℕ), 1 ≤ d → SeparatedBy supp X Y d →
      ∀ (A B : 𝓐),
        (∀ e : E, Disjoint (supp e) X →
          Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h e) A = 0) →
        (∀ e : E, Disjoint (supp e) Y →
          Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h e) B = 0) →
        (Disjoint X Y → Work.BanachOperatorLieTrotterAndLiebRobinson.comm A B = 0) →
        ∀ (μ : ℝ), 0 < μ → ∀ t : ℝ,
          ‖Work.BanachOperatorLieTrotterAndLiebRobinson.comm
              (heisenbergEvol (∑ e : E, h e) t A) B‖ ≤
            2 * ‖A‖ * ‖B‖ * (X.card : ℝ) *
              (Real.exp (94 * J * Real.exp μ * |t|) - 1) * Real.exp (-μ * (d : ℝ))) ∧
    -- (3) Convergent total-norm Banach Floquet-Magnus prethermalization (`ω ≥ 12π J`)
    (∀ (H₁ H₂ : 𝓐) (J ω : ℝ), 0 < J → ‖H₁‖ ≤ J → ‖H₂‖ ≤ J → 12 * Real.pi * J ≤ ω →
      (∀ Z : 𝓐,
        ‖twoStepDrive H₁ H₂ (2 * Real.pi / ω) * Z‖ ≤ ‖Z‖ ∧
        ‖Z * twoStepDrive H₁ H₂ (2 * Real.pi / ω)‖ ≤ ‖Z‖) →
      let T : ℝ := 2 * Real.pi / ω
      magnusTaylorCoeff H₁ H₂ 1 = (1 / 2 : ℝ) • (H₁ + H₂) ∧
      magnusTaylorCoeff H₁ H₂ 2 =
        (1 / 8 : ℝ) • Work.BanachOperatorLieTrotterAndLiebRobinson.comm H₁ H₂ ∧
      magnusTaylorCoeff H₁ H₂ 3 =
        (1 / 96 : ℝ) •
          (Work.BanachOperatorLieTrotterAndLiebRobinson.comm H₁
              (Work.BanachOperatorLieTrotterAndLiebRobinson.comm H₁ H₂) +
            Work.BanachOperatorLieTrotterAndLiebRobinson.comm H₂
              (Work.BanachOperatorLieTrotterAndLiebRobinson.comm H₂ H₁)) ∧
      NormedSpace.exp (banachLog (twoStepDrive H₁ H₂ T)) = twoStepDrive H₁ H₂ T ∧
      (∀ m : ℕ,
        ‖banachLog (twoStepDrive H₁ H₂ T) - T • truncatedMagnusGenerator H₁ H₂ m T‖ ≤
          2 * (3 * J * T) ^ (m + 1)) ∧
      (∀ m : ℕ,
        ‖twoStepDrive H₁ H₂ T - NormedSpace.exp (T • truncatedMagnusGenerator H₁ H₂ m T)‖ ≤
          2 * Real.exp 1 * (3 * J * T) ^ (m + 1)) ∧
      (∀ (m N : ℕ),
        ‖Work.BanachOperatorLieTrotterAndLiebRobinson.comm (twoStepDrive H₁ H₂ T ^ N)
            (truncatedMagnusGenerator H₁ H₂ m T)‖ ≤
          (N : ℝ) * (24 * Real.exp 1 * J) * (3 * J * T) ^ (m + 1)) ∧
      (∀ (m N : ℕ),
        ‖Work.BanachOperatorLieTrotterAndLiebRobinson.comm (twoStepDrive H₁ H₂ T ^ N)
            (truncatedMagnusGenerator H₁ H₂ m T)‖ ≤
          (N : ℝ) * (24 * Real.exp 1 * J) * (1 / 2 : ℝ) ^ (m + 1)) ∧
      (∀ (m N : ℕ) (ε : ℝ), 0 < ε →
        (N : ℝ) ≤ (ε / (24 * Real.exp 1 * J)) * (2 : ℝ) ^ (m + 1) →
        ‖Work.BanachOperatorLieTrotterAndLiebRobinson.comm (twoStepDrive H₁ H₂ T ^ N)
            (truncatedMagnusGenerator H₁ H₂ m T)‖ ≤ ε)) ∧
    -- (4) Vibe `{3,4,3,4}` Coxeter transport closure, antipodal reversal `S R S = R` & `18^D` growth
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
  refine ⟨?_, ?_, ?_, ?_, ?_, thm_cusp_growth_ge_18.1, thm_cusp_growth_ge_18.2,
    thm_unconditional_cusp_shell_exp⟩
  · intro V E _ _ supp h J hJ hnorm hloc hiso Δ hΔ hdeg X Y d hd hsep A B hA hB hAB μ hμ t
    exact thm_graph_lieb_robinson_exponential_light_cone supp h J hJ hnorm hloc hiso Δ hΔ hdeg
      X Y d hd hsep A B hA hB hAB μ hμ t
  · intro V E _ _ supp h J hJ hnorm hloc hiso hdeg47 X Y d hd hsep A B hA hB hAB μ hμ t
    exact thm_coxeter3434_lieb_robinson_light_cone supp h J hJ hnorm hloc hiso hdeg47
      X Y d hd hsep A B hA hB hAB μ hμ t
  · intro H₁ H₂ J ω hJ hH₁ hH₂ hω hU
    exact thm_banach_floquet_magnus_operator_prethermalization H₁ H₂ J ω hJ hH₁ hH₂ hω hU
  · intro w
    exact thm_coxeter_word_lorentz_and_inverse w
  · intro ψ
    exact thm_honeycomb_stream_antipodal_reversal ψ

/-! ## Section 5: Stone Converse, Modular KMS Uniqueness, Petz Recovery & `C*`-Tsirelson Bound -/

/-- **Headline Theorem 5 (Stone Converse, Modular KMS, Petz Recovery & `C*`-Tsirelson Bound):**
    Unifies four operator-algebraic foundations:
    1. Continuity-only finite-dimensional Stone theorem converse: every merely continuous
       one-parameter unitary group `U : ℝ → Matrix n n ℂ` has a unique Hermitian generator `H`
       with `U t = exp((-i t) • H)`.
    2. Complex-time modular automorphism flow `σ_z^ρ(A) = ρ^{i z} A ρ^{-i z}` for faithful trace-1
       `ρ`: complex group law, algebra and real-time `⋆`-automorphism laws, entire analyticity
       (hence KMS strip analyticity) of `z ↦ Tr(ρ A σ_z(B))`, exact KMS boundary identity at
       `z = t - i`, and exact KMS state uniqueness.
    3. Explicit Kraus CPTP Petz transpose recovery channel `ℛ_{σ, Φ}`: Kraus TP, trace preservation,
       complete positivity under arbitrary finite ancilla amplification `id_r ⊗ ℛ`, exact reference
       recovery `ℛ(Φ(σ)) = σ`, strict positivity and duality of `petzInner`, exact algebraic
       congruence fixed-point characterization
       `ℛ(Φ(ρ)) = ρ ↔ Φ†(Φ(σ)^{-1/2} Φ(ρ) Φ(σ)^{-1/2}) = σ^{-1/2} ρ σ^{-1/2}`, and Radon-Nikodym
       intertwining sufficiency.
    4. Unconditional `C*`-algebra Tsirelson bound: self-adjointness of `S`, Landau's identity
       `S² = 4 - [A₀, A₁][B₀, B₁]`, exact sum-of-squares certificate for `8 - S²`, `‖S‖ ≤ 2√2`,
       and classical commutative collapse `‖S‖ ≤ 2`.

    Does not prove: Infinite-dimensional unbounded Stone generators, Type III Tomita-Takesaki
    modular algebras or infinite-volume KMS phase transitions, Petz's relative-entropy equality
    sufficiency (`D(ρ ‖ σ) = D(Φ(ρ) ‖ Φ(σ)) ↔ ℛ(Φ(ρ)) = ρ`), or approximate rotated Petz bounds. -/
theorem thm_iwgo_stone_converse_kms_petz_and_cstar_tsirelson :
    -- (1) Continuity-only finite-dimensional Stone theorem converse
    (∀ (n : Type) [Fintype n] [DecidableEq n] (U : ℝ → Matrix n n ℂ),
      Continuous U → U 0 = 1 → (∀ s t : ℝ, U (s + t) = U s * U t) →
      (∀ t : ℝ, (U t)ᴴ * U t = 1) →
      ∃! H : Matrix n n ℂ,
        H.IsHermitian ∧ ∀ t : ℝ, U t = NormedSpace.exp ((-(Complex.I * (t : ℂ))) • H)) ∧
    -- (2) Complex-time modular flow, KMS strip analyticity & exact KMS state uniqueness
    (∀ (n : Type) [Fintype n] [DecidableEq n] (ρ : Matrix n n ℂ) (hρ : ρ.PosDef),
      ρ.trace = 1 →
      (∀ A : Matrix n n ℂ, modularFlow ρ hρ 0 A = A) ∧
      (∀ z w : ℂ, ∀ A : Matrix n n ℂ,
        modularFlow ρ hρ (z + w) A = modularFlow ρ hρ z (modularFlow ρ hρ w A)) ∧
      (∀ z : ℂ, ∀ A B : Matrix n n ℂ,
        modularFlow ρ hρ z (A * B) = modularFlow ρ hρ z A * modularFlow ρ hρ z B) ∧
      (∀ t : ℝ, ∀ A : Matrix n n ℂ,
        (modularFlow ρ hρ (t : ℂ) A)ᴴ = modularFlow ρ hρ (t : ℂ) Aᴴ) ∧
      (∀ A B : Matrix n n ℂ,
        AnalyticOnNhd ℂ (fun z : ℂ => (ρ * A * modularFlow ρ hρ z B).trace) Set.univ) ∧
      (∀ t : ℝ, ∀ A B : Matrix n n ℂ,
        (ρ * A * modularFlow ρ hρ ((t : ℂ) - Complex.I) B).trace =
          (ρ * modularFlow ρ hρ (t : ℂ) B * A).trace) ∧
      (∀ ω : Matrix n n ℂ, ω.trace = 1 →
        (∀ A B : Matrix n n ℂ,
          (ω * A * modularFlow ρ hρ (-Complex.I) B).trace = (ω * B * A).trace) →
        ω = ρ)) ∧
    -- (3) Explicit Kraus CPTP Petz transpose recovery & algebraic congruence fixed-point law
    (∀ (m n : Type) [Fintype m] [DecidableEq m] [Fintype n] [DecidableEq n]
      (k : ℕ) (K : Fin k → Matrix m n ℂ),
      (∑ a : Fin k, (K a)ᴴ * K a = 1) →
      ∀ (σ : Matrix n n ℂ) (hσ : σ.PosDef) (hΦσ : (krausChannel K σ).PosDef),
        (∑ a : Fin k, (petzKraus K σ hσ hΦσ a)ᴴ * petzKraus K σ hσ hΦσ a = 1) ∧
        (∀ Y : Matrix m m ℂ, (petzChannel K σ hσ hΦσ Y).trace = Y.trace) ∧
        (∀ (r : Type) [Fintype r] [DecidableEq r] (Z : Matrix (r × m) (r × m) ℂ),
          Z.PosSemidef → (amplifyMap r (petzChannel K σ hσ hΦσ) Z).PosSemidef) ∧
        (petzChannel K σ hσ hΦσ (krausChannel K σ) = σ) ∧
        (∀ A : Matrix n n ℂ, A ≠ 0 → 0 < (petzInner σ hσ A A).re) ∧
        (∀ (X : Matrix n n ℂ) (Y : Matrix m m ℂ),
          petzInner (krausChannel K σ) hΦσ Y (krausChannel K X) =
            petzInner σ hσ (petzChannel K σ hσ hΦσ Y) X) ∧
        (∀ ρ : Matrix n n ℂ,
          petzChannel K σ hσ hΦσ (krausChannel K ρ) = ρ ↔
            krausAdjoint K
              (matPow (krausChannel K σ) hΦσ (-1 / 2) * krausChannel K ρ *
                matPow (krausChannel K σ) hΦσ (-1 / 2)) =
              matPow σ hσ (-1 / 2) * ρ * matPow σ hσ (-1 / 2)) ∧
        (∀ X : Matrix n n ℂ,
          krausAdjoint K
            (matPow (krausChannel K σ) hΦσ (-1 / 2) *
              krausChannel K (matPow σ hσ (1 / 2) * X * matPow σ hσ (1 / 2)) *
              matPow (krausChannel K σ) hΦσ (-1 / 2)) = X →
          petzChannel K σ hσ hΦσ
            (krausChannel K (matPow σ hσ (1 / 2) * X * matPow σ hσ (1 / 2))) =
            matPow σ hσ (1 / 2) * X * matPow σ hσ (1 / 2)) ∧
        (∀ ρ : Matrix n n ℂ,
          (∀ a : Fin k,
            K a * (matPow σ hσ (-1 / 2) * ρ * matPow σ hσ (-1 / 2)) =
              (matPow (krausChannel K σ) hΦσ (-1 / 2) * krausChannel K ρ *
                matPow (krausChannel K σ) hΦσ (-1 / 2)) * K a) →
          petzChannel K σ hσ hΦσ (krausChannel K ρ) = ρ)) ∧
    -- (4) Unconditional `C*`-algebra Landau identity, SOS certificate & Tsirelson bound
    (∀ (𝓐 : Type) [NormedRing 𝓐] [StarRing 𝓐] [CStarRing 𝓐] (A₀ A₁ B₀ B₁ : 𝓐),
      star A₀ = A₀ → star A₁ = A₁ → star B₀ = B₀ → star B₁ = B₁ →
      A₀ * A₀ = 1 → A₁ * A₁ = 1 → B₀ * B₀ = 1 → B₁ * B₁ = 1 →
      A₀ * B₀ = B₀ * A₀ → A₀ * B₁ = B₁ * A₀ → A₁ * B₀ = B₀ * A₁ → A₁ * B₁ = B₁ * A₁ →
      let S := chshOp A₀ A₁ B₀ B₁
      star S = S ∧
      S * S =
        4 - Work.FiniteDimStoneConverseAndNonAmenableKMSModular.comm A₀ A₁ *
          Work.FiniteDimStoneConverseAndNonAmenableKMSModular.comm B₀ B₁ ∧
      (8 : 𝓐) - S * S =
        star (A₀ * A₁ - B₀ * B₁) * (A₀ * A₁ - B₀ * B₁) +
          star (A₀ * A₁ + B₁ * B₀) * (A₀ * A₁ + B₁ * B₀) ∧
      ‖S‖ ≤ 2 * Real.sqrt 2 ∧
      ((Work.FiniteDimStoneConverseAndNonAmenableKMSModular.comm A₀ A₁ = 0 ∨
          Work.FiniteDimStoneConverseAndNonAmenableKMSModular.comm B₀ B₁ = 0) → ‖S‖ ≤ 2)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro n _ _ U hCont hZero hAdd hUnitary
    exact thm_finite_dim_stone_theorem_converse U hCont hZero hAdd hUnitary
  · intro n _ _ ρ hρ hTrace
    exact thm_modular_flow_kms_uniqueness_and_strip_analyticity ρ hρ hTrace
  · intro m n _ _ _ _ k K hTP σ hσ hΦσ
    exact thm_kraus_cptp_petz_recovery_channel_and_sufficiency K hTP σ hσ hΦσ
  · intro 𝓐 _ _ _ A₀ A₁ B₀ B₁ hA₀s hA₁s hB₀s hB₁s hA₀q hA₁q hB₀q hB₁q h00 h01 h10 h11
    exact thm_cstar_algebra_tsirelson_bound A₀ A₁ B₀ B₁ hA₀s hA₁s hB₀s hB₁s
      hA₀q hA₁q hB₀q hB₁q h00 h01 h10 h11

/-! ## Section 6: Master Scope Boundary Certificate -/

/-- Certified Tier-A invariant bundle and explicit Tier-C open-boundary markers for the
    finite-volume uniform Wilson gauge, polymer analyticity, and operator dynamics bridge. -/
structure ScopeBoundary where
  /-- Tier-A: Compact-group product Haar local gauge invariance & exponential Wilson OS positivity. -/
  haarGaugeAndExpWilsonOSProved : Prop
  /-- Tier-A: Exact 4D `D_4` six-forward-link / six-spatial-link reflection slice geometry. -/
  d4ForwardSliceGeometryProved : Prop
  /-- Tier-A: OS transfer-semigroup `C`-independent spectral-gap contraction & polymer polydisk. -/
  osTransferGapAndPolymerPolydiskProved : Prop
  /-- Tier-A: Banach Lie-Trotter/Strang-Suzuki splitting & `Δ ≤ 47` Lieb-Robinson/Magnus bounds. -/
  banachDynamicsAndLightConeProved : Prop
  /-- Tier-A: Stone converse, KMS uniqueness, CPTP Petz algebraic recovery & `C*`-Tsirelson bound. -/
  stoneKmsPetzTsirelsonProved : Prop
  /-- Tier-C (open): Infinite-volume `Λ ↑ ∞` pressure/Gibbs-measure limits & Ursell convergence. -/
  infiniteVolumeLimitsOpen : Bool
  /-- Tier-C (open): Continuum 4D Yang-Mills limit `a → 0` (`β → ∞`) existence and mass gap. -/
  continuumYangMillsLimitOpen : Bool
  /-- Tier-C (open): Unbounded infinite-dimensional Stone generators & Type III modular algebras. -/
  unboundedStoneAndTypeIIIOpen : Bool
  /-- Tier-C (open): Petz relative-entropy equality sufficiency (`D(ρ ‖ σ) = D(Φ(ρ) ‖ Φ(σ))`). -/
  petzRelativeEntropySufficiencyOpen : Bool
  /-- Tier-C (open): Divergent extensive-norm many-body Magnus regime (`j_loc ≪ ω ≪ N j_loc`). -/
  extensiveManyBodyMagnusDivergenceOpen : Bool

/-- Concrete scope boundary record pairing the five Tier-A proof obligations with explicit Tier-C
    open-boundary flags. -/
def certifiedScopeBoundary : ScopeBoundary where
  haarGaugeAndExpWilsonOSProved :=
    ∀ (G : Type) [Group G] [TopologicalSpace G] [IsTopologicalGroup G] [CompactSpace G]
      [MeasurableSpace G] [BorelSpace G]
      (μ : Measure G) [IsHaarMeasure μ] [IsProbabilityMeasure μ],
      (∀ (V E : Type) [Fintype E] (L : OrientedLattice V E) (g : V → G),
        Measure.map (gaugeAct L g) (Measure.pi fun _ : E => μ) = Measure.pi fun _ : E => μ) ∧
      (∀ (E Epos Eneg E₀ I : Type)
        [Fintype E] [Fintype Epos] [Fintype Eneg] [Fintype E₀] [Fintype I]
        (P : HalfSpacePartition E Epos Eneg E₀)
        (Wpos : (Epos → G) → ℂ) (β : ℝ), 0 ≤ β →
        ∀ (c : I → (E₀ → G) → ℝ) (h : I → (Epos → G) → (E₀ → G) → ℂ),
          BoundedMeasurable Wpos →
          (∀ α, BoundedMeasurable (c α)) →
          (∀ α U₀, 0 ≤ c α U₀) →
          (∀ α, BoundedMeasurable (Function.uncurry (h α))) →
          ∀ F : (Epos → G) → ℂ, BoundedMeasurable F →
            0 ≤ (expOsForm μ P Wpos β c h F F).re ∧ (expOsForm μ P Wpos β c h F F).im = 0)
  d4ForwardSliceGeometryProved :=
    (∀ j : Fin 6, d4ForwardRoot j 0 = 1) ∧
    (∀ j : Fin 6, (∑ ν : Fin 4, d4ForwardRoot j ν ^ 2) = 2) ∧
    (∀ j : Fin 6, d4SpatialRoot j 0 = 0) ∧
    (∀ j : Fin 6, (∑ ν : Fin 4, d4SpatialRoot j ν ^ 2) = 2) ∧
    (∀ j : Fin 6, d4TimeReflect (d4SpatialRoot j) = d4SpatialRoot j) ∧
    (∀ j : Fin 6, d4TimeReflect (d4ForwardRoot j) 0 = -1)
  osTransferGapAndPolymerPolydiskProved :=
    (∀ (V : Type) (B : OSPreHilbertForm V) (T : OSTransferSemigroup B) (f : V) (m C : ℝ),
      (∀ n : ℕ, 1 ≤ n → ‖B.inner f (T.step n f)‖ ≤ C * Real.exp (-m * (n : ℝ))) →
      ∀ t : ℕ, ‖B.inner f (T.step t f)‖ ≤ Real.exp (-m * (t : ℝ)) * (B.inner f f).re) ∧
    (∀ (Poly : Type) [DecidableEq Poly] (incompat : Poly → Poly → Prop) [DecidableRel incompat],
      (∀ γ, incompat γ γ) → (∀ γ₁ γ₂, incompat γ₁ γ₂ → incompat γ₂ γ₁) →
      ∀ (R a : Poly → ℝ) (Λ₀ : Finset Poly), RadiusKoteckyPreissCond incompat R a Λ₀ →
      ∀ w ∈ ClosedPolymerPolydisk R Λ₀, ∀ Λ : Finset Poly, Λ ⊆ Λ₀ →
        polymerZ incompat w Λ ≠ 0 ∧
        ∀ M : ℝ, 0 ≤ M → (∀ γ ∈ Λ₀, max (a γ) (R γ) ≤ M) →
          |(1 / (Λ.card : ℝ)) * Real.log ‖polymerZ incompat w Λ‖| ≤ M)
  banachDynamicsAndLightConeProved :=
    ∀ (𝓐 : Type) [NormedRing 𝓐] [NormedAlgebra ℝ 𝓐] [CompleteSpace 𝓐],
      (∀ (A B : 𝓐) (t : ℝ),
        Tendsto
          (fun n : ℕ =>
            (NormedSpace.exp ((t / (n : ℝ)) • A) * NormedSpace.exp ((t / (n : ℝ)) • B)) ^ n)
          atTop (𝓝 (NormedSpace.exp (t • (A + B)))) ∧
        Tendsto
          (fun n : ℕ => (strangSplit A B (t / (n : ℝ))) ^ n)
          atTop (𝓝 (NormedSpace.exp (t • (A + B))))) ∧
      (∀ (V E : Type) [Fintype E] [DecidableEq V]
        (supp : E → Finset V) (h : E → 𝓐)
        (J : ℝ), 0 ≤ J → (∀ e : E, ‖h e‖ ≤ J) →
        (∀ e₁ e₂ : E, Disjoint (supp e₁) (supp e₂) →
          Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h e₁) (h e₂) = 0) →
        (∀ (S : Finset E) (s : ℝ) (Z : 𝓐), ‖heisenbergEvol (∑ e ∈ S, h e) s Z‖ ≤ ‖Z‖) →
        (∀ e : E, (overlapNeighbors supp e).card ≤ 47) →
        ∀ (X Y : Finset V) (d : ℕ), 1 ≤ d → SeparatedBy supp X Y d →
        ∀ (A B : 𝓐),
          (∀ e : E, Disjoint (supp e) X →
            Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h e) A = 0) →
          (∀ e : E, Disjoint (supp e) Y →
            Work.BanachOperatorLieTrotterAndLiebRobinson.comm (h e) B = 0) →
          (Disjoint X Y → Work.BanachOperatorLieTrotterAndLiebRobinson.comm A B = 0) →
          ∀ (μ : ℝ), 0 < μ → ∀ t : ℝ,
            ‖Work.BanachOperatorLieTrotterAndLiebRobinson.comm
                (heisenbergEvol (∑ e : E, h e) t A) B‖ ≤
              2 * ‖A‖ * ‖B‖ * (X.card : ℝ) *
                (Real.exp (94 * J * Real.exp μ * |t|) - 1) * Real.exp (-μ * (d : ℝ))) ∧
      (∀ (H₁ H₂ : 𝓐) (J ω : ℝ), 0 < J → ‖H₁‖ ≤ J → ‖H₂‖ ≤ J → 12 * Real.pi * J ≤ ω →
        (∀ Z : 𝓐,
          ‖twoStepDrive H₁ H₂ (2 * Real.pi / ω) * Z‖ ≤ ‖Z‖ ∧
          ‖Z * twoStepDrive H₁ H₂ (2 * Real.pi / ω)‖ ≤ ‖Z‖) →
        let T : ℝ := 2 * Real.pi / ω
        NormedSpace.exp (banachLog (twoStepDrive H₁ H₂ T)) = twoStepDrive H₁ H₂ T ∧
        (∀ m : ℕ,
          ‖twoStepDrive H₁ H₂ T - NormedSpace.exp (T • truncatedMagnusGenerator H₁ H₂ m T)‖ ≤
            2 * Real.exp 1 * (3 * J * T) ^ (m + 1)))
  stoneKmsPetzTsirelsonProved :=
    (∀ (n : Type) [Fintype n] [DecidableEq n] (U : ℝ → Matrix n n ℂ),
      Continuous U → U 0 = 1 → (∀ s t : ℝ, U (s + t) = U s * U t) →
      (∀ t : ℝ, (U t)ᴴ * U t = 1) →
      ∃! H : Matrix n n ℂ,
        H.IsHermitian ∧ ∀ t : ℝ, U t = NormedSpace.exp ((-(Complex.I * (t : ℂ))) • H)) ∧
    (∀ (n : Type) [Fintype n] [DecidableEq n] (ρ : Matrix n n ℂ) (hρ : ρ.PosDef),
      ρ.trace = 1 →
      ∀ ω : Matrix n n ℂ, ω.trace = 1 →
        (∀ A B : Matrix n n ℂ,
          (ω * A * modularFlow ρ hρ (-Complex.I) B).trace = (ω * B * A).trace) →
        ω = ρ) ∧
    (∀ (m n : Type) [Fintype m] [DecidableEq m] [Fintype n] [DecidableEq n]
      (k : ℕ) (K : Fin k → Matrix m n ℂ),
      (∑ a : Fin k, (K a)ᴴ * K a = 1) →
      ∀ (σ : Matrix n n ℂ) (hσ : σ.PosDef) (hΦσ : (krausChannel K σ).PosDef),
        petzChannel K σ hσ hΦσ (krausChannel K σ) = σ ∧
        (∀ ρ : Matrix n n ℂ,
          petzChannel K σ hσ hΦσ (krausChannel K ρ) = ρ ↔
            krausAdjoint K
              (matPow (krausChannel K σ) hΦσ (-1 / 2) * krausChannel K ρ *
                matPow (krausChannel K σ) hΦσ (-1 / 2)) =
              matPow σ hσ (-1 / 2) * ρ * matPow σ hσ (-1 / 2))) ∧
    (∀ (𝓐 : Type) [NormedRing 𝓐] [StarRing 𝓐] [CStarRing 𝓐] (A₀ A₁ B₀ B₁ : 𝓐),
      star A₀ = A₀ → star A₁ = A₁ → star B₀ = B₀ → star B₁ = B₁ →
      A₀ * A₀ = 1 → A₁ * A₁ = 1 → B₀ * B₀ = 1 → B₁ * B₁ = 1 →
      A₀ * B₀ = B₀ * A₀ → A₀ * B₁ = B₁ * A₀ → A₁ * B₀ = B₀ * A₁ → A₁ * B₁ = B₁ * A₁ →
      ‖chshOp A₀ A₁ B₀ B₁‖ ≤ 2 * Real.sqrt 2 ∧
      ((Work.FiniteDimStoneConverseAndNonAmenableKMSModular.comm A₀ A₁ = 0 ∨
          Work.FiniteDimStoneConverseAndNonAmenableKMSModular.comm B₀ B₁ = 0) →
        ‖chshOp A₀ A₁ B₀ B₁‖ ≤ 2))
  infiniteVolumeLimitsOpen := true
  continuumYangMillsLimitOpen := true
  unboundedStoneAndTypeIIIOpen := true
  petzRelativeEntropySufficiencyOpen := true
  extensiveManyBodyMagnusDivergenceOpen := true

private theorem iwgo_d4_root_slice_geometry :
    certifiedScopeBoundary.d4ForwardSliceGeometryProved := by
  refine ⟨by decide, by decide, by decide, by decide, ?_, by decide⟩
  intro j
  funext ν
  exact (by decide : ∀ (x : Fin 6) (k : Fin 4),
    d4TimeReflect (d4SpatialRoot x) k = d4SpatialRoot x k) j ν

/-- **Headline Theorem 6 (Unified Master Summary & Candid Tier-C Scope Boundary):**
    Certifies the five Tier-A gauge, OS-positivity, polymer-analyticity, Banach-dynamics
    (including Lie-Trotter/Strang-Suzuki, `Δ ≤ 47` Lieb-Robinson light cone, and Floquet-Magnus
    log recovery and error bounds), and operator-algebraic invariants (including Stone converse,
    KMS uniqueness, CPTP Petz algebraic recovery, and `C*`-Tsirelson bound), paired alongside
    Vibe's exact `{3,4,3,4}` Coxeter transport, antipodal stream reversal `S R S = R`, and
    unconditional `18^D` cusp-shell growth, while explicitly flagging the five Tier-C open
    boundaries.

    Does not prove:
    - Infinite-volume `Λ ↑ ∞` pressure or Gibbs-measure limit existence and Ursell series
      convergence.
    - Continuum 4D Yang-Mills existence or mass gap in the `a → 0` (`β → ∞`) limit.
    - Infinite-dimensional unbounded Stone generators or Type III Tomita-Takesaki modular algebras.
    - Petz relative-entropy equality sufficiency (`D(ρ ‖ σ) = D(Φ(ρ) ‖ Φ(σ)) ↔ ℛ(Φ(ρ)) = ρ`).
    - Extensive-norm many-body Magnus divergence (`j_loc ≪ ω ≪ N j_loc`). -/
theorem thm_iwgo_master_scope_boundary :
    -- Tier-A: Certified gauge, OS, polymer, Banach dynamics & operator-algebraic invariants
    (certifiedScopeBoundary.haarGaugeAndExpWilsonOSProved ∧
      certifiedScopeBoundary.d4ForwardSliceGeometryProved ∧
      certifiedScopeBoundary.osTransferGapAndPolymerPolydiskProved ∧
      certifiedScopeBoundary.banachDynamicsAndLightConeProved ∧
      certifiedScopeBoundary.stoneKmsPetzTsirelsonProved) ∧
    -- Tier-A: Vibe `{3,4,3,4}` Coxeter transport, antipodal reversal & `18^D` cusp growth
    ((∀ w : List (Fin 24),
        mat5Mul (mat5Transpose (evalTransportWord w))
          (mat5Mul twiceGram (evalTransportWord w)) = twiceGram ∧
        mat5Mul (evalTransportWord w) (evalTransportWord (revAntipodal w)) = mat5Id) ∧
      (∀ (ψ : Mat5 → Fin 24 → ℂ),
        honeycombStream (slotReverse (honeycombStream ψ)) = slotReverse ψ) ∧
      (∀ D : ℕ, cuspShell (D + 1) ≥ 18 * cuspShell D) ∧
      (∀ D : ℕ, cuspShell D ≥ 18 ^ D)) ∧
    -- Tier-C: Candid open-boundary markers
    (certifiedScopeBoundary.infiniteVolumeLimitsOpen = true ∧
      certifiedScopeBoundary.continuumYangMillsLimitOpen = true ∧
      certifiedScopeBoundary.unboundedStoneAndTypeIIIOpen = true ∧
      certifiedScopeBoundary.petzRelativeEntropySufficiencyOpen = true ∧
      certifiedScopeBoundary.extensiveManyBodyMagnusDivergenceOpen = true) := by
  refine ⟨⟨?_, iwgo_d4_root_slice_geometry, ?_, ?_, ?_⟩,
    ⟨?_, ?_, thm_cusp_growth_ge_18.2, thm_unconditional_cusp_shell_exp⟩,
    ⟨rfl, rfl, rfl, rfl, rfl⟩⟩
  · dsimp only [certifiedScopeBoundary]
    intro G _ _ _ _ _ _ μ _ _
    have h1 := thm_iwgo_haar_gauge_invariance_and_exp_wilson_os_positivity μ
    refine ⟨fun V E _ L g => (h1.1 V E L).2.2.2.1 g, ?_⟩
    intro E Epos Eneg E₀ I _ _ _ _ _ P Wpos β hβ c h hW hc hcPos hh F hF
    exact ((h1.2.1 E Epos Eneg E₀ I P Wpos c h hW hc hcPos hh).2 β hβ).2.1 F hF
  · dsimp only [certifiedScopeBoundary]
    refine ⟨?_, ?_⟩
    · intro V B T f m C hDecay t
      exact ((thm_iwgo_os_transfer_gap_and_polymer_analytic_decay.1 V B T f).2.2.2.2 m C hDecay).2.2.1 t
    · intro Poly _ incompat _ hRefl hSymm R a Λ₀ hRKP w hw Λ hSub
      have hPoly := (thm_iwgo_os_transfer_gap_and_polymer_analytic_decay.2 Poly incompat hRefl hSymm).2.2
        R a Λ₀ hRKP w hw Λ hSub
      exact ⟨hPoly.1.1, hPoly.2.2.2.2.2⟩
  · dsimp only [certifiedScopeBoundary]
    intro 𝓐 _ _ _
    refine ⟨fun A B t => ?_, ?_, ?_⟩
    · have hSplit := thm_iwgo_banach_lie_trotter_and_strang_suzuki_convergence A B
      exact ⟨hSplit.1.2.2.2.2 t, hSplit.2.2.2.2.2 t⟩
    · exact thm_iwgo_coxeter3434_lieb_robinson_and_floquet_magnus.2.1
    · intro H₁ H₂ J ω hJ hH₁ hH₂ hω hU
      have hMag := thm_iwgo_coxeter3434_lieb_robinson_and_floquet_magnus.2.2.1 H₁ H₂ J ω hJ hH₁ hH₂ hω hU
      exact ⟨hMag.2.2.2.1, hMag.2.2.2.2.2.1⟩
  · dsimp only [certifiedScopeBoundary]
    refine ⟨thm_iwgo_stone_converse_kms_petz_and_cstar_tsirelson.1, ?_, ?_, ?_⟩
    · intro n _ _ ρ hρ hTr
      exact (thm_iwgo_stone_converse_kms_petz_and_cstar_tsirelson.2.1 n ρ hρ hTr).2.2.2.2.2.2
    · intro m n _ _ _ _ k K hTP σ hσ hΦσ
      have hPetz := thm_iwgo_stone_converse_kms_petz_and_cstar_tsirelson.2.2.1 m n k K hTP σ hσ hΦσ
      exact ⟨hPetz.2.2.2.1, hPetz.2.2.2.2.2.2.1⟩
    · intro 𝓐 _ _ _ A₀ A₁ B₀ B₁ hA₀s hA₁s hB₀s hB₁s hA₀q hA₁q hB₀q hB₁q h00 h01 h10 h11
      have hTs := thm_iwgo_stone_converse_kms_petz_and_cstar_tsirelson.2.2.2 𝓐 A₀ A₁ B₀ B₁
        hA₀s hA₁s hB₀s hB₁s hA₀q hA₁q hB₀q hB₁q h00 h01 h10 h11
      exact ⟨hTs.2.2.2.1, hTs.2.2.2.2⟩
  · intro w
    exact ⟨(thm_coxeter_word_lorentz_and_inverse w).1,
      (thm_coxeter_word_lorentz_and_inverse w).2.1⟩
  · intro ψ
    exact (thm_honeycomb_stream_antipodal_reversal ψ).2

end InfiniteWilsonGaugeAndOperatorDynamicsBridge
end Vibe

end
