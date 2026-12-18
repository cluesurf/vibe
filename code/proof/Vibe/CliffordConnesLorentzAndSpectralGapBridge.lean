module

public import Vibe.Gauge
public import Vibe.CoxeterTransport
public import Vibe.CuspGrowth
public import Work.QuantumOperatorFoundationsAndSimplicialSchlafli
public import Work.CliffordSpin10TrialityAndModularHomology
public import Work.ConnesOrderOneUnrestrictedAndLorentzBoostGroup
public import Work.SpectralMourreDispersiveAndKnabeGapTransfer

/-!
# Vibe Theory: Quantum Operator Foundations and Clifford-Connes-Lorentz Spectral-Gap Bridge

Scope: Six constructive headline theorems pairing all sixteen public theorems of
`Work.QuantumOperatorFoundationsAndSimplicialSchlafli`,
`Work.CliffordSpin10TrialityAndModularHomology`,
`Work.ConnesOrderOneUnrestrictedAndLorentzBoostGroup`, and
`Work.SpectralMourreDispersiveAndKnabeGapTransfer` alongside `Vibe.Gauge`,
`Vibe.CoxeterTransport`, and `Vibe.CuspGrowth`:

1. `thm_ccls_busch_gleason_klein_and_simplicial_regge_bianchi`: Continuity-free Busch-Gleason
   Born uniqueness, operator Klein relative-entropy positivity, Jacobi determinant derivative
   and first-principles Euclidean `n`-simplex Schläfli calculus, and 4D simplicial Regge first
   and second variation with the linearized discrete Bianchi identity.
2. `thm_ccls_clifford_spin10_cubic_anomaly_and_d4_triality`: Intrinsic `Cl(2m, ℂ)` chirality
   and `Spin(2m)` Lie embedding, universal `Spin(10)` cubic anomaly cancellation on `16_+`,
   and order-3 outer `D_4` triality on `𝔰𝔬(8, ℂ)` paired alongside `Vibe.Gauge`.
3. `thm_ccls_zmod3_modular_homology_and_coboundary_distance`: `ZMod 3` Euler-Poincaré
   identity, dual cochain homology transposition, unique-neighbor expansion, and homological
   qLDPC code distance lower bounds paired alongside unconditional `18^D` `{3,4,3,4}` cusp growth.
4. `thm_ccls_hurwitz_dense_so3_o41_boosts_and_cyclotomic_360`: Rational Hurwitz `S_5`
   infinite-order `SO(3)` density (1D `⟨R_z⟩` and full `⟨R_z, R_x⟩`), `{3,4,3,4}` `O^+(4,1)`
   Coxeter defining relations over `ℤ[1/2, √2]` and Lorentz boosts, and cyclotomic conductor
   `72` unification versus `360` necessity paired alongside `Vibe.CoxeterTransport`.
5. `thm_ccls_unrestricted_connes_order_one_and_chiral_anomalies`: Unrestricted `g`-generation
   (`g ≥ 1`) Connes order-one commutant rigidity, maximal `A_PS(g) → A_SM(g)` diagonal
   order-one reduction, generation-uniform unimodular hypercharge lock across all eight
   multiplets, and exact chiral anomaly sums paired alongside `Vibe.Gauge`.
6. `thm_ccls_knabe_cheeger_d4_fourier_and_mourre_virial`: Operator Knabe spectral-gap
   bootstrap, discrete coarea-Cheeger-Kesten gap (specialized to the abstract degree bound
   `Δ = 24`), exact `D_4` spherical 5-design `O(a^4)` Fourier isotropy versus `ℤ^4` anisotropy,
   and abstract Mourre virial exclusion with its `2 × 2` local non-spectral (`[P_I, H] ≠ 0`)
   orthogonal-projection witness.

Does not prove: Unbounded Mourre limiting absorption principles or infinite-dimensional von
Neumann algebra extensions, continuum convergence of discrete 4D Regge calculus to smooth
Einstein-Hilbert gravity, formal representation isomorphisms between `Work` and `Vibe` tuples,
dynamical symmetry breaking or the non-perturbative Yang-Mills mass gap, explicit asymptotically
good `ZMod 3` quantum Tanner complex families, quantitative Solovay-Kitaev rates, or bare
zero-parameter derivation of Yukawa couplings or `α` from `U`.
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace CliffordConnesLorentzAndSpectralGapBridge

open scoped BigOperators ComplexOrder Topology Matrix Matrix.Norms.Frobenius
open Filter
open Work.QuantumOperatorFoundationsAndSimplicialSchlafli
open Work.CliffordSpin10TrialityAndModularHomology
open Work.ConnesOrderOneUnrestrictedAndLorentzBoostGroup
open Work.SpectralMourreDispersiveAndKnabeGapTransfer

/-! ## Section 1: Busch-Gleason Born Uniqueness, Operator Klein Positivity & Simplicial Regge Bianchi -/

/-- **Headline Theorem 1 (Busch-Gleason, Operator Klein Positivity & Simplicial Regge Bianchi):**
    Bridges all four foundational operator-algebraic and differential-geometric theorems of
    `Work.QuantumOperatorFoundationsAndSimplicialSchlafli`:
    1. Continuity-free finite-dimensional Busch-Gleason Born-rule uniqueness on quantum effects
       `0 ≤ E ≤ 1`.
    2. Non-commuting operator Klein inequality `Tr(ρ (log ρ - log σ) - (ρ - σ)) ≥ 0` with
       equality iff `ρ = σ`, and quantum relative entropy non-negativity for density matrices.
    3. Jacobi determinant derivative formula and first-principles Euclidean `n`-simplex Schläfli
       differential identity (`∀ n ≥ 2`) with Minkowski facet closure.
    4. Exact 4D simplicial Regge first variation (including the 24-cell 96-simplex 4-ball
       `(V = 25, H = 312, S = 96, χ = 1)`), `C^2` Hessian and curvature-area symmetry,
       linearized discrete Bianchi identity on flat diffeomorphism shifts, and unconditional
       `C^2` neighborhood Schläfli closure on 4D vertex space.

    Does not prove: Infinite-dimensional Gleason-Busch or von Neumann relative entropy extensions,
    curved non-Euclidean spherical/hyperbolic Schläfli calculus, or continuum convergence of 4D
    simplicial Regge calculus to smooth Einstein-Hilbert gravity. -/
theorem thm_ccls_busch_gleason_klein_and_simplicial_regge_bianchi :
    -- (1) Continuity-free Busch-Gleason Born uniqueness
    (∀ {n : Type} [Fintype n] [DecidableEq n]
      (μ : Effect n → ℝ),
      (∀ E : Effect n, 0 ≤ μ E) →
      μ ⟨1, Matrix.PosSemidef.one, by simpa using Matrix.PosSemidef.zero⟩ = 1 →
      (∀ (E F : Effect n) (hEF : (1 - (E.1 + F.1)).PosSemidef),
        μ ⟨E.1 + F.1, E.2.1.add F.2.1, hEF⟩ = μ E + μ F) →
      ∃! ρ : Matrix n n ℂ,
        ρ.PosSemidef ∧
        ρ.trace = 1 ∧
        (∀ E : Effect n, (ρ * E.1).trace = (μ E : ℂ)) ∧
        (∀ E : Effect n, (ρ * E.1).trace.re = μ E)) ∧
    -- (2) Non-commuting operator Klein inequality and relative-entropy positivity
    (∀ {n : Type} [Fintype n] [DecidableEq n]
      {ρ σ : Matrix n n ℂ}, ρ.PosDef → σ.PosDef →
      0 ≤ (ρ * (matLog ρ - matLog σ) - (ρ - σ)).trace.re ∧
      ((ρ * (matLog ρ - matLog σ) - (ρ - σ)).trace.re = 0 ↔ ρ = σ) ∧
      (ρ.trace = 1 → σ.trace = 1 →
        0 ≤ (ρ * (matLog ρ - matLog σ)).trace.re ∧
        ((ρ * (matLog ρ - matLog σ)).trace.re = 0 ↔ ρ = σ))) ∧
    -- (3) Jacobi determinant derivative and first-principles Euclidean `n`-simplex Schläfli
    ((∀ {m : Type} [Fintype m] [DecidableEq m]
        (A : ℝ → Matrix m m ℝ) (A' : Matrix m m ℝ) (t₀ : ℝ),
        (∀ i j, HasDerivAt (fun t => A t i j) (A' i j) t₀) →
        HasDerivAt (fun t => (A t).det) (Matrix.trace ((A t₀).adjugate * A')) t₀) ∧
     (∀ {n : ℕ} (_hn : 2 ≤ n)
        (p : Fin (n + 1) → ℝ → (Fin n → ℝ)) (p' : Fin (n + 1) → Fin n → ℝ) (t₀ : ℝ),
        (∀ i μ, HasDerivAt (fun t => p i t μ) (p' i μ) t₀) →
        (simplexEdgeMatrix (fun i => p i t₀)).det ≠ 0 →
        (∑ i : Fin (n + 1),
          simplexFacetArea (fun a => p a t₀) i • simplexOutwardNormal (fun a => p a t₀) i = 0) ∧
        (∀ i : Fin (n + 1),
          dotProduct (simplexOutwardNormal (fun a => p a t₀) i)
            (simplexOutwardNormal (fun a => p a t₀) i) = 1) ∧
        (∃ θ' : Fin (n + 1) → Fin (n + 1) → ℝ,
          (∀ i j : Fin (n + 1), i ≠ j →
            HasDerivAt (fun t => simplexDihedral (fun a => p a t) i j) (θ' i j) t₀) ∧
          (∑ e : SimplexRidge n,
            simplexRidgeVolume (fun a => p a t₀) e.1.1 e.1.2 * θ' e.1.1 e.1.2 = 0)))) ∧
    -- (4) 4D simplicial Regge first variation, 24-cell specialization, `C^2` Hessian & Bianchi
    ((∀ {V H S : ℕ} (K : SimplicialComplex4D V H S)
        (x : Fin V → ℝ → (Fin 4 → ℝ)) (x' : Fin V → Fin 4 → ℝ)
        (A : Fin H → ℝ → ℝ) (A' : Fin H → ℝ) (t₀ : ℝ),
        (∀ v μ, HasDerivAt (fun t => x v t μ) (x' v μ) t₀) →
        (∀ h, HasDerivAt (A h) (A' h) t₀) →
        (∀ σ : Fin S, (simplexEdgeMatrix (complexSimplexVerts K (fun v => x v t₀) σ)).det ≠ 0) →
        (∀ (σ : Fin S) (e : SimplexRidge 4),
          A (K.ridgeHinge σ e) t₀ =
            simplexRidgeVolume (complexSimplexVerts K (fun v => x v t₀) σ) e.1.1 e.1.2) →
        ∃ ε' : Fin H → ℝ,
          (∀ h : Fin H, HasDerivAt (fun t => complexDeficit K (fun v => x v t) h) (ε' h) t₀) ∧
          (∑ h : Fin H, A h t₀ * ε' h = 0) ∧
          HasDerivAt (fun t => complexReggeAction K (fun h => A h t) (fun v => x v t))
            (∑ h : Fin H, A' h * complexDeficit K (fun v => x v t₀) h) t₀) ∧
     (Work.DiscreteEntanglementEinstein24Cell.ball24V = 25 ∧
      Work.DiscreteEntanglementEinstein24Cell.ball24F = 312 ∧
      Work.DiscreteEntanglementEinstein24Cell.ball24S4 = 96 ∧
      Work.DiscreteEntanglementEinstein24Cell.ball24Euler = 1 ∧
      ∀ (K : SimplicialComplex4D 25 312 96)
        (x : Fin 25 → ℝ → (Fin 4 → ℝ)) (x' : Fin 25 → Fin 4 → ℝ)
        (A : Fin 312 → ℝ → ℝ) (A' : Fin 312 → ℝ) (t₀ : ℝ),
        (∀ v μ, HasDerivAt (fun t => x v t μ) (x' v μ) t₀) →
        (∀ h, HasDerivAt (A h) (A' h) t₀) →
        (∀ σ : Fin 96, (simplexEdgeMatrix (complexSimplexVerts K (fun v => x v t₀) σ)).det ≠ 0) →
        (∀ (σ : Fin 96) (e : SimplexRidge 4),
          A (K.ridgeHinge σ e) t₀ =
            simplexRidgeVolume (complexSimplexVerts K (fun v => x v t₀) σ) e.1.1 e.1.2) →
        HasDerivAt (fun t => complexReggeAction K (fun h => A h t) (fun v => x v t))
          (∑ h : Fin 312, A' h * complexDeficit K (fun v => x v t₀) h) t₀) ∧
     (∀ {H : ℕ} {E : Type} [NormedAddCommGroup E] [NormedSpace ℝ E]
        (A ε : Fin H → E → ℝ) (q₀ : E),
        (∀ h : Fin H, ContDiffAt ℝ 2 (A h) q₀) →
        (∀ h : Fin H, ContDiffAt ℝ 2 (ε h) q₀) →
        (∀ᶠ q in 𝓝 q₀, ∀ v : E, ∑ h : Fin H, A h q * fderiv ℝ (ε h) q v = 0) →
        (∀ v : E, fderiv ℝ (reggeAction A ε) q₀ v = ∑ h : Fin H, fderiv ℝ (A h) q₀ v * ε h q₀) ∧
        (∀ w v : E,
          fderiv ℝ (fderiv ℝ (reggeAction A ε)) q₀ w v =
          ∑ h : Fin H,
            (fderiv ℝ (ε h) q₀ w * fderiv ℝ (A h) q₀ v +
              ε h q₀ * fderiv ℝ (fderiv ℝ (A h)) q₀ w v)) ∧
        (∀ w v : E,
          fderiv ℝ (fderiv ℝ (reggeAction A ε)) q₀ w v =
          fderiv ℝ (fderiv ℝ (reggeAction A ε)) q₀ v w) ∧
        (∀ w v : E,
          ∑ h : Fin H, fderiv ℝ (A h) q₀ v * fderiv ℝ (ε h) q₀ w =
          ∑ h : Fin H, fderiv ℝ (A h) q₀ w * fderiv ℝ (ε h) q₀ v) ∧
        ((∀ h : Fin H, ε h q₀ = 0) →
          ∀ ξ : E, (∀ᶠ s in 𝓝 (0 : ℝ), ∀ h : Fin H, ε h (q₀ + s • ξ) = 0) →
          ∀ η : E,
            fderiv ℝ (fderiv ℝ (reggeAction A ε)) q₀ ξ η = 0 ∧
            fderiv ℝ (fderiv ℝ (reggeAction A ε)) q₀ η ξ = 0 ∧
            ∑ h : Fin H, fderiv ℝ (A h) q₀ ξ * fderiv ℝ (ε h) q₀ η = 0)) ∧
     (∀ {V H S : ℕ} (K : SimplicialComplex4D V H S)
        (A : Fin H → (Fin V → Fin 4 → ℝ) → ℝ) (x₀ : Fin V → Fin 4 → ℝ),
        (∀ σ : Fin S, (simplexEdgeMatrix (complexSimplexVerts K x₀ σ)).det ≠ 0) →
        (∀ᶠ x in 𝓝 x₀, ∀ (σ : Fin S) (e : SimplexRidge 4),
          A (K.ridgeHinge σ e) x =
            simplexRidgeVolume (complexSimplexVerts K x σ) e.1.1 e.1.2) →
        (∀ h : Fin H, ContDiffAt ℝ 2 (fun x => complexDeficit K x h) x₀) ∧
        (∀ᶠ x in 𝓝 x₀, ∀ v : Fin V → Fin 4 → ℝ,
          ∑ h : Fin H, A h x * fderiv ℝ (fun y => complexDeficit K y h) x v = 0))) := by
  refine ⟨?_, ?_,
    thm_jacobi_determinant_derivative_and_simplex_schlafli,
    thm_regge_action_first_and_second_variation_bianchi⟩
  · intro n _ _ μ hNonneg hOne hAdd
    exact thm_finite_busch_gleason_born_uniqueness μ hNonneg hOne hAdd
  · intro n _ _ ρ σ hρ hσ
    exact thm_operator_klein_relative_entropy_positivity hρ hσ

/-! ## Section 2: Intrinsic Clifford `Spin(10)` Cubic Anomaly Cancellation, `D_4` Triality & `Vibe.Gauge` -/

/-- **Headline Theorem 2 (Clifford `Spin(10)` Cubic Anomaly Cancellation, `D_4` Triality & `Vibe.Gauge`):**
    Pairs `Work.CliffordSpin10TrialityAndModularHomology` alongside `Vibe.Gauge`:
    1. `Cl(2m, ℂ)` chirality element `ω = i^m e_0⋯e_{2m-1}` (`ω^2 = 1`, odd anticommutation,
       even/`spinGroup` commutation) and intrinsic `𝔰𝔬(2m)` Lie embedding (`Spin(10)`, `Spin(8)`).
    2. Complex Weyl chirality (`reverse ω = -ω`, `16_+ ≠ 16_-`, charge-conjugation intertwiner)
       and universal cubic anomaly cancellation `Tr_{S_+}(ρ(X)^3) = 0` for all `m ≥ 4`,
       `X ∈ 𝔰𝔬(2m, ℂ)` (specializing to `Spin(10)`).
    3. Order-3 outer `D_4` triality automorphism `d4Triality` on `𝔰𝔬(8, ℂ)` cyclically
       permuting the three 8-element weight lattices `8_v → 8_c → 8_s → 8_v`.
    4. Alongside `Vibe.Gauge`'s Gell-Mann-Nishijima electric charge quantization
       (`thm7_charge_quantization`, `6Q ∈ {-6, -4, -2, 0, 2, 4, 6}`, i.e., `Q ∈ (1/3)ℤ`) and
       `sin²θ_W|_GUT = 3/8` normalization (`thm7_weinberg_gut_three_eighths`) across all
       generations `nGen : Nat` (paired as independent algebraic invariants rather than linked by
       an explicit module isomorphism between `spinRep 5` and `spin10Gen16`).

    Does not prove: An explicit representation isomorphism identifying `spinRep 5` on `16_+` with
    the discrete table `Vibe.Gauge.spin10Gen16`, dynamical `Spin(10)` symmetry breaking, or a
    derivation of `Spin(10)` from the bare QCA beat `U`. -/
theorem thm_ccls_clifford_spin10_cubic_anomaly_and_d4_triality :
    -- (1) Intrinsic `Cl(2m, ℂ)` chirality and `𝔰𝔬(2m)` Lie embedding
    ((∀ m : ℕ,
        chirality m * chirality m = 1 ∧
        chirality m ∈ CliffordAlgebra.even (stdQuadForm (2 * m)) ∧
        (∀ a : Fin (2 * m), cliffGen a * chirality m = -(chirality m * cliffGen a)) ∧
        (∀ v : Fin (2 * m) → ℂ,
          CliffordAlgebra.ι (stdQuadForm (2 * m)) v * chirality m =
            -(chirality m * CliffordAlgebra.ι (stdQuadForm (2 * m)) v)) ∧
        (∀ x ∈ CliffordAlgebra.even (stdQuadForm (2 * m)),
          x * chirality m = chirality m * x) ∧
        (∀ g ∈ spinGroup (stdQuadForm (2 * m)),
          g * chirality m = chirality m * g) ∧
        (∀ a b c d : Fin (2 * m),
          bivector a b * bivector c d - bivector c d * bivector a b =
            (if b = c then bivector a d else 0) -
            (if a = c then bivector b d else 0) -
            (if b = d then bivector a c else 0) +
            (if a = d then bivector b c else 0)) ∧
        (∀ A : soLie (2 * m),
          spinLieEmbedding (2 * m) A ∈ CliffordAlgebra.even (stdQuadForm (2 * m)) ∧
          spinLieEmbedding (2 * m) A * chirality m = chirality m * spinLieEmbedding (2 * m) A ∧
          (∀ v : Fin (2 * m) → ℂ,
            spinLieEmbedding (2 * m) A * CliffordAlgebra.ι (stdQuadForm (2 * m)) v -
              CliffordAlgebra.ι (stdQuadForm (2 * m)) v * spinLieEmbedding (2 * m) A =
              CliffordAlgebra.ι (stdQuadForm (2 * m)) (A.1.mulVec v)))) ∧
     (chirality 5 * chirality 5 = 1 ∧
      (∀ A : soLie 10,
        spinLieEmbedding 10 A * chirality 5 = chirality 5 * spinLieEmbedding 10 A) ∧
      chirality 4 * chirality 4 = 1 ∧
      (∀ A : soLie 8,
        spinLieEmbedding 8 A * chirality 4 = chirality 4 * spinLieEmbedding 8 A))) ∧
    -- (2) Intrinsic `Spin(10)` complex Weyl chirality and universal cubic anomaly cancellation
    ((∀ k : ℕ,
        CliffordAlgebra.reverse (chirality (2 * k + 1)) = -chirality (2 * k + 1) ∧
        CliffordAlgebra.reverse (chiralityProjPlus (2 * k + 1)) = chiralityProjMinus (2 * k + 1) ∧
        chiralityProjPlus (2 * k + 1) ≠ chiralityProjMinus (2 * k + 1) ∧
        chiralityProjPlus (2 * k + 1) * chiralityProjMinus (2 * k + 1) = 0 ∧
        Matrix.trace (spinRep (2 * k + 1) (chiralityProjPlus (2 * k + 1))) = (2 : ℂ) ^ (2 * k) ∧
        (∀ x : CliffordAlgebra (stdQuadForm (2 * (2 * k + 1))),
          chargeConjMat (2 * k + 1) * spinRep (2 * k + 1) x =
            (spinRep (2 * k + 1) (CliffordAlgebra.reverse x))ᵀ * chargeConjMat (2 * k + 1))) ∧
     (∀ m : ℕ, 4 ≤ m → ∀ X : soLie (2 * m),
        Matrix.trace (spinRep m ((spinLieEmbedding (2 * m) X) ^ 3)) = 0 ∧
        Matrix.trace (spinRep m (chirality m * (spinLieEmbedding (2 * m) X) ^ 3)) = 0 ∧
        Matrix.trace (spinRep m (chiralityProjPlus m * (spinLieEmbedding (2 * m) X) ^ 3)) = 0) ∧
     (Matrix.trace (spinRep 5 (chiralityProjPlus 5)) = 16 ∧
      CliffordAlgebra.reverse (chiralityProjPlus 5) = chiralityProjMinus 5 ∧
      chiralityProjPlus 5 ≠ chiralityProjMinus 5 ∧
      (∀ X : soLie 10,
        Matrix.trace (spinRep 5 (chiralityProjPlus 5 * (spinLieEmbedding 10 X) ^ 3)) = 0))) ∧
    -- (3) Order-3 outer `D_4` triality automorphism on `𝔰𝔬(8, ℂ)`
    ((∀ A : soLie 8, d4Triality (d4Triality (d4Triality A)) = A) ∧
     (d4Triality ≠ LieEquiv.refl) ∧
     (∀ P : Matrix (Fin 8) (Fin 8) ℂ, IsUnit P →
       ∃ A : soLie 8, (d4Triality A).val ≠ P * A.val * P⁻¹) ∧
     (∀ r : Fin 4, d4Triality (cartanH r) = ∑ s : Fin 4, cartanTrialityMat s r • cartanH s) ∧
     (cartanTrialityMat ^ 3 = 1 ∧ cartanTrialityMat ≠ 1 ∧
       cartanTrialityMatᵀ * cartanTrialityMat = 1) ∧
     (∀ w : Fin 4 → ℂ,
       (isWeight8v w ↔ isWeight8c (cartanTrialityMat.mulVec w)) ∧
       (isWeight8c w ↔ isWeight8s (cartanTrialityMat.mulVec w)) ∧
       (isWeight8s w ↔ isWeight8v (cartanTrialityMat.mulVec w)))) ∧
    -- (4) `Vibe.Gauge` charge quantization and exact `sin²θ_W = 3/8` normalization
    (spin10Gen16.all (fun s =>
       let q := s.sixQ
       q == -6 || q == -4 || q == -2 || q == 0 || q == 2 || q == 4 || q == 6) = true ∧
     (∀ nGen : Nat,
       8 * ((nGen : Int) * (spin10Gen16.map fun s => (3 * s.twoT3) ^ 2).sum) =
         3 * ((nGen : Int) * (spin10Gen16.map fun s => s.sixQ ^ 2).sum))) :=
  ⟨thm_clifford_even_chirality_and_spin10_lie_embedding,
    thm_spin10_intrinsic_cubic_anomaly_cancellation,
    thm_d4_triality_outer_automorphism_order3_on_so8,
    ⟨thm7_charge_quantization, thm7_weinberg_gut_three_eighths⟩⟩

/-! ## Section 3: `ZMod 3` Modular Homology, Coboundary qLDPC Distance & `{3,4,3,4}` Cusp Growth -/

/-- **Headline Theorem 3 (`ZMod 3` Modular Homology, qLDPC Distance & `{3,4,3,4}` Cusp Growth):**
    Pairs `thm_zmod3_chain_complex_homology_and_coboundary_distance_bound` alongside
    `Vibe.CuspGrowth` (`thm_cusp_growth_ge_18` and `thm_unconditional_cusp_shell_exp`):
    1. Exact `ZMod 3` Euler-Poincaré identity for bounded finite-dimensional chain complexes.
    2. Exact dual cochain homology transposition `dim H^k(C*) = dim H_k(C)`.
    3. Exact `ZMod 3` unique-neighbor expansion `2 |N(supp x)| ≤ |∂₂ x| + dmax |x|`.
    4. Unconditional homological qLDPC code distance lower bounds (dual logical cocycle pairing,
       `2/3` local-minimality packing, `(α, ε)`-reduced coboundary expansion, `dmax`-sparse
       unique-neighbor expansion, and `Δ`-overlap dual cocycle families).
    5. Paired alongside unconditional `{3,4,3,4}` hyperbolic cusp shell growth `cuspShell 0 = 1`,
       `cuspShell (D + 1) ≥ 18 * cuspShell D`, and `cuspShell D ≥ 18 ^ D`.

    Does not prove: Explicit construction of an asymptotically good `ZMod 3` quantum Tanner
    complex family on `{3,4,3,4}` or discharge of the reduced coboundary expansion hypothesis
    on a specific infinite `{3,4,3,4}` quotient tower. -/
theorem thm_ccls_zmod3_modular_homology_and_coboundary_distance :
    -- (1) `ZMod 3` chain-complex homology, duality, unique-neighbor & qLDPC distance bounds
    ((∀ (C : ChainComplex (ModuleCat.{0} (ZMod 3)) ℕ) (N : ℕ),
        (∀ k, FiniteDimensional (ZMod 3) (C.X k)) →
        (∀ k, N < k → Module.finrank (ZMod 3) (C.X k) = 0) →
        (∑ k ∈ Finset.range (N + 1), (-1 : ℤ) ^ k * (Module.finrank (ZMod 3) (C.homology k) : ℤ) =
          ∑ k ∈ Finset.range (N + 1), (-1 : ℤ) ^ k * (Module.finrank (ZMod 3) (C.X k) : ℤ)) ∧
        C.homologyEulerChar = C.eulerChar) ∧
     (∀ (C : ChainComplex (ModuleCat.{0} (ZMod 3)) ℕ),
        (∀ k, FiniteDimensional (ZMod 3) (C.X k)) →
        ∀ k : ℕ,
          Module.finrank (ZMod 3) ((dualCochainComplex C).homology k) =
            Module.finrank (ZMod 3) (C.homology k)) ∧
     (∀ {n₂ n₁ : ℕ} (d2 : (Fin n₂ → ZMod 3) →ₗ[ZMod 3] (Fin n₁ → ZMod 3)) (dmax : ℕ),
        (∀ e : Fin n₂, colWeight d2 e ≤ dmax) →
        ∀ x : Fin n₂ → ZMod 3,
          2 * (checkNeighborhood d2 (vecSupport x)).card ≤
            hammingWeight (d2 x) + dmax * hammingWeight x) ∧
     (∀ {n₃ n₂ n₁ : ℕ}
        (d3 : (Fin n₃ → ZMod 3) →ₗ[ZMod 3] (Fin n₂ → ZMod 3))
        (d2 : (Fin n₂ → ZMod 3) →ₗ[ZMod 3] (Fin n₁ → ZMod 3))
        (_hcomp : d2.comp d3 = 0)
        (z : Fin n₂ → ZMod 3),
        z ∈ LinearMap.ker d2 → z ∉ LinearMap.range d3 →
        (∃ c : Fin n₂ → ZMod 3,
          (∀ x : Fin n₃ → ZMod 3, zmod3Dot c (d3 x) = 0) ∧
          zmod3Dot c z ≠ 0 ∧
          (∀ b ∈ LinearMap.range d3,
            zmod3Dot c (z + b) = zmod3Dot c z ∧
            (vecSupport c ∩ vecSupport (z + b)).Nonempty)) ∧
        (∃ z₀ : Fin n₂ → ZMod 3,
          z₀ - z ∈ LinearMap.range d3 ∧
          (∀ b ∈ LinearMap.range d3, hammingWeight z₀ ≤ hammingWeight (z + b)) ∧
          (∀ b ∈ LinearMap.range d3, 3 * (vecSupport z₀ ∩ vecSupport b).card ≤ 2 * hammingWeight b)) ∧
        (∀ (α : ℕ) (ε : ℝ), 0 < ε →
          (∀ x : Fin n₂ → ZMod 3,
            0 < hammingWeight x → hammingWeight x < α →
            (∀ b ∈ LinearMap.range d3, hammingWeight x ≤ hammingWeight (x + b)) →
            ε * (hammingWeight x : ℝ) ≤ (hammingWeight (d2 x) : ℝ)) →
          ∀ b ∈ LinearMap.range d3, α ≤ hammingWeight (z + b)) ∧
        (∀ (α dmax : ℕ),
          (∀ e : Fin n₂, colWeight d2 e ≤ dmax) →
          (∀ x : Fin n₂ → ZMod 3,
            0 < hammingWeight x → hammingWeight x < α →
            (∀ b ∈ LinearMap.range d3, hammingWeight x ≤ hammingWeight (x + b)) →
            dmax * hammingWeight x < 2 * (checkNeighborhood d2 (vecSupport x)).card) →
          ∀ b ∈ LinearMap.range d3, α ≤ hammingWeight (z + b)) ∧
        (∀ {M : ℕ} (Δ : ℕ) (c : Fin M → (Fin n₂ → ZMod 3)),
          (∀ j : Fin M, ∀ x : Fin n₃ → ZMod 3, zmod3Dot (c j) (d3 x) = 0) →
          (∀ j : Fin M, zmod3Dot (c j) z ≠ 0) →
          (∀ e : Fin n₂, (Finset.univ.filter (fun j : Fin M => c j e ≠ 0)).card ≤ Δ) →
          ∀ b ∈ LinearMap.range d3, M ≤ Δ * hammingWeight (z + b)))) ∧
    -- (2) Unconditional `{3,4,3,4}` hyperbolic cusp growth (`N_{D+1} ≥ 18 N_D` and `N_D ≥ 18^D`)
    (cuspShell 0 = 1 ∧
     (∀ D : Nat, cuspShell (D + 1) ≥ 18 * cuspShell D) ∧
     (∀ D : Nat, cuspShell D ≥ 18 ^ D)) :=
  ⟨thm_zmod3_chain_complex_homology_and_coboundary_distance_bound,
    ⟨thm_cusp_growth_ge_18.1, thm_cusp_growth_ge_18.2, thm_unconditional_cusp_shell_exp⟩⟩

/-! ## Section 4: Hurwitz Dense `SO(3)`, `{3,4,3,4}` `O^+(4,1)` Boosts & Cyclotomic Conductor `72 → 360` -/

/-- **Headline Theorem 4 (Hurwitz Dense `SO(3)`, `O^+(4,1)` Boosts & Cyclotomic Conductor `360`):**
    Pairs `Work.ConnesOrderOneUnrestrictedAndLorentzBoostGroup` alongside `Vibe.CoxeterTransport`:
    1. Exact rational Hurwitz norm-5 rotations `R_z, R_x ∈ SO(3, ℚ)` with `ZMod 5` infinite
       order, non-commutativity `[R_z, R_x] ≠ 0`, 1D Kronecker density of `⟨R_z⟩` in `SO(2)_z`,
       and full topological density of `Subgroup.closure {R_z, R_x}` in `SO(3, ℝ)` under the
       Frobenius norm.
    2. General `O^+(4, 1)` Householder reflections, the five `{3,4,3,4}` Coxeter reflection
       generators with entries in `ℤ[1/2, √2]` obeying the `[3,4,3,4]` Coxeter defining
       relations and all six non-adjacent commutations, the explicit infinite-order `ℤ[√2]`
       Lorentz boost `coxeterUnitBoost = lorentzBoost41 (2 log(1 + √2))`, and continuous
       `4+1D` / `3+1D` Lorentz boost and Einstein velocity addition laws.
    3. Exact cyclotomic conductor `72` unification (`φ(72) = 24`, `Φ_{72}(X) = X^{24} - X^{12} + 1`,
       `ζ_9, i, √2 ∈ ℤ[ζ_{72}][1/6]`, `ZMod 19` obstruction `i, √2 ∉ ℤ[ζ_9][1/6]`) and
       conductor `360` necessity (`φ(360) = 96`, `lcm(72, 5) = 360`, `ZMod 73` obstruction
       `√5 ∉ ℤ[ζ_{72}][1/6]` while `√5 ∈ ℤ[ζ_{360}]`).
    4. Paired alongside `Vibe.CoxeterTransport` all-word `O^+(4,1; ℤ[√2])` Lorentzian form
       preservation and two-sided antipodal path inverses (`thm_coxeter_word_lorentz_and_inverse`).

    Does not prove: Quantitative Solovay-Kitaev approximation rates, density in `SO(4, ℝ)` or
    `SO^+(3,1)`, or an explicit conjugacy between `coxeterGen` and `Vibe.CoxeterTransport.evalTransportWord`. -/
theorem thm_ccls_hurwitz_dense_so3_o41_boosts_and_cyclotomic_360 :
    -- (1) Hurwitz `S_5` infinite-order rotations, 1D `⟨R_z⟩` density & full `SO(3)` density
    (hurwitzRzRat ∈ Matrix.specialOrthogonalGroup (Fin 3) ℚ ∧
     hurwitzRxRat ∈ Matrix.specialOrthogonalGroup (Fin 3) ℚ ∧
     (∀ n : ℕ, 1 ≤ n → ((3 : ℂ) + 4 * Complex.I) ^ n ≠ (5 : ℂ) ^ n) ∧
     (∀ n : ℕ, 1 ≤ n → hurwitzRz ^ n ≠ 1 ∧ hurwitzRx ^ n ≠ 1) ∧
     hurwitzRzMat * hurwitzRxMat ≠ hurwitzRxMat * hurwitzRzMat ∧
     (∀ (φ : ℝ) (ε : ℝ), 0 < ε → ∃ n : ℕ, ‖hurwitzRzMat ^ n - rotZMat φ‖ < ε) ∧
     (∀ (g : Matrix.specialOrthogonalGroup (Fin 3) ℝ) (ε : ℝ), 0 < ε →
       ∃ w : Matrix.specialOrthogonalGroup (Fin 3) ℝ,
         w ∈ Subgroup.closure ({hurwitzRz, hurwitzRx} : Set (Matrix.specialOrthogonalGroup (Fin 3) ℝ)) ∧
         ‖(w : Matrix (Fin 3) (Fin 3) ℝ) - (g : Matrix (Fin 3) (Fin 3) ℝ)‖ < ε)) ∧
    -- (2) `O^+(4, 1)` Coxeter defining relations over `ℤ[1/2, √2]`, `ℤ[√2]` boost & velocity law
    ((∀ v : Fin 5 → ℝ, 0 < minkowskiInner41 v v →
        (minkowskiReflection v)ᵀ * eta41 * minkowskiReflection v = eta41 ∧
        minkowskiReflection v * minkowskiReflection v = 1 ∧
        (minkowskiReflection v).det = -1 ∧
        0 < (minkowskiReflection v) 0 0 ∧
        ∀ x : Fin 5 → ℝ, IsFutureUnitTimelike x →
          IsFutureUnitTimelike ((minkowskiReflection v).mulVec x)) ∧
     (∀ s : Fin 5,
        (coxeterGenMat s)ᵀ * eta41 * coxeterGenMat s = eta41 ∧
        coxeterGenMat s * coxeterGenMat s = 1 ∧
        (coxeterGenMat s).det = -1 ∧
        0 < coxeterGenMat s 0 0 ∧
        ∀ i j : Fin 5, MemZHalfSqrtTwo (coxeterGenMat s i j)) ∧
     ((coxeterGen 0 * coxeterGen 1) ^ 3 = 1 ∧
      (coxeterGen 1 * coxeterGen 2) ^ 4 = 1 ∧
      (coxeterGen 2 * coxeterGen 3) ^ 3 = 1 ∧
      (coxeterGen 3 * coxeterGen 4) ^ 4 = 1 ∧
      coxeterGen 0 * coxeterGen 2 = coxeterGen 2 * coxeterGen 0 ∧
      coxeterGen 0 * coxeterGen 3 = coxeterGen 3 * coxeterGen 0 ∧
      coxeterGen 0 * coxeterGen 4 = coxeterGen 4 * coxeterGen 0 ∧
      coxeterGen 1 * coxeterGen 3 = coxeterGen 3 * coxeterGen 1 ∧
      coxeterGen 1 * coxeterGen 4 = coxeterGen 4 * coxeterGen 1 ∧
      coxeterGen 2 * coxeterGen 4 = coxeterGen 4 * coxeterGen 2) ∧
     (coxeterUnitBoost ∈ Subgroup.closure (Set.range coxeterGen) ∧
      coxeterUnitBoost.val = lorentzBoost41 (2 * Real.log (1 + Real.sqrt 2)) ∧
      (∀ i j : Fin 5, MemZSqrtTwo (coxeterUnitBoost.val i j)) ∧
      (∀ n : ℕ, 1 ≤ n → coxeterUnitBoost ^ n ≠ 1)) ∧
     (∀ η : ℝ,
        (lorentzBoost41 η)ᵀ * eta41 * lorentzBoost41 η = eta41 ∧
        (lorentzBoost41 η).det = 1 ∧
        0 < lorentzBoost41 η 0 0) ∧
     (∀ η₁ η₂ : ℝ,
        lorentzBoost41 η₁ * lorentzBoost41 η₂ = lorentzBoost41 (η₁ + η₂) ∧
        lorentzBoost31 η₁ * lorentzBoost31 η₂ = lorentzBoost31 (η₁ + η₂) ∧
        Real.tanh (η₁ + η₂) = einsteinVelAdd (Real.tanh η₁) (Real.tanh η₂)) ∧
     (∀ v₁ v₂ : ℝ, |v₁| < 1 → |v₂| < 1 →
        |einsteinVelAdd v₁ v₂| < 1 ∧
        lorentzBoostVel31 v₁ * lorentzBoostVel31 v₂ = lorentzBoostVel31 (einsteinVelAdd v₁ v₂))) ∧
    -- (3) Cyclotomic conductor `72` exact unification and conductor `360` necessity
    (Nat.totient 72 = 24 ∧
     Nat.totient 360 = 96 ∧
     Nat.lcm 72 5 = 360 ∧
     Polynomial.cyclotomic 72 ℤ = Polynomial.X ^ 24 - Polynomial.X ^ 12 + 1 ∧
     IsPrimitiveRoot (zeta72 ^ 8) 9 ∧
     zeta72 ^ 8 = zeta9 ∧
     zeta72 ^ 18 = Complex.I ∧
     zeta72 ^ 9 + (zeta72⁻¹) ^ 9 = (Real.sqrt 2 : ℂ) ∧
     (zeta9 ∈ ringZ72Inv6 ∧ Complex.I ∈ ringZ72Inv6 ∧ (Real.sqrt 2 : ℂ) ∈ ringZ72Inv6) ∧
     (Complex.I ∉ ringZ9Inv6 ∧ (Real.sqrt 2 : ℂ) ∉ ringZ9Inv6) ∧
     ((5 : ZMod 73) ^ 24 - (5 : ZMod 73) ^ 12 + 1 = 0 ∧ (5 : ZMod 73) ^ 36 = -1) ∧
     (Real.sqrt 5 : ℂ) ∉ ringZ72Inv6 ∧
     (1 + 2 * (zeta360 ^ 72 + zeta360 ^ 288) = (Real.sqrt 5 : ℂ) ∧
       (Real.sqrt 5 : ℂ) ∈ ringZ360)) ∧
    -- (4) `Vibe.CoxeterTransport` exact all-word `O^+(4,1; ℤ[√2])` invariance & antipodal inverse
    (∀ w : List (Fin 24),
      mat5Mul (mat5Transpose (evalTransportWord w))
        (mat5Mul twiceGram (evalTransportWord w)) = twiceGram ∧
      mat5Mul (evalTransportWord w) (evalTransportWord (revAntipodal w)) = mat5Id ∧
      mat5Mul (evalTransportWord (revAntipodal w)) (evalTransportWord w) = mat5Id) :=
  ⟨thm_hurwitz_s5_infinite_order_so3_rotation_and_non_commutativity,
    thm_o41_hyperbolic_coxeter_lorentz_form_invariance,
    thm_cyclotomic_m72_exact_unification_and_m360_necessity,
    thm_coxeter_word_lorentz_and_inverse⟩

/-! ## Section 5: Unrestricted Connes Order-One Rigidity & Chiral Hypercharge Anomalies -/

/-- **Headline Theorem 5 (Unrestricted Connes Order-One Rigidity & Chiral Anomalies):**
    Pairs `thm_connes_order_one_unrestricted_commutant_rigidity` for all `g ≥ 1` generations
    alongside `Vibe.Gauge` exact integer gravitational-`U(1)_Y` and cubic `U(1)_Y^3`
    anomaly cancellation:
    1. For every `ℝ`-`⋆`-subalgebra `𝒜 ⊆ M_g(ℂ)` and Majorana matrix `M`, the unrestricted
       order-one condition `[[D_R(M), π(A)], π(B)°] = 0` forces `A M = M Aᵀ` and
       `[A, M Mᴴ] = 0`, locking `A` diagonal under distinct singular values and scalar under
       any connected generation-mixing matrix `Y`.
    2. Non-vacuity witness (`witnessMajorana g` symmetric, invertible, with connected mixing).
    3. Full `32g`-dimensional Chamseddine-Connes order-one reduction `A_PS(g) → A_SM(g)` on
       `H_F(g)` (with the `←` direction certifying diagonal `b = a` order-one vanishing
       `[[D_R(m), π(a)], π(a)°] = 0`).
    4. Generation-uniform unimodularity `Tr_{H_F(g)}(π(a)) = 0 ↔ φ = -θ / 3` locking all eight
       multiplet hypercharges (`ν_R: 0`, `e_R: -2`, `ν_L, e_L: -1`, `u_R: +4/3`, `d_R: -2/3`,
       `u_L, d_L: +1/3`) and exact chiral anomaly cancellation `∑ γ_5 Y = 0` and `∑ γ_5 Y³ = 0`,
       paired alongside `Vibe.Gauge`'s exact integer `Spin(10)` gravitational and cubic `U(1)_Y`
       anomaly sums.

    Does not prove: Arbitrary off-diagonal `(a, b)` order-one closure beyond the diagonal `b = a`
    biconditional in conjunct (3), derivation of `g = 3` or Yukawa couplings from `U`, or an
    explicit representation isomorphism between `piPSGen` and `Vibe.Gauge.spin10Gen16`. -/
theorem thm_ccls_unrestricted_connes_order_one_and_chiral_anomalies (g : ℕ) (hg : 1 ≤ g) :
    -- (1) Unrestricted `g`-generation Connes order-one commutant rigidity
    (∀ (𝒜 : StarSubalgebra ℝ (Matrix (Fin g) (Fin g) ℂ)) (M : Matrix (Fin g) (Fin g) ℂ),
      (∀ A B : Matrix (Fin g) (Fin g) ℂ, A ∈ 𝒜 → B ∈ 𝒜 →
        Work.ConnesOrderOneUnrestrictedAndLorentzBoostGroup.matComm
          (Work.ConnesOrderOneUnrestrictedAndLorentzBoostGroup.matComm
            (diracMajorana M) (piMajorana A))
          (oppAction (piMajorana B)) = 0) →
      (∀ A : Matrix (Fin g) (Fin g) ℂ, A ∈ 𝒜 →
        A * M = M * Aᵀ ∧ A * (M * Mᴴ) = (M * Mᴴ) * A) ∧
      (∀ (σ : Fin g → ℂ), M * Mᴴ = Matrix.diagonal σ → Function.Injective σ →
        (∀ A : Matrix (Fin g) (Fin g) ℂ, A ∈ 𝒜 → ∀ i j : Fin g, i ≠ j → A i j = 0) ∧
        (∀ (Y : Matrix (Fin g) (Fin g) ℂ), HasConnectedSupport Y →
          ∀ A : Matrix (Fin g) (Fin g) ℂ, A ∈ 𝒜 → A * Y = Y * A →
            ∃ lam : ℂ, A = lam • (1 : Matrix (Fin g) (Fin g) ℂ)))) ∧
    -- (2) Non-vacuity witness for every `g ≥ 1`
    ((witnessMajorana g)ᵀ = witnessMajorana g ∧
     (witnessMajorana g).det ≠ 0 ∧
     HasConnectedSupport (witnessConnectedMixing g)) ∧
    -- (3) Maximal `32g`-dimensional order-one reduction `A_PS(g) → A_SM(g)`
    (∀ (m : Fin g → ℂ), (∀ α, m α ≠ 0) → ∀ a : Fin g → PatiSalamElem,
      (Work.ConnesOrderOneUnrestrictedAndLorentzBoostGroup.matComm
        (Work.ConnesOrderOneUnrestrictedAndLorentzBoostGroup.matComm
          (diracMajGen m) (piPSGen a))
        (oppAction (piPSGen a)) = 0 ↔
        ∀ α : Fin g, IsStandardModelElem (a α))) ∧
    -- (4) Generation-uniform unimodularity lock `φ = -θ / 3`
    (∀ (θ φ : ℝ) (xL : QuatElem) (x3 : Matrix (Fin 3) (Fin 3) ℂ),
      xL.a + star xL.a = 0 → Matrix.trace x3 = 0 →
      (Matrix.trace (piPSGen (fun _ : Fin g => smLieElem θ φ xL x3)) = 0 ↔ φ = -(θ / 3))) ∧
    -- (5) All eight hypercharges (`ν_R, e_R, ν_L, e_L, u_R, d_R, u_L, d_L`) & chiral anomaly sums
    (∀ (θ : ℝ) (α : Fin g),
      smHyperchargeDiag θ α 0 0 = 0 ∧
      smHyperchargeDiag θ α 1 0 = -2 * (θ : ℂ) * Complex.I ∧
      smHyperchargeDiag θ α 2 0 = -((θ : ℂ) * Complex.I) ∧
      smHyperchargeDiag θ α 3 0 = -((θ : ℂ) * Complex.I) ∧
      (∀ c : Fin 3, smHyperchargeDiag θ α 0 c.succ = (4 / 3 : ℂ) * (θ : ℂ) * Complex.I) ∧
      (∀ c : Fin 3, smHyperchargeDiag θ α 1 c.succ = -(2 / 3 : ℂ) * (θ : ℂ) * Complex.I) ∧
      (∀ c : Fin 3, smHyperchargeDiag θ α 2 c.succ = (1 / 3 : ℂ) * (θ : ℂ) * Complex.I) ∧
      (∀ c : Fin 3, smHyperchargeDiag θ α 3 c.succ = (1 / 3 : ℂ) * (θ : ℂ) * Complex.I) ∧
      (∑ w : Fin 4, ∑ c : Fin 4, smChiralitySign w * smHyperchargeDiag θ α w c = 0) ∧
      (∑ w : Fin 4, ∑ c : Fin 4, smChiralitySign w * (smHyperchargeDiag θ α w c) ^ 3 = 0)) ∧
    -- (6) `Vibe.Gauge` exact integer gravitational-`U(1)_Y` and cubic `U(1)_Y^3` anomaly sums
    ((spin10Gen16.map fun s => s.sixY).sum = 0 ∧
     (spin10Gen16.map fun s => s.sixY ^ 3).sum = 0) := by
  have hConnes := thm_connes_order_one_unrestricted_commutant_rigidity g hg
  exact ⟨hConnes.1, hConnes.2.1, hConnes.2.2.1, hConnes.2.2.2.1, hConnes.2.2.2.2,
    ⟨thm7_anomaly_grav_u1, thm7_anomaly_u1_cubic⟩⟩

/-! ## Section 6: Knabe Gap Bootstrap, Cheeger-Kesten Gap, `D_4` Fourier Isotropy & Mourre Exclusion -/

/-- **Headline Theorem 6 (Knabe Gap Transfer, Coarea-Cheeger, `D_4` Fourier Isotropy & Mourre Virial):**
    Integrates all four spectral and harmonic-analysis theorems of
    `Work.SpectralMourreDispersiveAndKnabeGapTransfer`:
    1. Operator-level Knabe frustration-free spectral-gap bootstrap on periodic chains `ZMod L`
       (`L > n ≥ 2`), proving `H_L^2 ⪰ ((n / (n - 1)) * (γ - 1 / n)) • H_L` and uniform
       positive eigenvalue lower bounds whenever `γ > 1 / n`.
    2. Exact discrete coarea and layer-cake formulas, full zero-mean Cheeger inequality
       `λ_1 ≥ h_G^2 / (2 Δ)`, normalized adjacency bound `ρ ≤ 1 - h_G^2 / (2 Δ^2)`, and the
       abstract `Δ = 24` specialization (`λ ≥ c^2 / 48`, `ρ ≤ 1 - c^2 / 1152`; `Δ = 24` is an
       abstract finite-graph degree hypothesis matching the 24-regular honeycomb rather than
       constructed from `Vibe.CoxeterTransport`).
    3. Exact `D_4` spherical 5-design Fourier dispersion isotropy (`O(a^4)` error
       `≤ (a^4 / 180) ‖k‖^6`, equal-norm spread `≤ (a^4 / 90) ‖k₁‖^6`) contrasted with the
       `ℤ^4` hypercubic `O(a^2)` anisotropy gap `(16 / a^2) sin^4(a / 4) > 0`.
    4. Abstract Mourre virial theorem and positive-commutator eigenvalue exclusion on general
       complex inner product spaces and `Matrix d d ℂ`, the finite-dimensional global strict
       Mourre no-go (`P_I = 1`), and the explicit `2 × 2` local non-spectral (`[P_I, H] ≠ 0`)
       orthogonal-projection Mourre witness (`P_I^2 = P_I`, `P_I ≠ 0`,
       `P_I (i [H, A]) P_I ⪰ 2 P_I`).

    Does not prove: Unbounded Mourre limiting absorption principles or spectral-projector
    (`P_I = E_I(H)`) Mourre estimates on infinite-dimensional Hilbert spaces, non-frustration-free
    interacting Yang-Mills spectral gaps, or explicit construction of a `Δ = 24` finite graph
    from `Vibe.CoxeterTransport`. -/
theorem thm_ccls_knabe_cheeger_d4_fourier_and_mourre_virial :
    -- (1) Operator-level Knabe frustration-free spectral-gap bootstrap
    (∀ {d : Type} [Fintype d] [DecidableEq d]
      {L n : ℕ} [NeZero L], 2 ≤ n → n < L →
      ∀ (P : ZMod L → Matrix d d ℂ),
        (∀ i : ZMod L, P i * P i = P i) →
        (∀ i : ZMod L, (P i).IsHermitian) →
        (∀ i j : ZMod L, j ≠ i - 1 → j ≠ i → j ≠ i + 1 → P i * P j = P j * P i) →
        ∀ (γ : ℝ),
        (∀ i : ZMod L,
          (knabeLocalHamiltonian P n i * knabeLocalHamiltonian P n i -
            γ • knabeLocalHamiltonian P n i).PosSemidef) →
        (((n - 1 : ℕ) : ℝ) •
            (knabeGlobalHamiltonian P * knabeGlobalHamiltonian P - knabeGlobalHamiltonian P) =
          (∑ i : ZMod L, (knabeLocalHamiltonian P n i * knabeLocalHamiltonian P n i -
              knabeLocalHamiltonian P n i)) +
          knabeCommutingRemainder P n) ∧
        (knabeCommutingRemainder P n).PosSemidef ∧
        (knabeGlobalHamiltonian P * knabeGlobalHamiltonian P -
          (((n : ℝ) / ((n : ℝ) - 1)) * (γ - 1 / (n : ℝ))) • knabeGlobalHamiltonian P).PosSemidef ∧
        (∀ (E : ℝ) (ψ : d → ℂ), ψ ≠ 0 → 0 < E →
          knabeGlobalHamiltonian P *ᵥ ψ = (E : ℂ) • ψ →
          ((n : ℝ) / ((n : ℝ) - 1)) * (γ - 1 / (n : ℝ)) ≤ E) ∧
        (1 / (n : ℝ) < γ → 0 < ((n : ℝ) / ((n : ℝ) - 1)) * (γ - 1 / (n : ℝ)))) ∧
    -- (2) Discrete coarea formula and Cheeger-Kesten spectral gap (`Δ = 24`)
    (∀ {V : Type} [Fintype V] [DecidableEq V]
      (adj : V → V → Prop) [DecidableRel adj],
      (∀ u v, adj u v → adj v u) →
      ∀ (hV : 2 ≤ Fintype.card V) (Δ : ℝ), 0 < Δ →
      (∀ v : V, ((Finset.univ.filter (adj v)).card : ℝ) ≤ Δ) →
      (∀ g : V → ℝ, (∀ v, 0 ≤ g v) →
        ∃ (m : ℕ) (t : Fin (m + 1) → ℝ),
          t 0 = 0 ∧ StrictMono t ∧ (∀ v, ∃ j, g v = t j) ∧
          totalVariation adj g =
            ∑ k : Fin m, (t k.succ - t k.castSucc) *
              ((edgeBoundary adj (superlevel g (t k.succ))).card : ℝ) ∧
          (∑ v : V, g v) =
            ∑ k : Fin m, (t k.succ - t k.castSucc) * ((superlevel g (t k.succ)).card : ℝ)) ∧
      (∀ f : V → ℝ, (∀ v, 0 ≤ f v) →
        2 * (Finset.univ.filter fun v => 0 < f v).card ≤ Fintype.card V →
        (cheegerConstant adj hV ^ 2 / (2 * Δ)) * (∑ v : V, (f v) ^ 2) ≤ dirichletEnergy adj f) ∧
      (∀ f : V → ℝ, (∑ v : V, f v) = 0 →
        (cheegerConstant adj hV ^ 2 / (2 * Δ)) * (∑ v : V, (f v) ^ 2) ≤ dirichletEnergy adj f) ∧
      ((∀ (f : V → ℝ) (lam : ℝ), f ≠ 0 → lam ≠ 0 →
          graphLaplacian adj f = (fun u => lam * f u) →
          cheegerConstant adj hV ^ 2 / (2 * Δ) ≤ lam) ∧
       (∀ f : V → ℝ, (∑ v : V, f v) = 0 →
          (∑ u : V, f u * normAdjacency adj Δ f u) ≤
            (1 - cheegerConstant adj hV ^ 2 / (2 * Δ ^ 2)) * (∑ u : V, (f u) ^ 2)) ∧
       (∀ (f : V → ℝ) (ρ : ℝ), f ≠ 0 → (∑ v : V, f v) = 0 →
          normAdjacency adj Δ f = (fun u => ρ * f u) →
          ρ ≤ 1 - cheegerConstant adj hV ^ 2 / (2 * Δ ^ 2))) ∧
      (Δ = 24 → ∀ c : ℝ, 0 < c → c ≤ cheegerConstant adj hV →
        (0 < c ^ 2 / 48) ∧ (1 - c ^ 2 / 1152 < 1) ∧
        (∀ (f : V → ℝ) (lam : ℝ), f ≠ 0 → lam ≠ 0 →
          graphLaplacian adj f = (fun u => lam * f u) → c ^ 2 / 48 ≤ lam) ∧
        (∀ (f : V → ℝ) (ρ : ℝ), f ≠ 0 → (∑ v : V, f v) = 0 →
          normAdjacency adj Δ f = (fun u => ρ * f u) → ρ ≤ 1 - c ^ 2 / 1152))) ∧
    -- (3) Exact `D_4` spherical 5-design `O(a^4)` Fourier isotropy & `ℤ^4` anisotropy obstruction
    ((∀ k : Fin 4 → ℝ, (∑ r : Fin 24, (d4Dot k r) ^ 2) = 12 * euclidNormSq k) ∧
     (∀ k : Fin 4 → ℝ,
       (∑ r : Fin 24, (d4Dot k r) ^ 4) = 12 * (euclidNormSq k) ^ 2 ∧
       (∑ r : Fin 24, (d4Dot k r) ^ 5) = 0) ∧
     (∀ (k : Fin 4 → ℝ) (a : ℝ), 0 < a →
       |d4Dispersion k a - (euclidNormSq k - (a ^ 2 / 12) * (euclidNormSq k) ^ 2)| ≤
         (a ^ 4 / 4320) * (∑ r : Fin 24, (d4Dot k r) ^ 6) ∧
       (a ^ 4 / 4320) * (∑ r : Fin 24, (d4Dot k r) ^ 6) ≤
         (a ^ 4 / 180) * (euclidNormSq k) ^ 3) ∧
     (∀ (k₁ k₂ : Fin 4 → ℝ) (a : ℝ), 0 < a → euclidNormSq k₁ = euclidNormSq k₂ →
       |d4Dispersion k₁ a - d4Dispersion k₂ a| ≤ (a ^ 4 / 90) * (euclidNormSq k₁) ^ 3) ∧
     ((∀ k : Fin 4 → ℝ,
         (∑ i : Fin 8, (z4Dot k i) ^ 2) = 2 * euclidNormSq k ∧
         (∑ i : Fin 8, (z4Dot k i) ^ 4) = 2 * ∑ μ : Fin 4, (k μ) ^ 4) ∧
      (∀ (k : Fin 4 → ℝ) (a : ℝ), 0 < a →
         |z4Dispersion k a - (euclidNormSq k - (a ^ 2 / 12) * ∑ μ : Fin 4, (k μ) ^ 4)| ≤
           (a ^ 4 / 360) * ∑ μ : Fin 4, (k μ) ^ 6)) ∧
     ((euclidNormSq kAxis = 1 ∧ euclidNormSq kDiag = 1) ∧
      ((∑ i : Fin 8, (z4Dot kAxis i) ^ 4) = 2 ∧ (∑ i : Fin 8, (z4Dot kDiag i) ^ 4) = 1 / 2) ∧
      (∀ a : ℝ, 0 < a →
         z4Dispersion kDiag a - z4Dispersion kAxis a = (16 / a ^ 2) * (Real.sin (a / 4)) ^ 4) ∧
      (∀ a : ℝ, 0 < a → a < 4 * Real.pi → z4Dispersion kAxis a < z4Dispersion kDiag a))) ∧
    -- (4) Abstract Mourre virial exclusion, finite-dimensional global no-go & `2 × 2` local witness
    (∀ {ℋ : Type} [NormedAddCommGroup ℋ] [InnerProductSpace ℂ ℋ]
      {d : Type} [Fintype d] [DecidableEq d],
      (∀ (H A P_I : ℋ →ₗ[ℂ] ℋ), H.IsSymmetric → P_I.IsSymmetric →
        (∀ (E : ℂ) (ψ : ℋ), H ψ = E • ψ → inner ℂ ψ (linComm H A ψ) = 0) ∧
        (∀ (α : ℝ), 0 < α →
          (∀ φ : ℋ, α * (inner ℂ φ (P_I φ)).re ≤
            (inner ℂ φ (P_I (Complex.I • linComm H A (P_I φ)))).re) →
          ∀ (E : ℂ) (ψ : ℋ), H ψ = E • ψ → P_I ψ = ψ → ψ = 0)) ∧
      (∀ (H A : Matrix d d ℂ), H.IsHermitian → A.IsHermitian →
        (Complex.I • Work.SpectralMourreDispersiveAndKnabeGapTransfer.matComm H A).IsHermitian) ∧
      (∀ (H A : Matrix d d ℂ), H.IsHermitian →
        ∀ (E : ℂ) (ψ : d → ℂ), H *ᵥ ψ = E • ψ →
          vecInner ψ (Work.SpectralMourreDispersiveAndKnabeGapTransfer.matComm H A *ᵥ ψ) = 0 ∧
          vecInner ψ ((Complex.I •
            Work.SpectralMourreDispersiveAndKnabeGapTransfer.matComm H A) *ᵥ ψ) = 0) ∧
      (∀ (H A P_I : Matrix d d ℂ), H.IsHermitian → P_I.IsHermitian →
        ∀ (α : ℝ), 0 < α →
          (P_I * (Complex.I • Work.SpectralMourreDispersiveAndKnabeGapTransfer.matComm H A) * P_I -
            α • P_I).PosSemidef →
          ∀ (E : ℂ) (ψ : d → ℂ), H *ᵥ ψ = E • ψ → P_I *ᵥ ψ = ψ → ψ = 0) ∧
      ((Nonempty d → ∀ (H A : Matrix d d ℂ) (α : ℝ), H.IsHermitian → 0 < α →
          ¬ (Complex.I • Work.SpectralMourreDispersiveAndKnabeGapTransfer.matComm H A -
              α • (1 : Matrix d d ℂ)).PosSemidef) ∧
       (∃ (H A P_I : Matrix (Fin 2) (Fin 2) ℂ),
          H.IsHermitian ∧ A.IsHermitian ∧ P_I.IsHermitian ∧
          P_I * P_I = P_I ∧ P_I ≠ 0 ∧
          (P_I * (Complex.I • Work.SpectralMourreDispersiveAndKnabeGapTransfer.matComm H A) * P_I -
            (2 : ℝ) • P_I).PosSemidef))) := by
  refine ⟨?_, ?_, thm_d4_exact_fourier_o4_isotropy_and_z4_anisotropy_obstruction, ?_⟩
  · intro d _ _ L n _ hn hLn P hProj hHerm hComm γ hLocal
    exact thm_operator_knabe_frustration_free_spectral_gap_bootstrap
      hn hLn P hProj hHerm hComm γ hLocal
  · intro V _ _ adj _ hSymm hV Δ hΔ hDeg
    exact thm_discrete_coarea_cheeger_kesten_spectral_gap adj hSymm hV Δ hΔ hDeg
  · intro ℋ _ _ d _ _
    exact thm_positive_commutator_mourre_virial_exclusion

end CliffordConnesLorentzAndSpectralGapBridge
end Vibe

end
