module

public import Vibe.CoxeterTransport
public import Vibe.CuspGrowth
public import Work.LorentzianEpsteinGlaser3434RG

import Mathlib.Tactic.NormNum

/-!
# Vibe Theory: Real-Time 4D Lorentzian Epstein-Glaser Causal Renormalization & All-Loop `{3,4,3,4}` Counterterm Closure

Scope: Five constructive headline theorems integrating `Work.LorentzianEpsteinGlaser3434RG`
directly with Vibe Theory's `{3,4,3,4}` hyperbolic Coxeter transport (`Vibe.CoxeterTransport`)
and unconditional cusp-shell growth (`Vibe.CuspGrowth`):

1. `thm_vibe_leg_bogoliubov_unitarity_and_microcausality`: Exact real-time Lorentzian Bogoliubov
   unitarity, two-support and three-support causal factorization, and all-order perturbative
   unitarity bridged onto Vibe's `{3,4,3,4}` `O^+(4,1; ℤ[√2])` Coxeter word transport,
   antipodal stream reversal `S R S = R`, and unconditional cusp growth `N_{D+1} ≥ 18 N_D`.
2. `thm_vibe_leg_stueckelberg_petermann_rg_invariance`: Stückelberg-Petermann local counterterm
   renormalization invariance (disjoint-support additivity, unitarity, microcausality, and
   composition) paired with the exact one-loop 4D `φ⁴` Callan-Symanzik β-function positivity
   and RG cocycle law.
3. `thm_vibe_leg_all_loop_coxeter3434_counterterm_annihilation`: All-loop (`∀ L ≥ 1`)
   `Γ = [3,4,3,4]`-equivariant kinetic counterterm annihilation (`(Sym²₀)^Γ = 0` at every loop
   order and cumulative `M`-loop sum) plus the finite-volume congruence suppression envelope
   `< 10⁻¹⁵` (`R ≥ 90`, `ν ∈ [0, 71/64]`), bridged to `Vibe.CoxeterTransport` and
   `Vibe.CuspGrowth` (`N_{D+1} ≥ 18 N_D` and `N_D ≥ 18^D`).
4. `thm_vibe_leg_all_loop_minkowski4_counterterm_annihilation`: All-loop 4D Minkowski subspace
   (`ℝ^{3,1} = e₄^⊥`) counterterm annihilation (`tracelessPart4 (δK₄^{(L)}) = 0`) paired with
   the all-loop interacting flat-vs-hyperbolic renormalization dichotomy.
5. `thm_vibe_leg_master_certificate_and_scope_boundary`: Unified master certificate combining
   all Tier-A real-time Epstein-Glaser, all-loop `{3,4,3,4}` counterterm protection, Coxeter
   transport, and `18^D` cusp-growth results with the certified three-tier scope boundary.

Does not prove: Non-perturbative interacting 4D Lorentzian QFT renormalization on a dynamical
complex beyond perturbative Epstein-Glaser (Borel resummation or constructive `a → 0` continuum
Wightman QFT with dynamical metric backreaction), or non-perturbative Osterwalder-Schrader
positivity of the interacting clover term.
-/

set_option autoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace LorentzianEpsteinGlaser3434Closure

open scoped Matrix BigOperators
open Work.HyperbolicBorelLorentzProtection
open Work.Coxeter3434CongruenceSpectralGap
open Work.LorentzianEpsteinGlaser3434RG

/-! ## Section 1: Bogoliubov Unitarity, Microcausality & `{3,4,3,4}` Coxeter Transport -/

/-- **Headline Theorem 1 (Bogoliubov Unitarity, Microcausality & `{3,4,3,4}` Transport Bridge):**
    Integrates exact real-time Lorentzian Bogoliubov unitarity, two-support and three-support
    causal factorization, and all-order perturbative unitarity (including 1st-order
    anti-Hermiticity and 2nd-order optical theorem) directly with Vibe's exact `{3,4,3,4}`
    `O^+(4,1; ℤ[√2])` Coxeter word transport, antipodal stream reversal `S R S = R`, and
    unconditional cusp growth `N_{D+1} ≥ 18 N_D`. -/
theorem thm_vibe_leg_bogoliubov_unitarity_and_microcausality {N d : ℕ} {P : CausalPoset N}
    (F : LocalUnitaryFamily P d) (topo : List (Fin N)) (hOrder : IsCausalOrder P topo) :
    -- (1) Exact real-time Bogoliubov unitarity and 2-support / 3-support microcausality
    ((∀ g : Fin N → ℝ, IsUnitary (bogoliubovS F topo g)) ∧
     (∀ g1 g2 : Fin N → ℝ, DisjointSupport g1 g2 → NotInPastOf P g1 g2 →
       bogoliubovS F topo (addCoupling g1 g2) =
         bogoliubovS F topo g1 * bogoliubovS F topo g2) ∧
     (∀ g1 g2 g3 : Fin N → ℝ,
       DisjointSupport g1 g2 → DisjointSupport g1 g3 → DisjointSupport g2 g3 →
       NotInPastOf P g1 g2 → NotInPastOf P g1 g3 → NotInPastOf P g2 g3 →
       bogoliubovS F topo (addCoupling g1 (addCoupling g2 g3)) =
         bogoliubovS F topo (addCoupling g1 g2) *
         (bogoliubovS F topo g2)ᴴ *
         bogoliubovS F topo (addCoupling g2 g3))) ∧
    -- (2) All-order perturbative Bogoliubov unitarity and optical theorem
    ((∀ H : Matrix (Fin d) (Fin d) ℂ, Hᴴ = H →
       PerturbativeUnitary (fun k => (Complex.I • H) ^ k)) ∧
     (∀ T : ℕ → Matrix (Fin d) (Fin d) ℂ, PerturbativeUnitary T →
       T 1 + (T 1)ᴴ = 0 ∧
       T 2 + (T 2)ᴴ + (2 : ℂ) • ((T 1)ᴴ * T 1) = 0)) ∧
    -- (3) Vibe `{3,4,3,4}` Coxeter transport closure, antipodal reversal, and `18×` cusp growth
    ((∀ w : List (Fin 24),
       mat5Mul (mat5Transpose (evalTransportWord w))
         (mat5Mul twiceGram (evalTransportWord w)) = twiceGram ∧
       mat5Mul (evalTransportWord w) (evalTransportWord (revAntipodal w)) = mat5Id) ∧
     (∀ (ψ : Mat5 → Fin 24 → ℂ),
       honeycombStream (slotReverse (honeycombStream ψ)) = slotReverse ψ) ∧
     (∀ D : ℕ, cuspShell (D + 1) ≥ 18 * cuspShell D)) := by
  refine ⟨thm_eg_bogoliubov_unitarity_and_microcausality F topo hOrder,
    thm_eg_perturbative_unitarity_all_orders, ?_, ?_, thm_cusp_growth_ge_18.2⟩
  · intro w
    exact ⟨(thm_coxeter_word_lorentz_and_inverse w).1,
      (thm_coxeter_word_lorentz_and_inverse w).2.1⟩
  · intro ψ
    exact (thm_honeycomb_stream_antipodal_reversal ψ).2

/-! ## Section 2: Stückelberg-Petermann Perturbative RG Invariance & `φ⁴` Cocycle -/

/-- **Headline Theorem 2 (Stückelberg-Petermann Perturbative RG Invariance):**
    Bridges local counterterm renormalization invariance (`S̃(g) = S(Z(g))` preserving
    disjoint-support additivity, exact unitarity, microcausality, and cocycle composition)
    together with the exact one-loop 4D `φ⁴` Callan-Symanzik β-function positivity and
    running-coupling cocycle law directly into Vibe. -/
theorem thm_vibe_leg_stueckelberg_petermann_rg_invariance {N d : ℕ} {P : CausalPoset N}
    (F : LocalUnitaryFamily P d) (topo : List (Fin N)) (hOrder : IsCausalOrder P topo)
    (Z : LocalCountertermMap N) :
    -- (1) Stückelberg-Petermann local counterterm renormalization invariance
    ((∀ g1 g2 : Fin N → ℝ, DisjointSupport g1 g2 →
       Z.apply (addCoupling g1 g2) = addCoupling (Z.apply g1) (Z.apply g2)) ∧
     (∀ g : Fin N → ℝ, IsUnitary (renormalizedS F topo Z g)) ∧
     (∀ g1 g2 : Fin N → ℝ, DisjointSupport g1 g2 → NotInPastOf P g1 g2 →
       renormalizedS F topo Z (addCoupling g1 g2) =
         renormalizedS F topo Z g1 * renormalizedS F topo Z g2) ∧
     (∀ Z2 : LocalCountertermMap N, ∀ g : Fin N → ℝ,
       renormalizedS F topo (Z2.comp Z) g = bogoliubovS F topo (Z2.apply (Z.apply g)))) ∧
    -- (2) Exact 1-loop 4D `φ⁴` Callan-Symanzik β-positivity & RG cocycle composition
    ((∀ lam : ℝ, lam ≠ 0 → 0 < phi4Beta lam) ∧
     (∀ lam0 mu0 : ℝ, 0 < mu0 → phi4Running lam0 mu0 mu0 = lam0) ∧
     (∀ lam1 mu1 mu2 mu3 : ℝ, 0 < mu1 → 0 < mu2 → 0 < mu3 →
       1 - (3 * lam1 / (16 * Real.pi ^ 2)) * Real.log (mu2 / mu1) ≠ 0 →
       1 - (3 * lam1 / (16 * Real.pi ^ 2)) * Real.log (mu3 / mu1) ≠ 0 →
       phi4Running (phi4Running lam1 mu1 mu2) mu2 mu3 = phi4Running lam1 mu1 mu3)) :=
  ⟨thm_eg_stueckelberg_petermann_rg_invariance F topo hOrder Z,
    thm_eg_callan_symanzik_phi4_cocycle⟩

/-! ## Section 3: All-Loop `{3,4,3,4}` Coxeter Counterterm Annihilation & Cusp Growth -/

/-- **Headline Theorem 3 (All-Loop `{3,4,3,4}` Coxeter Counterterm Annihilation):**
    For every loop order `L ≥ 1`, any `Γ = [3,4,3,4]`-equivariant symmetric `5 × 5` kinetic
    counterterm reduces to pure wave-function renormalization (`(Sym²₀)^Γ = 0` identically at
    every loop order and every cumulative truncation `M`), paired with the finite-volume
    congruence suppression envelope `< 10⁻¹⁵` (`R ≥ 90`, `ν ∈ [0, 71/64]`), Vibe's exact
    `O^+(4,1; ℤ[√2])` Coxeter word transport, and unconditional cusp growth
    `N_{D+1} ≥ 18 N_D` (`N_D ≥ 18^D`). -/
theorem thm_vibe_leg_all_loop_coxeter3434_counterterm_annihilation
    (dK : ℕ → Fin 5 → Fin 5 → ℝ)
    (hSym : ∀ L : ℕ, 1 ≤ L → IsSym5 (dK L))
    (hR0 : ∀ L : ℕ, 1 ≤ L → IsInvariant5 coxR0 (dK L))
    (hR1 : ∀ L : ℕ, 1 ≤ L → IsInvariant5 coxR1 (dK L))
    (hR2 : ∀ L : ℕ, 1 ≤ L → IsInvariant5 coxR2 (dK L))
    (hR3 : ∀ L : ℕ, 1 ≤ L → IsInvariant5 coxR3 (dK L))
    (hR4 : ∀ L : ℕ, 1 ≤ L → IsInvariant5 coxR4 (dK L)) :
    -- (1) All-loop pure wave-function renormalization & traceless annihilation
    ((∀ L : ℕ, 1 ≤ L → ∀ i j : Fin 5, dK L i j = dK L 1 1 * eta5 i j) ∧
     (∀ L : ℕ, 1 ≤ L → ∀ i j : Fin 5, tracelessPart5 (dK L) i j = 0) ∧
     (∀ M : ℕ, ∀ i j : Fin 5,
       cumulativeCounterterm5 dK M i j = (∑ L ∈ Finset.Icc 1 M, dK L 1 1) * eta5 i j ∧
       tracelessPart5 (cumulativeCounterterm5 dK M) i j = 0)) ∧
    -- (2) Finite-volume congruence all-loop suppression envelope (`< 10⁻¹⁵` for `R ≥ 90`)
    (∀ (C : ℕ → ℝ) (nu R : ℝ),
      (∀ L : ℕ, 1 ≤ L → 0 ≤ C L ∧ C L ≤ 1) →
      0 ≤ nu → nu ≤ 71 / 64 → 90 ≤ R →
      ∀ L : ℕ, 1 ≤ L →
        C L * Real.exp (-(compSeriesDecay 4 nu * R)) < (10 : ℝ) ^ (-15 : ℤ)) ∧
    -- (3) Vibe `{3,4,3,4}` Coxeter transport & unconditional cusp growth (`N_{D+1} ≥ 18 N_D`)
    ((∀ w : List (Fin 24),
       mat5Mul (mat5Transpose (evalTransportWord w))
         (mat5Mul twiceGram (evalTransportWord w)) = twiceGram) ∧
     (∀ D : ℕ, cuspShell (D + 1) ≥ 18 * cuspShell D) ∧
     (∀ D : ℕ, cuspShell D ≥ 18 ^ D)) := by
  refine ⟨thm_eg_all_loop_coxeter3434_counterterm_annihilation dK hSym hR0 hR1 hR2 hR3 hR4,
    thm_eg_finite_volume_congruence_all_loop_envelope, ?_,
    thm_cusp_growth_ge_18.2, thm_unconditional_cusp_shell_exp⟩
  intro w
  exact (thm_coxeter_word_lorentz_and_inverse w).1

/-! ## Section 4: All-Loop 4D Minkowski Subspace Counterterm Annihilation & Flat Dichotomy -/

/-- **Headline Theorem 4 (All-Loop 4D Minkowski Subspace Counterterm Annihilation):**
    For every loop order `L ≥ 1`, any symmetric `4 × 4` kinetic counterterm on the 4D
    Minkowski subspace `ℝ^{3,1} = e₄^⊥` invariant under the restricted `Γ_{e₄}` generators
    `{S₁, S₂, S₃, P₁₂, R₀, B₁}` has identically vanishing `η₄`-traceless part, paired with
    the all-loop interacting flat-vs-hyperbolic renormalization dichotomy (`O(4)` flat
    lattices permit nonzero `α · diag(4, 1, 1, 1, 1)` counterterms at every loop order). -/
theorem thm_vibe_leg_all_loop_minkowski4_counterterm_annihilation
    (dK4 : ℕ → Fin 4 → Fin 4 → ℝ)
    (hSym : ∀ L : ℕ, 1 ≤ L → IsSym4 (dK4 L))
    (hS1 : ∀ L : ℕ, 1 ≤ L → IsInvariant4 (restrict4 (signFlipMat 1)) (dK4 L))
    (hS2 : ∀ L : ℕ, 1 ≤ L → IsInvariant4 (restrict4 (signFlipMat 2)) (dK4 L))
    (hS3 : ∀ L : ℕ, 1 ≤ L → IsInvariant4 (restrict4 (signFlipMat 3)) (dK4 L))
    (hP12 : ∀ L : ℕ, 1 ≤ L → IsInvariant4 (restrict4 swap12Mat) (dK4 L))
    (hP23 : ∀ L : ℕ, 1 ≤ L → IsInvariant4 (restrict4 coxR0) (dK4 L))
    (hB1 : ∀ L : ℕ, 1 ≤ L → IsInvariant4 (restrict4 (pureBoost 1)) (dK4 L)) :
    (∀ L : ℕ, 1 ≤ L → ∀ i j : Fin 4, tracelessPart4 (dK4 L) i j = 0) ∧
    (∀ alpha : ℝ, alpha ≠ 0 →
      let dKFlat : Fin 5 → Fin 5 → ℝ := fun i j => alpha * flatObstructionTensor5 i j
      IsSym5 dKFlat ∧ IsEtaTraceless5 dKFlat ∧ dKFlat 0 0 ≠ 0 ∧
      ∀ Q : Fin 4 → Fin 4 → ℝ, IsOrth4 Q → IsInvariant5 (embedSpatial5 Q) dKFlat) :=
  ⟨thm_eg_all_loop_minkowski4_counterterm_annihilation dK4 hSym hS1 hS2 hS3 hP12 hP23 hB1,
    thm_eg_all_loop_flat_vs_hyperbolic_dichotomy.1⟩

/-! ## Section 5: Unified Master Certificate & Candid Scope Boundary -/

/-- **Headline Theorem 5 (Unified Master Certificate & Candid Scope Boundary):**
    Bundles the real-time Lorentzian Epstein-Glaser causal renormalization closure with Vibe's
    `{3,4,3,4}` Coxeter transport and `18^D` cusp growth alongside the certified three-tier
    scope boundary and an explicit mathematical witness of the flat-lattice obstruction.

    Does not prove: Non-perturbative interacting 4D Lorentzian QFT renormalization on a
    dynamical complex beyond perturbative Epstein-Glaser, or non-perturbative
    Osterwalder-Schrader positivity of the interacting clover term. -/
theorem thm_vibe_leg_master_certificate_and_scope_boundary :
    -- Tier A: Certified Epstein-Glaser & all-loop `{3,4,3,4}` counterterm protection
    (certifiedScopeBoundary.bogoliubovCausalityProved ∧
     certifiedScopeBoundary.rgCocycleProved ∧
     certifiedScopeBoundary.allLoopAnnihilationProved) ∧
    -- Tier A: Vibe `{3,4,3,4}` Coxeter transport & `18^D` cusp growth
    ((∀ w : List (Fin 24),
       mat5Mul (mat5Transpose (evalTransportWord w))
         (mat5Mul twiceGram (evalTransportWord w)) = twiceGram ∧
       mat5Mul (evalTransportWord w) (evalTransportWord (revAntipodal w)) = mat5Id) ∧
     (∀ D : ℕ, cuspShell (D + 1) ≥ 18 * cuspShell D) ∧
     (∀ D : ℕ, cuspShell D ≥ 18 ^ D)) ∧
    -- Tier B & Tier C candid scope boundary flags + flat-vs-hyperbolic separation witness
    (certifiedScopeBoundary.schwingerKeldyshAndAutomorphicTierB = true ∧
     certifiedScopeBoundary.continuumWightmanAndBackreactionOpen = true ∧
     (∀ alpha : ℝ, alpha ≠ 0 → alpha * flatObstructionTensor5 0 0 ≠ 0)) := by
  have hScope := thm_eg_scope_boundary_certified
  have hFlat := thm_eg_all_loop_flat_vs_hyperbolic_dichotomy.1
  refine ⟨⟨hScope.1, hScope.2.1, hScope.2.2.1⟩,
    ⟨?_, thm_cusp_growth_ge_18.2, thm_unconditional_cusp_shell_exp⟩,
    ⟨hScope.2.2.2.1, hScope.2.2.2.2, ?_⟩⟩
  · intro w
    exact ⟨(thm_coxeter_word_lorentz_and_inverse w).1,
      (thm_coxeter_word_lorentz_and_inverse w).2.1⟩
  · intro alpha hAlpha
    exact (hFlat alpha hAlpha).2.2.1

end LorentzianEpsteinGlaser3434Closure
end Vibe

end
