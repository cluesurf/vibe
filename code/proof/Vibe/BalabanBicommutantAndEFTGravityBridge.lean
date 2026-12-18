module

public import Vibe.TernaryHypercube24CellIsotropyAndSpectrum
public import Work.BalabanD4CovariantGreenFunctionAndTomboulisDecimation
public import Work.CayleyTransformVonNeumannBicommutantAndEFTGravityCutoff

import Mathlib.Tactic.Group
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum

/-!
# Vibe Theory: Balaban `D₄` Covariant Blocking, Combes-Thomas Decay, Cayley/Bicommutant, and `D₄` Planck EFT Gravity Bridge

Scope: Five constructive headline theorems bridging `Work.BalabanD4CovariantGreenFunctionAndTomboulisDecimation`
and `Work.CayleyTransformVonNeumannBicommutantAndEFTGravityCutoff` alongside
`Vibe.TernaryHypercube24CellIsotropyAndSpectrum`:
1. `thm_bbeg_d4_balaban_covariant_averaging_and_combes_thomas_decay`: Balaban `D₄` covariant
   block-averaging gauge equivariance, norm contractions, orthogonal block projection, complete
   16-site `D₄ / 2 D₄` coset partition (with full surjectivity onto `D₄`), and Combes-Thomas
   gauge-uniform exponential Green-function decay.
2. `thm_bbeg_fluctuation_determinant_and_tomboulis_decimation_transfer`: General finite-dimensional
   small-field Hermitian fluctuation-Hessian Ostrowski stability, determinant sandwich, and
   `log det` quadratic remainder control, plus conditional Tomboulis reflection-positive
   multi-scale block-decimation gap transfer with a concrete 2-state sharpness witness.
3. `thm_bbeg_unbounded_cayley_transform_and_von_neumann_bicommutant`: Unbounded Stone generator
   unitary Cayley transform `V = (H - i I)(H + i I)⁻¹` and inverse reconstruction on arbitrary
   complex Hilbert spaces, plus the full diagonal-amplification von Neumann Double Commutant
   Theorem `M'' = M ↔ IsSOTClosed M`.
4. `thm_bbeg_rindler_boost_geometry_and_d4_planck_eft_gravity_cutoff`: Classical Lorentzian and
   complexified-boost Rindler wedge geometry (Wick rotation, `2π`-periodicity, backward tube,
   geometric Unruh period) and 4D Einstein-Hilbert power-counting non-renormalizability contrasted
   with fixed-Planck-cutoff `D₄` `O((E / M_Pl)⁴)` EFT suppression (conditional on `|c_L| ≤ C`),
   paired with Vibe's unique single-shell 4th-order `SO(4)` isotropy of `shell 2`.
5. `thm_bbeg_master_scope_boundary`: Unified Tier-A/Tier-B invariant bundle paired with Vibe's
   24-cell single-shell isotropy and explicit Tier-C open-frontier flags.

Does not prove: Unconditional continuum 4D `SU(N)` Yang-Mills crossover or Clay mass gap (or
derivation of Tomboulis decimation hypotheses from a 4D Wilson/Migdal-Kadanoff kernel), the
spectral-measure theorem for `H` or Kaplansky unit-ball density, any QFT operator-algebraic
derivation of Bisognano-Wichmann (`Δ^{it} = U(Λ(-2π t))`, `J = Θ R_1(π)`, or quantum Unruh KMS),
exclusion of on-shell gravity cancellations or derivation of uniform Wilson-coefficient boundedness
`|c_L| ≤ C`, or a non-perturbative quantum gravity path-integral measure over 4-geometries.
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace BalabanBicommutantAndEFTGravityBridge

open Filter Set Topology Matrix
open scoped BigOperators Matrix Matrix.Norms.Frobenius ComplexConjugate
open Work.OsterwalderSchraderReconstructionAndBalabanCoercivity
open Work.BalabanD4CovariantGreenFunctionAndTomboulisDecimation
open Work.InfiniteDimStoneVonNeumannTomitaTypeIIIAndPetz
open Work.SpectralMourreDispersiveAndKnabeGapTransfer
open Work.ReggeCurvatureContinuumLimitAndNonAbelianBianchi
open Work.CayleyTransformVonNeumannBicommutantAndEFTGravityCutoff
open Vibe.TernaryHypercube24CellIsotropyAndSpectrum

/-! ## Section 1: Balaban `D₄` Covariant Block-Averaging & Combes-Thomas Green Decay -/

private lemma gaugeTransform_reversible_local {V : Type} {N : ℕ}
    (g : UnitaryGaugeTransform V N) (U : UnitaryLinkField V N)
    (hU : ReversibleUnitaryLinkField U) :
    ReversibleUnitaryLinkField (gaugeTransformUnitaryLink g U) := by
  intro x y
  unfold gaugeTransformUnitaryLink
  rw [hU x y]
  group

/-- **Headline Theorem 1 (Balaban `D₄` Covariant Block-Averaging & Combes-Thomas Green Decay):**
    Scope: Bridges Theorems 1 and 2 of `Work.BalabanD4CovariantGreenFunctionAndTomboulisDecimation`:
    1. For every finite block-averaging kernel `K : BlockAveragingKernel V C`, color rank `N`,
       unitary link field `U`, local gauge transformation `g`, and lattice fields `φ, η, ψ`:
       - exact local gauge equivariance of `Q_U`, `Q_U^*`, and `P_U = Q_U^* Q_U`;
       - volume-weighted `L²` and unweighted `ℓ²` norm contractions;
       - exact reduction to constant block averaging at trivial gauge `U = 1`;
       - exact adjointness, right-invertibility `Q_U Q_U^* = I`, self-adjointness, positivity,
         idempotence, orthogonality, and Pythagorean splitting of `P_U`;
       - concrete complete 16-site `b = 2` `D₄ / 2 D₄` coset block realization, including
         membership in `D₄`, distinctness, full `D₄ / 2 D₄` surjectivity onto every `v ∈ D₄`,
         length-`≤ 2` `D₄` root-step routing paths, and uniform block volume `|B_y| = 16`.
    2. For every finite weighted lattice graph `G`, color rank `N`, reversible unitary link field
       `U`, graph-edge `1`-Lipschitz distance `D`, and mass squared `mSq > 0`:
       - Hermiticity, Dirichlet energy representation, non-negativity of `-Δ_U`, and strict
         coercivity `mSq ‖φ‖² ≤ Re ⟨φ, (-Δ_U + mSq) φ⟩`;
       - exact two-sided linear invertibility and `mSq⁻¹` norm bound of `G_U = (-Δ_U + mSq)⁻¹`;
       - positive gauge-uniform Combes-Thomas rate `α_* = combesThomasRate mSq G.maxDegree > 0`,
         exponential tilt decay for every `α ≥ 0` with `(cosh α - 1) Δ_max ≤ mSq / 2`, and
         instantiated vector and matrix-entry decay bounds;
       - exact local gauge covariance `G_{g U}(x, y) = g(x) G_U(x, y) g(y)ᴴ`.

    Does not prove: Non-Abelian Balaban small-field gauge-fixing of group-valued block-averaged
    links `Q_U(U) ∈ U(N)`, Faddeev-Popov determinant bounds for nonlinear covariant link averaging,
    infinite-volume weak-limit uniqueness of `G_U` on non-compact graphs, massless (`m² = 0`)
    algebraic decay bounds, or multi-step renormalization-group stability across strong coupling
    `g ~ O(1)`. -/
theorem thm_bbeg_d4_balaban_covariant_averaging_and_combes_thomas_decay :
    -- (1) Balaban `D₄` covariant block-averaging, gauge equivariance, projection & complete `D₄ / 2 D₄` cosets
    ((∀ (V C : Type) [Fintype V] [DecidableEq V] [Fintype C] [DecidableEq C]
        (K : BlockAveragingKernel V C) (N : ℕ)
        (U : UnitaryLinkField V N) (g : UnitaryGaugeTransform V N)
        (φ η : V → Fin N → ℂ) (ψ : C → Fin N → ℂ),
        (covariantBlockAvg K (gaugeTransformUnitaryLink g U) (gaugeActField g φ) =
            gaugeActField (coarseGaugeTransform K g) (covariantBlockAvg K U φ) ∧
          covariantBlockAdjoint K (gaugeTransformUnitaryLink g U)
              (gaugeActField (coarseGaugeTransform K g) ψ) =
            gaugeActField g (covariantBlockAdjoint K U ψ) ∧
          covariantBlockProj K (gaugeTransformUnitaryLink g U) (gaugeActField g φ) =
            gaugeActField g (covariantBlockProj K U φ)) ∧
        (weightedFieldNorm K.blockCard (covariantBlockAvg K U φ) ≤ fieldNorm φ ∧
          fieldNorm (covariantBlockAvg K U φ) ≤ fieldNorm φ ∧
          fieldNorm (covariantBlockProj K U φ) ≤ fieldNorm φ) ∧
        ((∀ y : C,
            covariantBlockAvg K (trivialUnitaryLinkField V N) φ y =
              (((K.blockCard y)⁻¹ : ℝ) : ℂ) • ∑ x ∈ K.blockSites y, φ x) ∧
          (∀ c : C → Fin N → ℂ,
            covariantBlockAvg K (trivialUnitaryLinkField V N) (fun x => c (K.blockOf x)) = c ∧
            covariantBlockProj K (trivialUnitaryLinkField V N) (fun x => c (K.blockOf x)) =
              fun x => c (K.blockOf x))) ∧
        (weightedFieldInner K.blockCard ψ (covariantBlockAvg K U φ) =
            fieldInner (covariantBlockAdjoint K U ψ) φ ∧
          covariantBlockAvg K U (covariantBlockAdjoint K U ψ) = ψ ∧
          fieldInner φ (covariantBlockProj K U η) =
            weightedFieldInner K.blockCard (covariantBlockAvg K U φ) (covariantBlockAvg K U η) ∧
          fieldInner φ (covariantBlockProj K U η) = fieldInner (covariantBlockProj K U φ) η ∧
          (fieldInner φ (covariantBlockProj K U φ)).re =
            weightedFieldNormSq K.blockCard (covariantBlockAvg K U φ) ∧
          0 ≤ (fieldInner φ (covariantBlockProj K U φ)).re ∧
          covariantBlockProj K U (covariantBlockProj K U φ) = covariantBlockProj K U φ ∧
          fieldInner (covariantBlockProj K U φ) (η - covariantBlockProj K U η) = 0 ∧
          fieldNormSq φ =
            fieldNormSq (covariantBlockProj K U φ) +
              fieldNormSq (φ - covariantBlockProj K U φ))) ∧
      ((∀ r : Fin 16, isInD4 (d4CosetRep r)) ∧
        (∀ r₁ r₂ : Fin 16, r₁ ≠ r₂ → ¬ sameD4DoubledCoset (d4CosetRep r₁) (d4CosetRep r₂)) ∧
        (∀ v : D4Vec, isInD4 v → ∃ r : Fin 16, sameD4DoubledCoset v (d4CosetRep r)) ∧
        (∀ r : Fin 16, isD4RootStepPath 0 (d4CosetPath r) ∧ (d4CosetPath r).length ≤ 2) ∧
        (∀ (C : Type) [Fintype C] [DecidableEq C] (y : C),
          ((d4BlockKernel C).blockSites y).card = 16))) ∧
    -- (2) Combes-Thomas covariant Laplacian coercivity, exponential Green decay & gauge covariance
    (∀ (V : Type) [Fintype V] [DecidableEq V] (G : WeightedLatticeGraph V)
      (N : ℕ) (U : UnitaryLinkField V N) (hU : ReversibleUnitaryLinkField U)
      (D : GraphLipschitzDistance G) (mSq : ℝ) (hm : 0 < mSq),
      ((∀ φ ψ : V → Fin N → ℂ,
          fieldInner φ (covariantLaplacian G U ψ) = fieldInner (covariantLaplacian G U φ) ψ) ∧
        (∀ φ : V → Fin N → ℂ,
          (fieldInner φ (covariantLaplacian G U φ)).re =
            (1 / 2 : ℝ) * ∑ x : V, ∑ y : V,
              G.weight x y * fiberNormSq (φ x - (U x y : Matrix (Fin N) (Fin N) ℂ) *ᵥ φ y)) ∧
        (∀ φ : V → Fin N → ℂ, 0 ≤ (fieldInner φ (covariantLaplacian G U φ)).re) ∧
        (∀ φ : V → Fin N → ℂ,
          mSq * fieldNormSq φ ≤ (fieldInner φ (covariantMassiveOp G U mSq φ)).re)) ∧
      ((∀ φ : V → Fin N → ℂ,
          covariantMassiveOp G U mSq (covariantGreenOp G U hU hm φ) = φ ∧
          covariantGreenOp G U hU hm (covariantMassiveOp G U mSq φ) = φ) ∧
        (∀ φ : V → Fin N → ℂ,
          fieldNorm (covariantGreenOp G U hU hm φ) ≤ (1 / mSq) * fieldNorm φ)) ∧
      (0 < combesThomasRate mSq G.maxDegree ∧
        (∀ α : ℝ, 0 ≤ α → (Real.cosh α - 1) * G.maxDegree ≤ mSq / 2 →
          ∀ (x y : V) (v : Fin N → ℂ),
            fiberNorm (covariantGreenBlock G U hU hm x y *ᵥ v) ≤
              (2 / mSq) * Real.exp (-α * D.dist x y) * fiberNorm v) ∧
        (∀ (x y : V) (v : Fin N → ℂ),
          fiberNorm (covariantGreenBlock G U hU hm x y *ᵥ v) ≤
            (2 / mSq) * Real.exp (-combesThomasRate mSq G.maxDegree * D.dist x y) * fiberNorm v) ∧
        (∀ (x y : V) (a b : Fin N),
          ‖covariantGreenBlock G U hU hm x y a b‖ ≤
            (2 / mSq) * Real.exp (-combesThomasRate mSq G.maxDegree * D.dist x y))) ∧
      (∀ g : UnitaryGaugeTransform V N,
        ReversibleUnitaryLinkField (gaugeTransformUnitaryLink g U) ∧
        ∀ (hRevG : ReversibleUnitaryLinkField (gaugeTransformUnitaryLink g U)) (x y : V),
          covariantGreenBlock G (gaugeTransformUnitaryLink g U) hRevG hm x y =
            (g x : Matrix (Fin N) (Fin N) ℂ) * covariantGreenBlock G U hU hm x y *
              (g y : Matrix (Fin N) (Fin N) ℂ)ᴴ)) := by
  refine ⟨⟨?_, ?_⟩, ?_⟩
  · intro V C _ _ _ _ K N U g φ η ψ
    have hAvg := thm_d4_covariant_block_averaging_and_gauge_equivariance K N U g φ η ψ
    exact ⟨hAvg.1, hAvg.2.1, hAvg.2.2.1, hAvg.2.2.2.1⟩
  · have hCoset :=
      (thm_d4_covariant_block_averaging_and_gauge_equivariance (d4BlockKernel Unit) 0
        (fun _ _ => 1) (fun _ => 1) (fun _ => Fin.elim0) (fun _ => Fin.elim0)
        (fun _ => Fin.elim0)).2.2.2.2
    refine ⟨hCoset.1, hCoset.2.1, hCoset.2.2.1, hCoset.2.2.2.1, ?_⟩
    intro C _ _ y
    exact (thm_d4_covariant_block_averaging_and_gauge_equivariance (d4BlockKernel C) 0
      (fun _ _ => 1) (fun _ => 1) (fun _ => Fin.elim0) (fun _ => Fin.elim0)
      (fun _ => Fin.elim0)).2.2.2.2.2.2.2.2 y
  · intro V _ _ G N U hU D mSq hm
    have hCT := thm_combes_thomas_covariant_laplacian_exponential_green_decay G N U hU D hm
    refine ⟨hCT.1, hCT.2.1, hCT.2.2.1, ?_⟩
    intro g
    refine ⟨gaugeTransform_reversible_local g U hU, ?_⟩
    intro hRevG x y
    exact hCT.2.2.2 g x y

/-! ## Section 2: Small-Field Fluctuation Determinants & Tomboulis Block Decimation Transfer -/

/-- Private zero-form seed tower used solely inside the proof of Headline Theorem 2 to instantiate
    the base parameters of `Work.thm_tomboulis_reflection_positive_block_decimation_gap_transfer`
    so its unconditional `tomboulisGapStep` monotonicity and 2-state sharpness clauses are exposed
    at top level without vacuous universal binders. -/
private def seedTomboulisTower : TomboulisDecimationTower where
  space _ := Fin 1 → ℂ
  addCommGroup _ := inferInstance
  module _ := inferInstance
  centered _ := ⊥
  baseForm :=
    { form := fun _ _ => 0
      self_re_nonneg := fun _ => le_rfl
      self_im_zero := fun _ => rfl
      conj_symm := fun _ _ => by simp
      add_left := fun _ _ _ => by simp
      smul_left := fun _ _ _ => by simp
      add_right := fun _ _ _ => by simp
      smul_right := fun _ _ _ => by simp }
  branch _ := Unit
  branchFintype _ := inferInstance
  weight _ _ := 1
  weight_nonneg _ _ := zero_le_one
  pullback _ _ := LinearMap.id
  pullback_centered _ _ _ hf := hf
  blockFactor _ := 2
  blockFactor_pos _ := by omega
  overlap _ := 1 / 2
  overlap_pos _ := by norm_num
  overlap_lt_one _ := by norm_num

private lemma seedTomboulisTower_form_zero (k : ℕ) (f g : seedTomboulisTower.space k) :
    (towerForm seedTomboulisTower k).form f g = 0 := by
  induction k with
  | zero => rfl
  | succ m ih =>
    change ∑ _i : Unit, ((1 : ℝ) : ℂ) * (towerForm seedTomboulisTower m).form f g = 0
    simp
    exact ih f g

private def seedTomboulisFamily : TomboulisTransferFamily seedTomboulisTower where
  semigroup k :=
    { step := fun _ => LinearMap.id
      step_zero := rfl
      step_add := fun _ _ => rfl
      step_symm := fun _ f g => by
        rw [seedTomboulisTower_form_zero, seedTomboulisTower_form_zero] }
  centered_invariant _ _ _ hf := hf
  step_one_nonneg k f _ := by
    rw [seedTomboulisTower_form_zero]
    rfl
  decimation_transfer_le k f _ := by
    change ((towerForm seedTomboulisTower (k + 1)).form f f).re ≤
      (1 - (1 / 2 : ℝ)) * ((towerForm seedTomboulisTower (k + 1)).form f f).re +
        (1 / 2 : ℝ) * ∑ _i : Unit, (1 : ℝ) *
          ((towerForm seedTomboulisTower k).form f f).re
    rw [seedTomboulisTower_form_zero (k + 1) f f, seedTomboulisTower_form_zero k f f]
    simp

/-- **Headline Theorem 2 (Small-Field Fluctuation Determinant Bounds & Tomboulis Decimation Transfer):**
    Scope: Bridges Theorems 3 and 4 of `Work.BalabanD4CovariantGreenFunctionAndTomboulisDecimation`:
    1. General finite-dimensional Hermitian positive-definite fluctuation-Hessian bounds for
       `H = H₀ + δH` (`H₀ ≥ c₀ I`, `‖δH‖_op ≤ ε c₀`, `0 ≤ ε < 1`):
       - two-sided Loewner quadratic-form bounds and strict coercivity `(1 - ε) c₀ I ≤ H`;
       - eigenvalue lower bounds, normalized fluctuation spectrum `|λ_j(H₀^{-1/2} δH H₀^{-1/2})| ≤ ε`,
         and Ostrowski ordered eigenvalue ratio stability;
       - exact two-sided spectral inverse identities `H₀ * H₀⁻¹ = 1` and `H₀⁻¹ * H₀ = 1`,
         determinant positivity, and two-sided determinant sandwich
         `(1 - ε)^d det H₀ ≤ det H ≤ (1 + ε)^d det H₀`;
       - sharp `log det(I + B) - Tr(B)` quadratic remainder control for `‖B‖_op ≤ 1 / 2` and
         Hessian fluctuation expansion
         `|log det H - log det H₀ - Tr(H₀⁻¹ δH)| ≤ ‖H₀^{-1/2} δH H₀^{-1/2}‖_F² ≤ c₀⁻² ‖δH‖_F²`
         when `ε ≤ 1 / 2`.
    2. Conditional Tomboulis reflection-positive multi-scale block-decimation gap transfer, split
       at top level into three explicit clauses:
       - given any `TomboulisDecimationTower` `tower`, compatible `TomboulisTransferFamily tower`
         `family` satisfying per-scale 1-step positivity (`step_one_nonneg`) and the single-step
         block-overlap transfer inequality (`decimation_transfer_le`), and initial gap `γ₀ > 0`:
         preservation of OS reflection positivity at every scale `k`, strict positive renormalized
         gap `γ k > 0`, elementary lower bound `η_k (1 - exp(-b_k γ_k)) ≤ γ (k + 1)`, 1-step
         transfer contraction, Hamiltonian spectral gap inequality, and `n`-step diagonal and
         off-diagonal connected exponential clustering;
       - unconditional monotonicity of `tomboulisGapStep` in `η` and exact scale-preserving limit
         `tomboulisGapStep b 1 γ' = b * γ'`;
       - unconditional non-vacuous concrete 2-state sharpness model satisfying the universal
         `k = 0` base-gap inequality and achieving equality in the renormalized gap recursion at
         every scale `k`.

    Does not prove: Non-Gaussian cubic/quartic remainder integration in the full 4D Wilson gauge
    effective action, infinite-volume determinant renormalization counterterms, large-field regions
    where `‖δH‖_op ≥ c₀`, derivation of the conditional `TomboulisTransferFamily` hypotheses
    (`decimation_transfer_le`, `step_one_nonneg`, or explicit `η_k > 0`) from a concrete 4D `SU(N)`
    Wilson or Migdal-Kadanoff plaquette decimation kernel, absence of a bulk phase transition across
    `g ~ O(1)`, or uniform `k → ∞` physical-scale mass-gap stability
    `inf_k (γ_k / (a₀ ∏_{j < k} b_j)) > 0` across intermediate coupling `g ~ O(1)` (which remains
    the open Clay Millennium Yang-Mills Mass Gap Problem). -/
theorem thm_bbeg_fluctuation_determinant_and_tomboulis_decimation_transfer :
    -- (1) Small-field fluctuation Hessian stability, Ostrowski bounds, det sandwich & `log det` control
    (∀ (d : ℕ) (H₀ δH : Matrix (Fin d) (Fin d) ℂ)
      (hH₀ : H₀.IsHermitian) (hδH : δH.IsHermitian)
      (c₀ ε : ℝ), 0 < c₀ → 0 ≤ ε → ε < 1 →
      (∀ v : Fin d → ℂ, c₀ * fiberNormSq v ≤ (fiberInner v (H₀ *ᵥ v)).re) →
      (∀ v : Fin d → ℂ, fiberNorm (δH *ᵥ v) ≤ ε * c₀ * fiberNorm v) →
      let H : Matrix (Fin d) (Fin d) ℂ := H₀ + δH
      let hH : H.IsHermitian := hH₀.add hδH
      let A : Matrix (Fin d) (Fin d) ℂ :=
        hermitianInvSqrt H₀ hH₀ * δH * hermitianInvSqrt H₀ hH₀
      ((∀ v : Fin d → ℂ,
          |(fiberInner v (δH *ᵥ v)).re| ≤ ε * c₀ * fiberNormSq v ∧
          (1 - ε) * (fiberInner v (H₀ *ᵥ v)).re ≤ (fiberInner v (H *ᵥ v)).re ∧
          (fiberInner v (H *ᵥ v)).re ≤ (1 + ε) * (fiberInner v (H₀ *ᵥ v)).re ∧
          (1 - ε) * c₀ * fiberNormSq v ≤ (fiberInner v (H *ᵥ v)).re)) ∧
      ((∀ j : Fin d, c₀ ≤ hH₀.eigenvalues j) ∧
        (∀ j : Fin d, (1 - ε) * c₀ ≤ hH.eigenvalues j) ∧
        (∃ hA : A.IsHermitian, ∀ j : Fin d, |hA.eigenvalues j| ≤ ε) ∧
        (∃ σ₀ : Equiv.Perm (Fin d), Monotone (hH₀.eigenvalues ∘ σ₀)) ∧
        (∃ σ : Equiv.Perm (Fin d), Monotone (hH.eigenvalues ∘ σ)) ∧
        (∀ σ₀ σ : Equiv.Perm (Fin d),
          Monotone (hH₀.eigenvalues ∘ σ₀) → Monotone (hH.eigenvalues ∘ σ) →
          ∀ k : Fin d,
            (1 - ε) * hH₀.eigenvalues (σ₀ k) ≤ hH.eigenvalues (σ k) ∧
            hH.eigenvalues (σ k) ≤ (1 + ε) * hH₀.eigenvalues (σ₀ k))) ∧
      (H₀ * hermitianInv H₀ hH₀ = 1 ∧ hermitianInv H₀ hH₀ * H₀ = 1 ∧
        H₀.det.im = 0 ∧ 0 < H₀.det.re ∧ H.det.im = 0 ∧ 0 < H.det.re ∧
        (1 - ε) ^ d * H₀.det.re ≤ H.det.re ∧ H.det.re ≤ (1 + ε) ^ d * H₀.det.re) ∧
      ((∀ (B : Matrix (Fin d) (Fin d) ℂ) (_hB : B.IsHermitian),
          (∀ v : Fin d → ℂ, fiberNorm (B *ᵥ v) ≤ (1 / 2 : ℝ) * fiberNorm v) →
          (1 + B).det.im = 0 ∧ 0 < (1 + B).det.re ∧
          -frobeniusNormSq B ≤ Real.log ((1 + B).det.re) - (B.trace).re ∧
          Real.log ((1 + B).det.re) - (B.trace).re ≤ 0 ∧
          |Real.log ((1 + B).det.re) - (B.trace).re| ≤ frobeniusNormSq B) ∧
        (ε ≤ 1 / 2 →
          |Real.log (H.det.re) - Real.log (H₀.det.re) - ((hermitianInv H₀ hH₀ * δH).trace).re| ≤
            frobeniusNormSq A ∧
          frobeniusNormSq A ≤ c₀⁻¹ ^ 2 * frobeniusNormSq δH ∧
          |Real.log (H.det.re) - Real.log (H₀.det.re) - ((hermitianInv H₀ hH₀ * δH).trace).re| ≤
            c₀⁻¹ ^ 2 * frobeniusNormSq δH))) ∧
    -- (2) Conditional Tomboulis gap transfer, unconditional gap-step laws & unconditional 2-state sharpness witness
    ((∀ (tower : TomboulisDecimationTower) (family : TomboulisTransferFamily tower)
        (γ₀ : ℝ), 0 < γ₀ →
        (∀ f : tower.space 0, f ∈ tower.centered 0 →
          ((towerForm tower 0).form f ((family.semigroup 0).step 1 f)).re ≤
            Real.exp (-γ₀) * ((towerForm tower 0).form f f).re) →
        let γ : ℕ → ℝ := tomboulisRenormalizedGap tower.blockFactor tower.overlap γ₀
        (∀ (k : ℕ) (f : tower.space k),
          0 ≤ ((towerForm tower k).form f f).re ∧ ((towerForm tower k).form f f).im = 0) ∧
        (∀ k : ℕ,
          0 < γ k ∧
          tower.overlap k * (1 - Real.exp (-(tower.blockFactor k : ℝ) * γ k)) ≤ γ (k + 1) ∧
          (∀ f : tower.space k, f ∈ tower.centered k →
            ((towerForm tower k).form f ((family.semigroup k).step 1 f)).re ≤
              Real.exp (-γ k) * ((towerForm tower k).form f f).re) ∧
          (∀ f : tower.space k, f ∈ tower.centered k →
            (1 - Real.exp (-γ k)) * ((towerForm tower k).form f f).re ≤
              ((towerForm tower k).form f f -
                (towerForm tower k).form f ((family.semigroup k).step 1 f)).re) ∧
          (∀ (n : ℕ) (f : tower.space k), f ∈ tower.centered k →
            0 ≤ ((towerForm tower k).form f ((family.semigroup k).step n f)).re ∧
            ((towerForm tower k).form f ((family.semigroup k).step n f)).re ≤
              Real.exp (-(n : ℝ) * γ k) * ((towerForm tower k).form f f).re) ∧
          (∀ (n : ℕ) (f g : tower.space k), f ∈ tower.centered k → g ∈ tower.centered k →
            ‖(towerForm tower k).form f ((family.semigroup k).step n g)‖ ≤
              Real.exp (-(n : ℝ) * γ k) *
                Real.sqrt (((towerForm tower k).form f f).re *
                  ((towerForm tower k).form g g).re)))) ∧
      ((∀ (b : ℕ), 1 ≤ b → ∀ (η₁ η₂ γ' : ℝ),
          0 < η₁ → η₁ ≤ η₂ → η₂ ≤ 1 → 0 < γ' →
          tomboulisGapStep b η₁ γ' ≤ tomboulisGapStep b η₂ γ') ∧
        (∀ (b : ℕ) (γ' : ℝ), tomboulisGapStep b 1 γ' = (b : ℝ) * γ')) ∧
      (∀ (γInit : ℝ), 0 < γInit → ∀ (η : ℕ → ℝ),
          (∀ k, 0 < η k) → (∀ k, η k < 1) →
        ∃ (T : TomboulisDecimationTower) (F : TomboulisTransferFamily T),
          (∀ k, T.blockFactor k = 2 ∧ T.overlap k = η k) ∧
          (∀ f : T.space 0, f ∈ T.centered 0 →
            ((towerForm T 0).form f ((F.semigroup 0).step 1 f)).re ≤
              Real.exp (-γInit) * ((towerForm T 0).form f f).re) ∧
          ∀ k, ∃ e : T.space k, e ∈ T.centered k ∧ ((towerForm T k).form e e).re = 1 ∧
            ((towerForm T k).form e ((F.semigroup k).step 1 e)).re =
              Real.exp (-tomboulisRenormalizedGap T.blockFactor T.overlap γInit k) *
                ((towerForm T k).form e e).re)) := by
  have hSeedBase : ∀ f : seedTomboulisTower.space 0, f ∈ seedTomboulisTower.centered 0 →
      ((towerForm seedTomboulisTower 0).form f
        ((seedTomboulisFamily.semigroup 0).step 1 f)).re ≤
        Real.exp (-1) * ((towerForm seedTomboulisTower 0).form f f).re := by
    intro f _
    simp [seedTomboulisTower_form_zero]
  have hSeed :=
    thm_tomboulis_reflection_positive_block_decimation_gap_transfer
      seedTomboulisTower seedTomboulisFamily one_pos hSeedBase
  refine ⟨?_, ⟨?_, hSeed.2.2.1, hSeed.2.2.2⟩⟩
  · intro d H₀ δH hH₀ hδH c₀ ε hc₀ hε0 hε1 hCoer hSmall
    have hDet := thm_nonabelian_small_field_fluctuation_determinant_bounds
      d H₀ δH hH₀ hδH hc₀ hε0 hε1 hCoer hSmall
    refine ⟨hDet.1, ?_, hDet.2.2.1, hDet.2.2.2⟩
    refine ⟨hDet.2.1.1, hDet.2.1.2.1, ⟨?_, hDet.2.1.2.2.1⟩, hDet.2.1.2.2.2⟩
    unfold Matrix.IsHermitian
    have hInvSqH : (hermitianInvSqrt H₀ hH₀).IsHermitian := by
      unfold hermitianInvSqrt Matrix.IsHermitian
      rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose,
        Matrix.diagonal_conjTranspose, Matrix.mul_assoc]
      congr 2
      ext i j
      by_cases hij : i = j <;> simp [hij]
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, hInvSqH.eq, hδH.eq, ← Matrix.mul_assoc]
  · intro tower family γ₀ hγ₀ hBaseGap
    have hT := thm_tomboulis_reflection_positive_block_decimation_gap_transfer
      tower family hγ₀ hBaseGap
    exact ⟨hT.1, hT.2.1⟩

/-! ## Section 3: Unbounded Stone Cayley Transform & von Neumann Double Commutant Theorem -/

/-- **Headline Theorem 3 (Unbounded Stone Cayley Transform & von Neumann Bicommutant Theorem):**
    Scope: Bridges Theorems 1 and 2 of
    `Work.CayleyTransformVonNeumannBicommutantAndEFTGravityCutoff`:
    1. For an arbitrary complex Hilbert space `ℋ` and any strongly continuous one-parameter unitary
       group `U : ℝ → (ℋ ≃ₗᵢ[ℂ] ℋ)`:
       - exact Pythagorean norm identities `‖(H ± i I) ψ‖² = ‖H ψ‖² + ‖ψ‖²` on `IsStoneGen U`;
       - explicit Bochner-integral Cayley transform `V = I - 2 R_-(1) = (H - i I)(H + i I)⁻¹` and
         inverse `V.symm = I - 2 R_+(1) = (H + i I)(H - i I)⁻¹` as a surjective unitary linear
         isometric equivalence `V : ℋ ≃ₗᵢ[ℂ] ℋ` commuting with `U(t)`;
       - `1` is not an eigenvalue of `V` (`V η = η → η = 0`);
       - dense domain characterization `stoneDomain U = Set.range (I - V)` and unique inverse
         reconstruction `H ψ = i (I + V)(I - V)⁻¹ ψ`.
    2. For an arbitrary complex Hilbert space `ℋ` and any unital `*-subalgebra`
       `M : StarSubalgebra ℂ (ℋ →L[ℂ] ℋ)`:
       - `M ⊆ M''` and `M''' = M'`;
       - invariant closed-subspace orthogonal-projection commutation `K.starProjection ∈ M'`;
       - closed cyclic subspace `K_x = cyclicClosedSubspace M x` invariance, projection membership,
         and `T x ∈ K_x` for every `T ∈ M''`;
       - full finite-tuple strong-operator-topology density via diagonal amplification on `ℋ^n`;
       - SOT-closedness of `M''` and exact biconditional `M'' = M ↔ IsSOTClosed M`.

    Does not prove: The spectral-measure / projection-valued measure representation of `H` or Borel
    functional calculus from the Cayley transform `V`, Kaplansky unit-ball SOT density or
    WOT-vs-SOT coincidence beyond the strong-operator-topology bicommutant theorem, or an
    interacting 4D Haag-Kastler Type `III_1` local quantum field net. -/
theorem thm_bbeg_unbounded_cayley_transform_and_von_neumann_bicommutant :
    -- (1) Unbounded Stone generator Cayley transform unitary equivalence & inverse reconstruction
    (∀ (ℋ : Type) [NormedAddCommGroup ℋ] [InnerProductSpace ℂ ℋ] [CompleteSpace ℋ]
      (U : ℝ → (ℋ ≃ₗᵢ[ℂ] ℋ)),
      U 0 = LinearIsometryEquiv.refl ℂ ℋ →
      (∀ s t : ℝ, ∀ ψ : ℋ, U (s + t) ψ = U s (U t ψ)) →
      (∀ ψ : ℋ, Continuous fun t : ℝ => U t ψ) →
      (∀ ψ φ : ℋ, IsStoneGen U ψ φ →
        ‖φ - Complex.I • ψ‖ ^ 2 = ‖φ‖ ^ 2 + ‖ψ‖ ^ 2 ∧
        ‖φ + Complex.I • ψ‖ ^ 2 = ‖φ‖ ^ 2 + ‖ψ‖ ^ 2 ∧
        ‖φ - Complex.I • ψ‖ = ‖φ + Complex.I • ψ‖) ∧
      (∃ V : ℋ ≃ₗᵢ[ℂ] ℋ,
        (∀ χ : ℋ, V χ = stoneCayleyFun U χ) ∧
        (∀ χ : ℋ, V.symm χ = stoneCayleyInvFun U χ) ∧
        (∀ ψ φ : ℋ, IsStoneGen U ψ φ →
          V (φ + Complex.I • ψ) = φ - Complex.I • ψ ∧
          V.symm (φ - Complex.I • ψ) = φ + Complex.I • ψ) ∧
        (∀ (t : ℝ) (χ : ℋ), V (U t χ) = U t (V χ)) ∧
        (∀ η : ℋ, V η = η → η = 0) ∧
        (∀ η : ℋ, IsStoneGen U (η - V η) (Complex.I • (η + V η))) ∧
        (stoneDomain U = Set.range (fun η : ℋ => η - V η) ∧
          Dense (Set.range (fun η : ℋ => η - V η))) ∧
        (∀ ψ φ : ℋ,
          IsStoneGen U ψ φ ↔ ∃ η : ℋ, η - V η = ψ ∧ φ = Complex.I • (η + V η)) ∧
        (∀ ψ φ : ℋ, IsStoneGen U ψ φ →
          ∃! η : ℋ, η - V η = ψ ∧ φ = Complex.I • (η + V η)))) ∧
    -- (2) von Neumann Double Commutant Theorem via diagonal amplification
    (∀ (ℋ : Type) [NormedAddCommGroup ℋ] [InnerProductSpace ℂ ℋ] [CompleteSpace ℋ]
      (M : StarSubalgebra ℂ (ℋ →L[ℂ] ℋ)),
      ((M : Set (ℋ →L[ℂ] ℋ)) ⊆ opBicommutant (M : Set (ℋ →L[ℂ] ℋ)) ∧
        opCommutant (opBicommutant (M : Set (ℋ →L[ℂ] ℋ))) =
          opCommutant (M : Set (ℋ →L[ℂ] ℋ))) ∧
      (∀ (K : Submodule ℂ ℋ) [CompleteSpace K],
        (∀ A ∈ M, ∀ v ∈ K, A v ∈ K) →
        K.starProjection ∈ opCommutant (M : Set (ℋ →L[ℂ] ℋ))) ∧
      (∀ x : ℋ,
        IsClosed (cyclicClosedSubspace M x : Set ℋ) ∧
        x ∈ cyclicClosedSubspace M x ∧
        (∀ A ∈ M, ∀ v ∈ cyclicClosedSubspace M x, A v ∈ cyclicClosedSubspace M x) ∧
        (∀ hComp : CompleteSpace (cyclicClosedSubspace M x),
          @Submodule.starProjection ℂ ℋ _ _ _ (cyclicClosedSubspace M x)
            (@Submodule.HasOrthogonalProjection.ofCompleteSpace ℂ ℋ _ _ _
              (cyclicClosedSubspace M x) hComp) ∈
            opCommutant (M : Set (ℋ →L[ℂ] ℋ))) ∧
        (∀ T ∈ opBicommutant (M : Set (ℋ →L[ℂ] ℋ)), T x ∈ cyclicClosedSubspace M x)) ∧
      (∀ T ∈ opBicommutant (M : Set (ℋ →L[ℂ] ℋ)),
        ∀ (n : ℕ) (x : Fin n → ℋ) (ε : ℝ), 0 < ε →
          ∃ A ∈ M, ∀ i : Fin n, ‖T (x i) - A (x i)‖ < ε) ∧
      (IsSOTClosed (opBicommutant (M : Set (ℋ →L[ℂ] ℋ))) ∧
        (opBicommutant (M : Set (ℋ →L[ℂ] ℋ)) = (M : Set (ℋ →L[ℂ] ℋ)) ↔
          IsSOTClosed (M : Set (ℋ →L[ℂ] ℋ))))) := by
  refine ⟨?_, ?_⟩
  · intro ℋ _ _ _ U hZero hAdd hCont
    exact thm_unbounded_stone_cayley_transform_unitary_equivalence U hZero hAdd hCont
  · intro ℋ _ _ _ M
    exact thm_von_neumann_double_commutant_and_amplification_density M

/-! ## Section 4: Rindler Boost Geometry, 4D Gravity EFT Cutoff & Vibe 24-Cell Isotropy -/

/-- **Headline Theorem 4 (Rindler Boost Geometry, 4D Gravity EFT Cutoff & Vibe 24-Cell Isotropy):**
    Scope: Bridges Theorems 3 and 4 of
    `Work.CayleyTransformVonNeumannBicommutantAndEFTGravityCutoff` alongside
    `Vibe.TernaryHypercube24CellIsotropyAndSpectrum`:
    1. Classical Lorentzian and complexified-boost geometric backbone of Bisognano-Wichmann and
       Unruh periodicity: opposite Rindler wedges `W_L = -W_R` exchanged by involutive `CPT` wedge
       reflection `j(x₀, x₁, x₂, x₃) = (-x₀, -x₁, x₂, x₃)`, proper Lorentz boost flow `Λ(s)`
       preserving `η`, `det = 1`, `minkowskiNormSq`, and `W_R`, complex analytic continuation
       `Λ(z)` with exact Wick rotation `Λ(-i π) = j`, `2π`-periodicity `Λ(z - 2π i) = Λ(z)`,
       backward-tube membership `Im(Λ(s - i θ) x) ∈ -V_+` (`x ∈ W_R`, `0 < θ < π`), and uniformly
       accelerated worldline kinematics with geometric imaginary-proper-time boost period
       `β_Unruh = 2π / a` and reciprocal scale `T_Unruh = a / (2π)`.
    2. 4D Einstein-Hilbert power-counting non-renormalizability (`D(4, L, I, V) = 2 + 2 L`,
       unbounded geometric curvature `2 + 2 L` including Goroff-Sagnotti `L = 2` and canonical
       2-point `4 + 2 L` counterterm dimensions escaping every finite `Finset ℕ`) contrasted with
       fixed-Planck-cutoff (`a = 1 / M_Pl`) `D₄` effective-field-theory suppression:
       `O((E / M_Pl)⁴)` isotropic-Lichnerowicz agreement and equal-energy directional isotropy for
       linearized free `TT` graviton modes under the diagonal `D₄` discrete wave operator strictly
       beating `ℤ⁴`'s `O((E / M_Pl)²)` splitting for `0 < E ≤ (9 / 10) M_Pl`, plus conditional
       absolute convergence and `O((E / M_Pl)⁴)` geometric-series tail suppression of all `L ≥ 2`
       higher-curvature counterterms assuming uniformly bounded Wilson coefficients `|c_L| ≤ C`.
    3. Direct pairing with Vibe's ternary 4-cube `{-1, 0, +1}^4` shell decomposition and unique
       single-shell fourth-order `SO(4)` isotropy: `(shell 2).card = 24` (`D₄` root bijection),
       `(shell 1).card = 8` (`ℤ⁴` axes), `IsFourthOrderIsotropic (shell 2)`,
       `¬ IsFourthOrderIsotropic (shell 1)`, and `IsFourthOrderIsotropic (shell k) ↔ k = 2` across
       all nonzero shells `k ∈ {1, 2, 3, 4}`.

    Does not prove: Any (free or interacting) QFT operator-algebraic derivation of
    `Δ^{it} = U(Λ(-2π t))`, `J = Θ R_1(π)`, or the quantum Unruh KMS condition on a vacuum state
    from Reeh-Schlieder and Lorentz covariance; exclusion of on-shell cancellations (such as 1-loop
    pure-gravity finiteness) or non-vanishing of `L ≥ 2` on-shell counterterm coefficients
    (including the explicit 2-loop Goroff-Sagnotti coefficient `209 / 2880`); derivation of uniform
    Wilson-coefficient boundedness `|c_L| ≤ C` (or absence of factorial `L!` asymptotic growth in
    perturbative loop coefficients); sixth-order `SO(4)` isotropy on `shell 2`; nonlinear
    interacting graviton scattering on curved `D₄` slices; or a non-perturbative quantum gravity
    measure over 4-geometries. -/
theorem thm_bbeg_rindler_boost_geometry_and_d4_planck_eft_gravity_cutoff :
    -- (1) Classical Lorentzian & complexified-boost Rindler wedge geometry
    ((rindlerLeftWedge = {x : Fin 4 → ℝ | -x ∈ rindlerRightWedge} ∧
        Disjoint rindlerRightWedge rindlerLeftWedge ∧
        (∀ x : Fin 4 → ℝ, cptWedgeReflection (cptWedgeReflection x) = x) ∧
        (∀ x : Fin 4 → ℝ, cptWedgeReflection x ∈ rindlerLeftWedge ↔ x ∈ rindlerRightWedge) ∧
        (∀ x : Fin 4 → ℝ, minkowskiNormSq (cptWedgeReflection x) = minkowskiNormSq x)) ∧
      (rindlerBoost 0 = 1 ∧
        (∀ s t : ℝ, rindlerBoost (s + t) = rindlerBoost s * rindlerBoost t) ∧
        (∀ s : ℝ, (rindlerBoost s)ᵀ * minkowskiMatrix * rindlerBoost s = minkowskiMatrix ∧
          (rindlerBoost s).det = 1) ∧
        (∀ (s : ℝ) (x : Fin 4 → ℝ), minkowskiNormSq (rindlerBoost s *ᵥ x) = minkowskiNormSq x) ∧
        (∀ (s : ℝ) (x : Fin 4 → ℝ),
          rindlerBoost s *ᵥ x ∈ rindlerRightWedge ↔ x ∈ rindlerRightWedge)) ∧
      ((∀ s : ℝ, rindlerBoostComplex (s : ℂ) = (rindlerBoost s).map Complex.ofReal) ∧
        rindlerBoostComplex 0 = 1 ∧
        (∀ z w : ℂ, rindlerBoostComplex (z + w) = rindlerBoostComplex z * rindlerBoostComplex w) ∧
        rindlerBoostComplex (-Complex.I * Real.pi) = cptWedgeReflectionMatrix ∧
        (∀ x : Fin 4 → ℝ,
          rindlerBoostComplex (-Complex.I * Real.pi) *ᵥ (fun μ => (x μ : ℂ)) =
            fun μ => (cptWedgeReflection x μ : ℂ)) ∧
        (∀ z : ℂ,
          rindlerBoostComplex (z - (2 * Real.pi : ℂ) * Complex.I) = rindlerBoostComplex z) ∧
        (∀ (x : Fin 4 → ℝ) (s θ : ℝ), x ∈ rindlerRightWedge → 0 < θ → θ < Real.pi →
          (fun μ : Fin 4 =>
            (rindlerBoostComplex ((s : ℂ) - Complex.I * (θ : ℂ)) *ᵥ
              (fun ν => (x ν : ℂ))) μ |>.im) ∈ backwardOpenLightcone)) ∧
      (∀ (a x₂ x₃ : ℝ), 0 < a →
        unruhBeta a * unruhTemperature a = 1 ∧
        (∀ τ : ℝ, rindlerWorldline a x₂ x₃ τ ∈ rindlerRightWedge) ∧
        (∀ τ Δτ : ℝ,
          rindlerBoost (a * Δτ) *ᵥ rindlerWorldline a x₂ x₃ τ =
            rindlerWorldline a x₂ x₃ (τ + Δτ)) ∧
        (∀ (τ : ℝ) (μ : Fin 4),
          HasDerivAt (fun t : ℝ => rindlerWorldline a x₂ x₃ t μ) (rindlerVelocity a τ μ) τ) ∧
        (∀ (τ : ℝ) (μ : Fin 4),
          HasDerivAt (fun t : ℝ => rindlerVelocity a t μ) (rindlerAcceleration a τ μ) τ) ∧
        (∀ τ : ℝ,
          minkowskiNormSq (rindlerVelocity a τ) = -1 ∧
          minkowskiNormSq (rindlerAcceleration a τ) = a ^ 2 ∧
          (∑ μ : Fin 4, minkowskiDiag μ * rindlerVelocity a τ μ * rindlerAcceleration a τ μ) = 0) ∧
        (∀ τ : ℝ,
          rindlerBoostComplex ((a : ℂ) * ((τ : ℂ) - Complex.I * (unruhBeta a : ℂ))) =
            rindlerBoostComplex ((a : ℂ) * (τ : ℂ))) ∧
        (∀ τ : ℝ,
          rindlerBoostComplex ((a : ℂ) * ((τ : ℂ) - Complex.I * ((unruhBeta a / 2 : ℝ) : ℂ))) =
            rindlerBoostComplex ((a : ℂ) * (τ : ℂ)) * cptWedgeReflectionMatrix))) ∧
    -- (2) 4D Einstein-Hilbert power-counting non-renormalizability & fixed-Planck `D₄` EFT cutoff
    (((∀ (L I V E : ℕ) (vs : List ℕ),
          I + 1 = L + V →
          vs.length = V →
          vs.sum = 2 * I + E →
          (∀ v ∈ vs, 3 ≤ v) →
          ehSuperficialDiv 4 L I V = (2 + 2 * L : ℤ) ∧
          (vs.map fun v => v - 2).sum + 2 = 2 * L + E) ∧
        (∀ L E : ℕ,
          ehCouplingMassDim L + (ehCurvatureCountertermDim L : ℤ) = 4 ∧
          ehCanonicalCouplingDim L E + (ehCanonicalOpDim L E : ℤ) = 4) ∧
        StrictMono ehCurvatureCountertermDim ∧
        StrictMono (fun L : ℕ => ehCanonicalOpDim L 2) ∧
        (ehCurvatureCountertermDim 1 = 4 ∧ ehCurvatureCountertermDim 2 = 6 ∧
          ehCanonicalOpDim 1 2 = 6 ∧ ehCanonicalOpDim 2 2 = 8 ∧ ehCouplingMassDim 2 = -2) ∧
        (∀ S : Finset ℕ, ∃ L : ℕ, 1 ≤ L ∧
          ehCurvatureCountertermDim L ∉ S ∧ ehCanonicalOpDim L 2 ∉ S)) ∧
      ((∀ (MPl E cPlus cCross : ℝ) (k : Fin 4 → ℝ),
          0 < MPl → 0 < E → euclidNormSq k = E ^ 2 →
          ‖d4GravitonOp k (ttMode cPlus cCross) (1 / MPl) -
              lichnerowiczIsoOp k (ttMode cPlus cCross) (1 / MPl)‖ ≤
            (1 / 180) * (E / MPl) ^ 4 * (E ^ 2 * ‖ttMode cPlus cCross‖) ∧
          ‖d4GravitonOp k (ttMode cPlus cCross) (1 / MPl) -
              continuumGravitonOp k (ttMode cPlus cCross)‖ ≤
            ((1 / 12) * (E / MPl) ^ 2 + (1 / 180) * (E / MPl) ^ 4) *
              (E ^ 2 * ‖ttMode cPlus cCross‖)) ∧
        (∀ (MPl E cPlus cCross : ℝ) (k₁ k₂ : Fin 4 → ℝ),
          0 < MPl → 0 < E → euclidNormSq k₁ = E ^ 2 → euclidNormSq k₂ = E ^ 2 →
          ‖d4GravitonOp k₁ (ttMode cPlus cCross) (1 / MPl) -
              d4GravitonOp k₂ (ttMode cPlus cCross) (1 / MPl)‖ ≤
            (1 / 90) * (E / MPl) ^ 4 * (E ^ 2 * ‖ttMode cPlus cCross‖)) ∧
        (∀ (MPl E cPlus cCross : ℝ),
          0 < MPl → 0 < E → E ≤ 2 * Real.pi * MPl →
          ((1 / Real.pi ^ 4) * (E / MPl) ^ 2) * (E ^ 2 * ‖ttMode cPlus cCross‖) ≤
            ‖z4GravitonOp (E • kDiag) (ttMode cPlus cCross) (1 / MPl) -
              z4GravitonOp (E • kAxis) (ttMode cPlus cCross) (1 / MPl)‖) ∧
        (∀ (MPl E cPlus cCross : ℝ),
          (cPlus ≠ 0 ∨ cCross ≠ 0) → 0 < MPl → 0 < E → E ≤ (9 / 10) * MPl →
          ‖d4GravitonOp (E • kDiag) (ttMode cPlus cCross) (1 / MPl) -
              d4GravitonOp (E • kAxis) (ttMode cPlus cCross) (1 / MPl)‖ <
            ‖z4GravitonOp (E • kDiag) (ttMode cPlus cCross) (1 / MPl) -
              z4GravitonOp (E • kAxis) (ttMode cPlus cCross) (1 / MPl)‖) ∧
        (∀ (MPl E C : ℝ) (c : ℕ → ℝ),
          0 < MPl → 0 ≤ C → 0 ≤ E → E < MPl → (∀ L : ℕ, |c L| ≤ C) →
          Summable (fun m : ℕ => c (m + 2) * (E / MPl) ^ (2 * (m + 2))) ∧
          |eftHigherCurvatureTail c E MPl| ≤ C * (E / MPl) ^ 4 / (1 - (E / MPl) ^ 2) ∧
          (E ≤ MPl / 2 → |eftHigherCurvatureTail c E MPl| ≤ (4 / 3) * C * (E / MPl) ^ 4)))) ∧
    -- (3) Vibe ternary 4-cube `shell 2` (24-cell) vs `shell 1` (`ℤ⁴`) unique 4th-order `SO(4)` isotropy
    (Fintype.card Ternary4 = 81 ∧
      (shell 1).card = 8 ∧
      (shell 2).card = 24 ∧
      Finset.univ.image root24ToTernary4 = shell 2 ∧
      IsFourthOrderIsotropic (shell 2) ∧
      ¬ IsFourthOrderIsotropic (shell 1) ∧
      (∀ k : Fin 5, k.val ≠ 0 → (IsFourthOrderIsotropic (shell k.val) ↔ k.val = 2))) := by
  have hS := thm_th24_ternary_4cube_shell_decomposition_and_f4_roots
  have hI := thm_th24_unique_single_shell_fourth_order_isotropy
  exact ⟨thm_bisognano_wichmann_rindler_wedge_boost_modular_flow,
    thm_4d_perturbative_gravity_nonrenormalizability_and_d4_planck_eft_cutoff,
    ⟨hS.1, hS.2.2.1, hS.2.2.2.1, hS.2.2.2.2.2.2.2.2.2.2.2.1,
     hI.1, hI.2.2.2.2.2.1, hI.2.2.2.2.2.2.2.2.2.2.2.2.1⟩⟩

/-! ## Section 5: Unified Master Scope Boundary Certificate -/

/-- Certified Tier-A/Tier-B invariant bundle and explicit Tier-C open-frontier markers for the
    Balaban `D₄` covariant blocking, Combes-Thomas decay, small-field determinant, Tomboulis
    decimation, Cayley transform, von Neumann bicommutant, Rindler boost geometry, and `D₄`
    Planck-cutoff gravity EFT bridge. -/
structure ScopeBoundary where
  /-- Tier-A: Balaban `D₄` covariant block-averaging gauge equivariance, complete `D₄ / 2 D₄`
      surjectivity & Combes-Thomas gauge-uniform exponential Green decay. -/
  balabanCovariantAvgAndCombesThomasProved : Prop
  /-- Tier-A/Tier-B: Small-field fluctuation determinant sandwich / `log det` quadratic remainder &
      conditional Tomboulis block-decimation gap transfer with 2-state sharpness witness. -/
  fluctuationDetAndTomboulisDecimationProved : Prop
  /-- Tier-A: Unbounded Stone Cayley transform unitary equivalence & full Hilbert-space
      von Neumann double commutant biconditional `M'' = M ↔ IsSOTClosed M`. -/
  cayleyTransformAndVonNeumannBicommutantProved : Prop
  /-- Tier-A/Tier-B: Classical Rindler Wick/tube/Unruh boost geometry & 4D Einstein-Hilbert
      power-counting non-renormalizability vs fixed-Planck-cutoff `D₄` EFT suppression. -/
  rindlerBoostGeometryAndD4PlanckEFTProved : Prop
  /-- Tier-C (open): Unconditional 4D `SU(N)` Yang-Mills continuum crossover & uniform physical
      mass-gap stability across `g ~ O(1)` (including deriving Tomboulis decimation hypotheses from
      a concrete 4D Wilson/Migdal-Kadanoff kernel). -/
  continuumYangMillsCrossoverOpen : Bool
  /-- Tier-C (open): QFT operator-algebraic Bisognano-Wichmann derivation
      (`Δ^{it} = U(Λ(-2π t))`, `J = Θ R_1(π)`, and quantum Unruh KMS state) from Reeh-Schlieder. -/
  operatorAlgebraicBisognanoWichmannOpen : Bool
  /-- Tier-C (open): Non-perturbative 4D quantum gravity path-integral measure or UV completion
      (and exclusion of on-shell cancellations beyond naive power counting). -/
  nonPerturbativeQuantumGravityMeasureOpen : Bool
  /-- Tier-C (open): Derivation of uniform Wilson-coefficient boundedness `|c_L| ≤ C` (or absence
      of factorial `L!` asymptotic growth in perturbative loop coefficients). -/
  wilsonCoefficientBoundednessOpen : Bool

/-- Concrete scope boundary record pairing the four certified Tier-A/Tier-B invariant bundles with
    explicit Tier-C open-frontier flags. -/
def certifiedScopeBoundary : ScopeBoundary where
  balabanCovariantAvgAndCombesThomasProved :=
    ((∀ (V C : Type) [Fintype V] [DecidableEq V] [Fintype C] [DecidableEq C]
        (K : BlockAveragingKernel V C) (N : ℕ)
        (U : UnitaryLinkField V N) (g : UnitaryGaugeTransform V N)
        (φ : V → Fin N → ℂ),
        covariantBlockAvg K (gaugeTransformUnitaryLink g U) (gaugeActField g φ) =
          gaugeActField (coarseGaugeTransform K g) (covariantBlockAvg K U φ)) ∧
      (∀ v : D4Vec, isInD4 v → ∃ r : Fin 16, sameD4DoubledCoset v (d4CosetRep r))) ∧
    (∀ (V : Type) [Fintype V] [DecidableEq V] (G : WeightedLatticeGraph V)
      (N : ℕ) (U : UnitaryLinkField V N) (hU : ReversibleUnitaryLinkField U)
      (D : GraphLipschitzDistance G) (mSq : ℝ) (hm : 0 < mSq),
      0 < combesThomasRate mSq G.maxDegree ∧
      ∀ (x y : V) (a b : Fin N),
        ‖covariantGreenBlock G U hU hm x y a b‖ ≤
          (2 / mSq) * Real.exp (-combesThomasRate mSq G.maxDegree * D.dist x y))
  fluctuationDetAndTomboulisDecimationProved :=
    (∀ (d : ℕ) (H₀ δH : Matrix (Fin d) (Fin d) ℂ)
      (hH₀ : H₀.IsHermitian) (_hδH : δH.IsHermitian)
      (c₀ ε : ℝ), 0 < c₀ → 0 ≤ ε → ε ≤ 1 / 2 →
      (∀ v : Fin d → ℂ, c₀ * fiberNormSq v ≤ (fiberInner v (H₀ *ᵥ v)).re) →
      (∀ v : Fin d → ℂ, fiberNorm (δH *ᵥ v) ≤ ε * c₀ * fiberNorm v) →
      0 < H₀.det.re ∧ 0 < (H₀ + δH).det.re ∧
      (1 - ε) ^ d * H₀.det.re ≤ (H₀ + δH).det.re ∧
      (H₀ + δH).det.re ≤ (1 + ε) ^ d * H₀.det.re ∧
      |Real.log ((H₀ + δH).det.re) - Real.log (H₀.det.re) -
          ((hermitianInv H₀ hH₀ * δH).trace).re| ≤
        c₀⁻¹ ^ 2 * frobeniusNormSq δH) ∧
    ((∀ (tower : TomboulisDecimationTower) (family : TomboulisTransferFamily tower)
        (γ₀ : ℝ), 0 < γ₀ →
        (∀ f : tower.space 0, f ∈ tower.centered 0 →
          ((towerForm tower 0).form f ((family.semigroup 0).step 1 f)).re ≤
            Real.exp (-γ₀) * ((towerForm tower 0).form f f).re) →
        let γ : ℕ → ℝ := tomboulisRenormalizedGap tower.blockFactor tower.overlap γ₀
        ∀ k : ℕ,
          0 < γ k ∧
          tower.overlap k * (1 - Real.exp (-(tower.blockFactor k : ℝ) * γ k)) ≤ γ (k + 1) ∧
          (∀ f : tower.space k, f ∈ tower.centered k →
            ((towerForm tower k).form f ((family.semigroup k).step 1 f)).re ≤
              Real.exp (-γ k) * ((towerForm tower k).form f f).re) ∧
          (∀ (n : ℕ) (f g : tower.space k), f ∈ tower.centered k → g ∈ tower.centered k →
            ‖(towerForm tower k).form f ((family.semigroup k).step n g)‖ ≤
              Real.exp (-(n : ℝ) * γ k) *
                Real.sqrt (((towerForm tower k).form f f).re *
                  ((towerForm tower k).form g g).re))) ∧
      (∀ (γInit : ℝ), 0 < γInit → ∀ (η : ℕ → ℝ),
        (∀ k, 0 < η k) → (∀ k, η k < 1) →
        ∃ (T : TomboulisDecimationTower) (F : TomboulisTransferFamily T),
          (∀ k, T.blockFactor k = 2 ∧ T.overlap k = η k) ∧
          (∀ f : T.space 0, f ∈ T.centered 0 →
            ((towerForm T 0).form f ((F.semigroup 0).step 1 f)).re ≤
              Real.exp (-γInit) * ((towerForm T 0).form f f).re) ∧
          ∀ k, ∃ e : T.space k, e ∈ T.centered k ∧ ((towerForm T k).form e e).re = 1 ∧
            ((towerForm T k).form e ((F.semigroup k).step 1 e)).re =
              Real.exp (-tomboulisRenormalizedGap T.blockFactor T.overlap γInit k) *
                ((towerForm T k).form e e).re))
  cayleyTransformAndVonNeumannBicommutantProved :=
    (∀ (ℋ : Type) [NormedAddCommGroup ℋ] [InnerProductSpace ℂ ℋ] [CompleteSpace ℋ]
      (U : ℝ → (ℋ ≃ₗᵢ[ℂ] ℋ)),
      U 0 = LinearIsometryEquiv.refl ℂ ℋ →
      (∀ s t : ℝ, ∀ ψ : ℋ, U (s + t) ψ = U s (U t ψ)) →
      (∀ ψ : ℋ, Continuous fun t : ℝ => U t ψ) →
      ∃ V : ℋ ≃ₗᵢ[ℂ] ℋ,
        (∀ χ : ℋ, V χ = stoneCayleyFun U χ) ∧
        (∀ η : ℋ, V η = η → η = 0) ∧
        stoneDomain U = Set.range (fun η : ℋ => η - V η) ∧
        Dense (Set.range (fun η : ℋ => η - V η)) ∧
        (∀ ψ φ : ℋ,
          IsStoneGen U ψ φ ↔ ∃ η : ℋ, η - V η = ψ ∧ φ = Complex.I • (η + V η))) ∧
    (∀ (ℋ : Type) [NormedAddCommGroup ℋ] [InnerProductSpace ℂ ℋ] [CompleteSpace ℋ]
      (M : StarSubalgebra ℂ (ℋ →L[ℂ] ℋ)),
      opBicommutant (M : Set (ℋ →L[ℂ] ℋ)) = (M : Set (ℋ →L[ℂ] ℋ)) ↔
        IsSOTClosed (M : Set (ℋ →L[ℂ] ℋ)))
  rindlerBoostGeometryAndD4PlanckEFTProved :=
    (rindlerBoostComplex (-Complex.I * Real.pi) = cptWedgeReflectionMatrix ∧
      (∀ z : ℂ, rindlerBoostComplex (z - (2 * Real.pi : ℂ) * Complex.I) = rindlerBoostComplex z) ∧
      (∀ (x : Fin 4 → ℝ) (s θ : ℝ), x ∈ rindlerRightWedge → 0 < θ → θ < Real.pi →
        (fun μ : Fin 4 =>
          (rindlerBoostComplex ((s : ℂ) - Complex.I * (θ : ℂ)) *ᵥ
            (fun ν => (x ν : ℂ))) μ |>.im) ∈ backwardOpenLightcone) ∧
      (∀ (a x₂ x₃ : ℝ), 0 < a →
        unruhBeta a * unruhTemperature a = 1 ∧
        (∀ τ Δτ : ℝ,
          rindlerBoost (a * Δτ) *ᵥ rindlerWorldline a x₂ x₃ τ =
            rindlerWorldline a x₂ x₃ (τ + Δτ)) ∧
        (∀ τ : ℝ,
          minkowskiNormSq (rindlerVelocity a τ) = -1 ∧
          minkowskiNormSq (rindlerAcceleration a τ) = a ^ 2) ∧
        (∀ τ : ℝ,
          rindlerBoostComplex ((a : ℂ) * ((τ : ℂ) - Complex.I * (unruhBeta a : ℂ))) =
            rindlerBoostComplex ((a : ℂ) * (τ : ℂ))))) ∧
    ((∀ (L I V E : ℕ) (vs : List ℕ),
        I + 1 = L + V →
        vs.length = V →
        vs.sum = 2 * I + E →
        (∀ v ∈ vs, 3 ≤ v) →
        ehSuperficialDiv 4 L I V = (2 + 2 * L : ℤ) ∧
        (vs.map fun v => v - 2).sum + 2 = 2 * L + E) ∧
      (∀ L E : ℕ,
        ehCouplingMassDim L + (ehCurvatureCountertermDim L : ℤ) = 4 ∧
        ehCanonicalCouplingDim L E + (ehCanonicalOpDim L E : ℤ) = 4) ∧
      (∀ S : Finset ℕ, ∃ L : ℕ, 1 ≤ L ∧
        ehCurvatureCountertermDim L ∉ S ∧ ehCanonicalOpDim L 2 ∉ S) ∧
      (∀ (MPl E cPlus cCross : ℝ) (k₁ k₂ : Fin 4 → ℝ),
        0 < MPl → 0 < E → euclidNormSq k₁ = E ^ 2 → euclidNormSq k₂ = E ^ 2 →
        ‖d4GravitonOp k₁ (ttMode cPlus cCross) (1 / MPl) -
            d4GravitonOp k₂ (ttMode cPlus cCross) (1 / MPl)‖ ≤
          (1 / 90) * (E / MPl) ^ 4 * (E ^ 2 * ‖ttMode cPlus cCross‖)) ∧
      (∀ (MPl E cPlus cCross : ℝ),
        (cPlus ≠ 0 ∨ cCross ≠ 0) → 0 < MPl → 0 < E → E ≤ (9 / 10) * MPl →
        ‖d4GravitonOp (E • kDiag) (ttMode cPlus cCross) (1 / MPl) -
            d4GravitonOp (E • kAxis) (ttMode cPlus cCross) (1 / MPl)‖ <
          ‖z4GravitonOp (E • kDiag) (ttMode cPlus cCross) (1 / MPl) -
            z4GravitonOp (E • kAxis) (ttMode cPlus cCross) (1 / MPl)‖) ∧
      (∀ (MPl E C : ℝ) (c : ℕ → ℝ),
        0 < MPl → 0 ≤ C → 0 ≤ E → E ≤ MPl / 2 → (∀ L : ℕ, |c L| ≤ C) →
        Summable (fun m : ℕ => c (m + 2) * (E / MPl) ^ (2 * (m + 2))) ∧
        |eftHigherCurvatureTail c E MPl| ≤ (4 / 3) * C * (E / MPl) ^ 4))
  continuumYangMillsCrossoverOpen := true
  operatorAlgebraicBisognanoWichmannOpen := true
  nonPerturbativeQuantumGravityMeasureOpen := true
  wilsonCoefficientBoundednessOpen := true

/-- **Headline Theorem 5 (Unified Master Summary & Candid Tier-C Scope Boundary):**
    Scope: Certifies all four Tier-A/Tier-B invariant bundles (Balaban `D₄` covariant
    block-averaging & Combes-Thomas exponential Green decay, small-field fluctuation determinant
    bounds & conditional Tomboulis reflection-positive block-decimation gap transfer, unbounded
    Stone Cayley transform & von Neumann double commutant biconditional, and classical Rindler
    boost geometry & 4D Einstein-Hilbert power-counting non-renormalizability vs fixed-Planck `D₄`
    EFT gravity suppression), paired alongside Vibe's unique single-shell 4th-order `SO(4)`
    isotropy of the 24-cell `shell 2`, while explicitly flagging the four Tier-C open-frontier
    boundaries.

    Does not prove:
    - Unconditional 4D `SU(N)` Yang-Mills continuum crossover, uniform physical-scale mass-gap
      stability across `g ~ O(1)`, or derivation of the conditional Tomboulis decimation
      hypotheses from a concrete 4D Wilson/Migdal-Kadanoff kernel
      (`continuumYangMillsCrossoverOpen = true`).
    - Any QFT operator-algebraic derivation of Bisognano-Wichmann (`Δ^{it} = U(Λ(-2π t))`,
      `J = Θ R_1(π)`, or quantum Unruh KMS) from Reeh-Schlieder and Lorentz covariance
      (`operatorAlgebraicBisognanoWichmannOpen = true`).
    - A non-perturbative 4D quantum gravity path-integral measure or UV completion, or exclusion of
      on-shell cancellations beyond naive power counting
      (`nonPerturbativeQuantumGravityMeasureOpen = true`).
    - Derivation of uniform Wilson-coefficient boundedness `|c_L| ≤ C` or absence of factorial `L!`
      asymptotic growth in perturbative loop coefficients
      (`wilsonCoefficientBoundednessOpen = true`). -/
theorem thm_bbeg_master_scope_boundary :
    -- Tier-A/Tier-B: Certified Balaban/Combes-Thomas, Determinant/Tomboulis, Cayley/Bicommutant & Rindler/EFT
    (certifiedScopeBoundary.balabanCovariantAvgAndCombesThomasProved ∧
      certifiedScopeBoundary.fluctuationDetAndTomboulisDecimationProved ∧
      certifiedScopeBoundary.cayleyTransformAndVonNeumannBicommutantProved ∧
      certifiedScopeBoundary.rindlerBoostGeometryAndD4PlanckEFTProved) ∧
    -- Tier-A: Vibe 24-cell single-shell 4th-order `SO(4)` isotropy vs `ℤ⁴` axis shell
    ((shell 2).card = 24 ∧
      IsFourthOrderIsotropic (shell 2) ∧
      ¬ IsFourthOrderIsotropic (shell 1) ∧
      (∀ k : Fin 5, k.val ≠ 0 → (IsFourthOrderIsotropic (shell k.val) ↔ k.val = 2))) ∧
    -- Tier-C: Candid open-frontier markers
    (certifiedScopeBoundary.continuumYangMillsCrossoverOpen = true ∧
      certifiedScopeBoundary.operatorAlgebraicBisognanoWichmannOpen = true ∧
      certifiedScopeBoundary.nonPerturbativeQuantumGravityMeasureOpen = true ∧
      certifiedScopeBoundary.wilsonCoefficientBoundednessOpen = true) := by
  have h1 := thm_bbeg_d4_balaban_covariant_averaging_and_combes_thomas_decay
  have h2 := thm_bbeg_fluctuation_determinant_and_tomboulis_decimation_transfer
  have h3 := thm_bbeg_unbounded_cayley_transform_and_von_neumann_bicommutant
  have h4 := thm_bbeg_rindler_boost_geometry_and_d4_planck_eft_gravity_cutoff
  refine ⟨⟨?_, ?_, ?_, ?_⟩,
    ⟨h4.2.2.2.2.1, h4.2.2.2.2.2.2.1, h4.2.2.2.2.2.2.2.1, h4.2.2.2.2.2.2.2.2⟩,
    ⟨rfl, rfl, rfl, rfl⟩⟩
  · dsimp only [certifiedScopeBoundary]
    refine ⟨⟨?_, h1.1.2.2.2.1⟩, ?_⟩
    · intro V C _ _ _ _ K N U g φ
      exact (h1.1.1 V C K N U g φ φ (fun _ => 0)).1.1
    · intro V _ _ G N U hU D mSq hm
      have hCT := h1.2 V G N U hU D mSq hm
      exact ⟨hCT.2.2.1.1, hCT.2.2.1.2.2.2⟩
  · dsimp only [certifiedScopeBoundary]
    refine ⟨?_, ?_, h2.2.2.2⟩
    · intro d H₀ δH hH₀ hδH c₀ ε hc₀ hε0 hεHalf hCoer hSmall
      have hε1 : ε < 1 := by linarith
      have hDet := h2.1 d H₀ δH hH₀ hδH c₀ ε hc₀ hε0 hε1 hCoer hSmall
      exact ⟨hDet.2.2.1.2.2.2.1, hDet.2.2.1.2.2.2.2.2.1,
        hDet.2.2.1.2.2.2.2.2.2.1, hDet.2.2.1.2.2.2.2.2.2.2,
        (hDet.2.2.2.2 hεHalf).2.2⟩
    · intro tower family γ₀ hγ₀ hBaseGap k
      have hT := (h2.2.1 tower family γ₀ hγ₀ hBaseGap).2 k
      exact ⟨hT.1, hT.2.1, hT.2.2.1, hT.2.2.2.2.2⟩
  · dsimp only [certifiedScopeBoundary]
    refine ⟨?_, ?_⟩
    · intro ℋ _ _ _ U hZero hAdd hCont
      obtain ⟨V, hVApply, _, _, _, hNoEig1, _, hDom, hGraphIff, _⟩ :=
        (h3.1 ℋ U hZero hAdd hCont).2
      exact ⟨V, hVApply, hNoEig1, hDom.1, hDom.2, hGraphIff⟩
    · intro ℋ _ _ _ M
      exact (h3.2 ℋ M).2.2.2.2.2
  · dsimp only [certifiedScopeBoundary]
    refine ⟨⟨h4.1.2.2.1.2.2.2.1, h4.1.2.2.1.2.2.2.2.2.1, h4.1.2.2.1.2.2.2.2.2.2, ?_⟩,
      ⟨h4.2.1.1.1, h4.2.1.1.2.1, h4.2.1.1.2.2.2.2.2, h4.2.1.2.2.1, h4.2.1.2.2.2.2.1, ?_⟩⟩
    · intro a x₂ x₃ ha
      have hW := h4.1.2.2.2 a x₂ x₃ ha
      exact ⟨hW.1, hW.2.2.1, fun τ => ⟨(hW.2.2.2.2.2.1 τ).1, (hW.2.2.2.2.2.1 τ).2.1⟩,
        hW.2.2.2.2.2.2.1⟩
    · intro MPl E C c hM hC hE0 hEHalf hc
      have hELt : E < MPl := by linarith
      have hTail := h4.2.1.2.2.2.2.2 MPl E C c hM hC hE0 hELt hc
      exact ⟨hTail.1, hTail.2.2 hEHalf⟩

end BalabanBicommutantAndEFTGravityBridge
end Vibe

end
