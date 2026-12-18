module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.Data.Nat.Prime.Basic
public import Mathlib.GroupTheory.Perm.Basic
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.PolarDeSitter3434CausalSetAndDTheoryQutrit
public import Vibe.SpectralActionNoGoAndDualCuspModularFlavor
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
import Mathlib.Topology.Order.IntermediateValue

/-!
# Bipartite `ℍ⁴ ↔ dS₄` `(24, 2)` Complex, `D₃ = FCC` Abelian `U(1)` Qutrit Legendre Dichotomy, Warped `ΔD = 5` Spectral Action, and `Spin(10)` `A₄` Type-I Seesaw Structure

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems verifying the exact
algebraic, spectral, and arithmetic cores of the zero-hack obstruction-breaking mechanisms.

Does not prove: Formal construction of general congruence quotients, non-perturbative 5D
non-Abelian `SU(2)`/`SU(3)` lattice Monte Carlo phase boundaries, a 5D `AdS₅` warped-bulk
Seeley-DeWitt heat-kernel lift of 4D `ℍ⁴` horosphere scaling, numerical Dedekind `η(τ)` `q`-series
or Takagi SVD fits, dynamical moduli stabilization of `τ_ℓ ≠ τ_ν`, or quark-sector CKM extensions.

Headline theorems:
1. `Vibe.WarpedSpectralActionBipartitePolarAndSeesawFlavor.thm_wsbs_bipartite_polar_24_2_incidence_and_congruence_systole_dichotomy`:
   - Exact `GL(5, ℤ)` adjacent-cell facet lift across `S₄`: `c₀ = baseCellCenter`,
     `c₁ = S₄ c₀` satisfy `gramPairing c₀ c₀ = -2`, `gramPairing c₁ c₁ = -2`,
     `gramPairing c₀ c₁ = -6` (`⟨c₀, c₁⟩_{4,1} = -3`), exact half-difference polar wall projection
     `c₁ - c₀ = 2 • n₀` (`π({c₀, c₁}) = ±(c₁ - c₀) / 2 = ±n₀ ∈ W ⊂ dS₄`), and exact
     `O⁺(4, 1)` equivariance under every finite Coxeter word `w : List (Fin 5)`;
   - Exact finite-degree `(24, 2)` bipartite handshaking identity (`|C| * 24 = |E| = |F| * 2`,
     `|F| = 12 * |C|`, exact 2-edge facet fiber `{e, partner e}`), arithmetic handshaking check for
     the `|C| = 90` target counts (`90 * 24 = 2160 = 1080 * 2`) plus explicit non-empty 2-cell
     24-facet double-cover complex instantiation (`doubleCoverBipartite24_2Complex`) proving
     non-vacuity, exact unitarity (`U† U = I = U U†`), `ℓ²` inner-product preservation, exact
     memoryless reversal (`U_bipartite⁻¹ ∘ U_bipartite = id`), and exact graph-automorphism
     covariance of `U_bipartite(θ) = U_wall(θ) ∘ U_cell` on any finite `(24, 2)` bipartite complex;
   - Exact 4D `SO⁺(4, 1)` congruence-systole bridge and dichotomy: every congruence element
     `γ = I + p A ∈ Γ(p)` preserving `gramV` for an odd prime `p ≥ 3` satisfies
     `p² ∣ (Tr(γ) - 5)` and `p⁴ ∣ sumPrincipalMinors4 (p • A)`; for any 4D `SO⁺(4, 1)` loxodromic
     screw motion with translation length `ℓ > 0` (`u = 2 (cosh ℓ - 1) > 0`) and transverse
     rotation `φ` (`v = 2 (cos φ - 1) ∈ [-4, 0]`) matching `u + v = Tr(γ) - 5` and
     `u * v = sumPrincipalMinors4 (p • A)`, the shifted characteristic polynomial expands as
     `s (s² - u s - u)(s² - v s - v)` and forces `p² ≤ u` hence `arccosh(1 + p² / 2) ≤ ℓ`;
     moreover `arccosh(1 + p² / 2)` is strictly pinched in `(2 log p, 2 log p + 1)` for all
     `p ≥ 3`, whereas `{3,4,3,4}` cusp horizon scaling `18^{D/2}` uniquely brackets the
     Planck-to-Hubble ratio `1.028 × 10^{61}` (and `√(3 M_Pl⁴ / (8 π ρ_Λ))`) at `D ∈ {97, 98}`
     (`10^{121} < 18^{97} < (1.028 × 10^{61})² < 1.057 × 10^{122} < 18^{98}`).
2. `Vibe.WarpedSpectralActionBipartitePolarAndSeesawFlavor.thm_wsbs_d3_abelian_qutrit_legendre_dichotomy_and_warped_delta5_spectral_action`:
   - Exact `D₃ = FCC` 3D horosphere root geometry (`12` distinct roots `{±e_i ± e_j | i < j}`,
     `4` triangles per link, `24` origin-incident triangles / `8` per site, magnetic flux
     normalization `bNorm = 1/2` per plane, electric kinetic normalization `eNorm = 2` per axis,
     ratio `eNorm / bNorm = 4`);
   - Exact `(d + 1)`D Hamiltonian-to-Lagrangian Legendre transform for Abelian `U(1)` spin-`1`
     quantum link mean-field theory: maximizing `p v - (g_lat² / 2) c_E p²` puts `1 / c_E` in the
     electric kinetic term of `L_site = (1 / (2 g_lat²)) [(eNorm / c_E) (∂_t A)² - c_B bNorm B²]`,
     so unit wave speed `c_{d+1}² = 1` fixes ONLY the product `c_E * c_B = eNorm / bNorm`
     (`4` on `D₃` in `3 + 1D`, `3` on `D₄` in `4 + 1D`), NOT the ratio `c_E / c_B`;
   - Exact `(c_E, c_B)`-invariant continuum coupling normalization and Abelian `U(1)` spin-`1`
     qutrit single-link mean-field dichotomy across `D_d` vs `ℤ^d` (`d ≥ 3`): for physical
     continuum coupling `g_cont² = a^{d - 3} (v₀ / (c_B bNorm)) g_lat²` (with primitive cell volume
     `v₀(D_d) = 2^{1 - d/2}`, `v₀(D₃) = 1 / √2`, `v₀(D₄) = 1 / 2`), `c_B` cancels identically from
     the unit-wave-speed threshold, giving
     `(g_{cont,c}²(D_d, c = 1))⁴ = (n_p² / 2) v₀⁴ / (eNorm² bNorm²) = 2^{9 - 2d} / (d - 1)² < 16 (d - 1)² / 27 = (g_{c}²(ℤ^d))⁴`
     for EVERY `d ≥ 3`:
     - In `3 + 1D` (`D₃` vs `ℤ³`, dimensionless `g₄²`, `c₄`): true continuum matching (`v₀ = 1/√2`)
       gives `(g_{cont,c}²(D₃, c₄ = 1))⁴ = 2 < 64 / 27` (honest negative shrink); omitting `v₀`
       (per-site `c_B = 2, c_E = 2`) gives `(g_{site,c}²)⁴ = 8 > 64 / 27`; raw unnormalized
       `c_B = 1, c_E = 4` gives `1 / 2`; bare anisotropic `c_B = 1, c_E = 1` (`c₄ = 1/2 ≠ 1`)
       gives `8` with bare ratio `(27 / 8)^{1/4} > 1.35`;
     - In `4 + 1D` (`D₄` vs `ℤ⁴`, `g₅²` of dimension `[a]`, `c₅`): per-site (`c_B = 1, c_E = 3`)
       gives `32 / 9 < 16 / 3`, matched-site-density (`g_cont² / V_site^{1/4}`) gives
       `4 / 9 < 16 / 3`, and fixed-link-length (`g_cont² / a`, `c_B = 1/2, c_E = 6`) gives
       `2 / 9 < 16 / 3` — every isotropic normalization shrinks strictly below `ℤ⁴`;
   - Perturbative 2-loop 4D `SU(3)` D-theory correlation length reusing
     `Vibe.PolarDeSitter3434CausalSetAndDTheoryQutrit.dTheoryTwoLoopLogXi` directly (`+ (51 / 121)`
     two-loop log sign), proving `exp(dTheoryTwoLoopLogXi 3 2 13) > 10^{19}` at `L₅ = 13` layers
     for the benchmark input `e₅² = 2`;
   - Exact algebraic/arithmetic scale-matching identity under the warped `{3,4,3,4}` `ΔD = 5`
     spectral-action ansatz `Λ_UV = 18^{ΔD/3} M_GUT`: proves
     `123³ = 1860867 < 18⁵ = 1889568 < 1906624 = 124³` hence `123 < 18^{5/3} < 124`, showing that
     under the single cutoff `f(x) = e^{-x}` (`f₂ / f₀ = 1`) and `α_GUT⁻¹ = 45.13`, multiplying the
     UV scale by `w(5)⁻¹ = 18^{5/3}` collapses the flat-4D `> 13,000×` `G_N` mismatch to strictly
     `< 1.18×` (`|M_Pl_pred / M_Pl_obs - 1| < 1/10` and `|M_GUT_pred / M_GUT_obs - 1| < 1/10`).
3. `Vibe.WarpedSpectralActionBipartitePolarAndSeesawFlavor.thm_wsbs_spin10_a4_p1_singlet_bilinear_and_rational_z6_seesaw_structure`:
   - Exact `A₄` singlet bilinear matrices `P₁ = !![1,0,0; 0,0,1; 0,1,0]` and
     `P_{1''} = !![0,0,1; 0,1,0; 1,0,0]` (plus `P_{1'}`) over `ℂ`: proves `P₁ᵀ = P₁`, `P₁² = 1`,
     exact `A₄` covariance `ρ₃(S)ᵀ P₁ ρ₃(S) = P₁` and `ρ₃(T)ᵀ P₁ ρ₃(T) = P₁`, exact
     non-covariance of `I₃` (`ρ₃(T)ᵀ I₃ ρ₃(T) ≠ I₃`), exact `S`-invariance and `(1'' × 1') → 1`
     `T`-covariance of `P_{1''}` (`ρ₃(T)ᵀ P_{1''} ρ₃(T) = ω² • P_{1''}` so
     `ρ₃(T)ᵀ ((ω y) • P_{1''}) ρ₃(T) = y • P_{1''}`, while `ρ₃(T)ᵀ P_{1'} ρ₃(T) = ω • P_{1'}`),
     and exact `Spin(10)` `10_H ⊕ 126_H` Type-I Seesaw symmetry preservation and weight-`2k`
     `Γ₃ ≅ A₄` covariance of `M_ν = -(M_Dᵀ P₁ M_D)` (instantiated directly on the pure-symmetric
     `Seesaw E2s` Dirac ansatz);
   - Exact `ringZ72Inv6 = ℤ[ζ₇₂][1/6]` membership and upper-half-plane distinctness of the winning
     dual moduli `τ_ℓ = ω + i / 108` and `τ_ν = i + (1 + i) / (12 √2)`, plus exact `ℤ[1/6]`
     membership and `O(1)` boundedness of the five zero-continuous-parameter rational couplings
     `(1, 7/12, 7/12, 7/3, 1/2)`.

Detailed scope exclusions:
- Formal construction of the `p = 3` congruence quotient and its orbit cardinalities (`90` cells,
  `72` mod-3 walls) or congruence quotients for general primes `p`, Jordan-normal-form spectral
  decomposition of an arbitrary non-elliptic `γ ∈ SO⁺(4, 1)` into eigenvalues
  `{e^ℓ, e^{-ℓ}, e^{iφ}, e^{-iφ}, 1}` (taken as hypothesis in the loxodromic systole lemma),
  discrete Sorkin-Johnston Wightman eigenvalue diagonalization on causal diamonds, equivalence of
  bipartite external-beat evolution with intrinsic `dS₄` lightcone propagation, or a dynamical
  selection mechanism for the cosmological depth `D ∈ {97, 98}`;
- Non-perturbative 5D lattice Monte Carlo phase diagrams for non-Abelian `SU(2)`/`SU(3)` quantum
  link models beyond Abelian `U(1)` spin-`1` single-link mean-field theory, or derivation of the
  illustrative perturbative benchmark input `e₅² = 2` (which lies outside the continuum-isotropic
  Abelian `U(1)` spin-`1` MF bound) from a proved non-Abelian `SU(3)` phase boundary;
- A 5D warped-bulk Seeley-DeWitt heat-kernel derivation explaining why `a₂` sits at `Λ_UV` while
  GUT breaking sits at `w(5) Λ_UV` with unchanged `α_GUT⁻¹ = 45.13`, absence of bulk or
  Kaluza-Klein logarithmic gauge running across the `ln(18^{5/3}) ≈ 4.82` e-fold warped throat, a
  5D `ℍ⁵` / `AdS₅` bulk lift of 4D `ℍ⁴` `{3,4,3,4}` (since `18^{ΔD/3}` is the 3D horosphere linear
  scaling of 4D `ℍ⁴`), 2-loop RGE numerical integration of the warped Higgs/radion portal, or UV
  Planck-brane cosmological-constant tension cancellation (`σ_UV = σ_RS`, where full-trace `a₀`
  carries `cVacFull = 24 / π²`, giving prefactor `3 / π` in `bareVacuumDensity` after gauge
  matching `f₀ = (π / 8) α_GUT⁻¹`);
- Numerical Dedekind `η(τ)` `q`-series evaluation, Takagi SVD fits (`χ²/DoF = 0.99`, `δ_CP`,
  `Σ m_ν`), dynamical moduli stabilization of `τ_ℓ ≠ τ_ν`, discrete look-elsewhere corrections,
  RGE running from `M_GUT` to `M_Z`, or quark-sector CKM extensions (computed in the companion
  TypeScript laboratory or open).
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace WarpedSpectralActionBipartitePolarAndSeesawFlavor

open scoped BigOperators Matrix ComplexConjugate
open Vibe.PolarDeSitter3434CausalSetAndDTheoryQutrit
  (gramV gramPairing coxeterGen evalWord applyWord baseCellCenter baseFacetNormal IsOnDS4
    polarOrbit IsOrthochronous41 qutritGroundExpectation HasQutritCoulombSolution
    dTheoryTwoLoopLogXi
    thm_pdsq_integer_gl5z_coxeter3434_and_polar_ds4_discreteness
    thm_pdsq_polar_ds4_causal_diamonds_finite_and_stabilizer_obstruction)
open Vibe.SpectralActionNoGoAndDualCuspModularFlavor
  (expCutoff spectralMomentF0 spectralMomentF2 spectralPlanckMassSq spectralPlanckMass
    requiredMomentRatio observedPlanckMassGeV patiSalamGutScaleGeV
    observedDarkEnergyDensityGeV4
    thm_sadm_spectral_action_gravity_gut_mismatch_and_sigma_portal_ceiling
    thm_sadm_dual_cusp_z72_modular_weights_2_6_14_and_u_ext_reduction)
open Work.ConnesOrderOneUnrestrictedAndLorentzBoostGroup (ringZ72Inv6)
open Work.ModularFlavorGamma3Spin10TwoLoopCouplingsAndSelfDualD4
  (omega3 rho3S rho3T a4YukawaMat
    thm_gamma3_a4_modular_flavor_fixed_points_and_hierarchy_scaling)

/-! ## Section 1: Exact `GL(5, ℤ)` Bipartite `(24, 2)` Complex and Congruence-Systole Dichotomy -/

/-- Base polar wall normal `n₀ = (0, 0, 0, 0, 1) ∈ ℤ⁵ ∩ dS₄` (alias of `baseFacetNormal`). -/
def baseWallNormal : Fin 5 → ℤ :=
  baseFacetNormal

/-- Adjacent 24-cell center `c₁ = S₄ c₀ = (2, 4, 3, 2, 3) ∈ ℤ⁵ ∩ ℍ⁴` obtained by reflecting
    `baseCellCenter` across the base octahedral facet wall `n₀`. -/
def adjacentCellCenter : Fin 5 → ℤ :=
  (coxeterGen 4).mulVec baseCellCenter

/-- Canonical polar facet-to-wall projection `π({c_a, c_b}) = (c_b - c_a) / 2` mapping an ordered
    pair of adjacent 24-cell centers in `ℍ⁴` to its separating wall normal in `ℤ⁵ ∩ dS₄`. -/
def polarFacetProjection (ca cb : Fin 5 → ℤ) : Fin 5 → ℤ :=
  fun i => (cb i - ca i) / 2

/-- Finite `(24, 2)` bipartite cell-facet incidence complex `(C ⊔ F, E)` with exact cell degree
    `24`, exact facet degree `2`, and fixed-point-free facet-partner involution `partner`. -/
structure FiniteBipartite24_2Complex (C F E : Type*) [Fintype C] [Fintype F] [Fintype E]
    [DecidableEq C] [DecidableEq F] [DecidableEq E] where
  cellOf : E → C
  facetOf : E → F
  partner : E → E
  cell_deg_24 : ∀ c : C, (Finset.univ.filter (fun e : E => cellOf e = c)).card = 24
  facet_deg_2 : ∀ f : F, (Finset.univ.filter (fun e : E => facetOf e = f)).card = 2
  partner_invol : ∀ e : E, partner (partner e) = e
  partner_ne : ∀ e : E, partner e ≠ e
  partner_same_facet : ∀ e : E, facetOf (partner e) = facetOf e

/-- Explicit non-empty finite `(24, 2)` bipartite complex on `2` cells (`Fin 2`), `24` shared
    facets (`Fin 24`), and `48` oriented incidences (`Fin 2 × Fin 24`), with fixed-point-free
    facet-partner involution swapping the two cells across each facet. Witnesses non-vacuity of
    `FiniteBipartite24_2Complex`. -/
def doubleCoverBipartite24_2Complex :
    FiniteBipartite24_2Complex (Fin 2) (Fin 24) (Fin 2 × Fin 24) where
  cellOf := Prod.fst
  facetOf := Prod.snd
  partner := fun e => (⟨1 - e.1.val, by omega⟩, e.2)
  cell_deg_24 := by
    intro c
    have hEq :
        Finset.univ.filter (fun e : Fin 2 × Fin 24 => e.1 = c) =
          ({c} : Finset (Fin 2)) ×ˢ (Finset.univ : Finset (Fin 24)) := by
      ext ⟨a, b⟩
      simp [eq_comm]
    rw [hEq, Finset.card_product, Finset.card_singleton, Finset.card_univ, Fintype.card_fin]
  facet_deg_2 := by
    intro f
    have hEq :
        Finset.univ.filter (fun e : Fin 2 × Fin 24 => e.2 = f) =
          (Finset.univ : Finset (Fin 2)) ×ˢ ({f} : Finset (Fin 24)) := by
      ext ⟨a, b⟩
      simp [eq_comm]
    rw [hEq, Finset.card_product, Finset.card_univ, Fintype.card_fin, Finset.card_singleton]
  partner_invol := by
    intro ⟨⟨c, hc⟩, f⟩
    apply Prod.ext
    · apply Fin.ext
      dsimp only
      omega
    · rfl
  partner_ne := by
    intro ⟨⟨c, hc⟩, f⟩ h
    have h1 := congrArg (fun x : Fin 2 × Fin 24 => x.1.val) h
    dsimp only at h1
    omega
  partner_same_facet := by
    intro ⟨_, _⟩
    rfl

/-- Block-diagonal `24 × 24` `W(F₄)`-covariant cell Grover coin `(1/12) J₂₄ - I₂₄` acting on the
    oriented edge Hilbert space `E → ℂ`. -/
def bipartiteCellCoinMat {C E : Type*} [DecidableEq C] [DecidableEq E]
    (cellOf : E → C) : Matrix E E ℂ :=
  fun e₁ e₂ =>
    (if cellOf e₁ = cellOf e₂ then (1 / 12 : ℂ) else 0) - (if e₁ = e₂ then 1 else 0)

/-- Block-diagonal `2 × 2` symmetric unitary facet-wall scattering matrix
    `[[cos θ, i sin θ], [i sin θ, cos θ]]` pairing each edge `e` with `partner e`. -/
def bipartiteWallScatterMat {E : Type*} [DecidableEq E]
    (partner : E → E) (θ : ℝ) : Matrix E E ℂ :=
  fun e₁ e₂ =>
    (if e₁ = e₂ then (Real.cos θ : ℂ) else 0) +
      (if partner e₁ = e₂ then Complex.I * (Real.sin θ : ℂ) else 0)

/-- Two-step bipartite unitary evolution operator `U_bipartite(θ) = U_wall(θ) ∘ U_cell`. -/
def bipartiteStepMat {C E : Type*} [Fintype E] [DecidableEq C] [DecidableEq E]
    (cellOf : E → C) (partner : E → E) (θ : ℝ) : Matrix E E ℂ :=
  bipartiteWallScatterMat partner θ * bipartiteCellCoinMat cellOf

/-- Exact memoryless inverse bipartite operator `U_bipartite⁻¹(θ) = U_cell ∘ U_wall(-θ)`. -/
def bipartiteInvMat {C E : Type*} [Fintype E] [DecidableEq C] [DecidableEq E]
    (cellOf : E → C) (partner : E → E) (θ : ℝ) : Matrix E E ℂ :=
  bipartiteCellCoinMat cellOf * bipartiteWallScatterMat partner (-θ)

/-- Permutation representation matrix `P_σ` of an edge permutation `σ : Equiv.Perm E`. -/
def edgePermMat {E : Type*} [DecidableEq E] (σ : Equiv.Perm E) : Matrix E E ℂ :=
  fun e₁ e₂ => if σ e₂ = e₁ then 1 else 0

/-- Exact inverse hyperbolic cosine `arccosh(x) = ln(x + √(x² - 1))` for `x ≥ 1`. -/
def arccosh (x : ℝ) : ℝ :=
  Real.log (x + Real.sqrt (x ^ 2 - 1))

/-- Sum of the five `4 × 4` principal minors `e₄(M) = ∑_{i=0}^4 det(M^{(i)})` of a `5 × 5`
    integer matrix `M` (the degree-`4` elementary symmetric invariant of its eigenvalues, matching
    the `+s¹` coefficient of `det(s I - M)`). -/
def sumPrincipalMinors4 (M : Matrix (Fin 5) (Fin 5) ℤ) : ℤ :=
  ∑ i : Fin 5, (M.submatrix i.succAbove i.succAbove).det

/-- Observed de Sitter Hubble-to-Planck length ratio anchor `1.028 × 10^{61}`. -/
def observedHubbleOverPlanckRatio : ℝ :=
  (1028 : ℝ) / 1000 * (10 : ℝ) ^ 61

/-- Squared empirical de Sitter Hubble-to-Planck ratio `3 M_Pl⁴ / (8 π ρ_Λ)` from the exact
    `M_Pl` and `ρ_Λ` anchors of `Vibe.SpectralActionNoGoAndDualCuspModularFlavor`. -/
def empiricalHubbleOverPlanckSq : ℝ :=
  3 * observedPlanckMassGeV ^ 4 / (8 * Real.pi * observedDarkEnergyDensityGeV4)

private def gramVInv2 : Matrix (Fin 5) (Fin 5) ℤ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 0
    | 0, 1 => 2
    | 0, 2 => 2
    | 0, 3 => 2
    | 0, 4 => 2
    | 1, 0 => 2
    | 1, 1 => 4
    | 1, 2 => 4
    | 1, 3 => 4
    | 1, 4 => 4
    | 2, 0 => 2
    | 2, 1 => 4
    | 2, 2 => 3
    | 2, 3 => 3
    | 2, 4 => 3
    | 3, 0 => 2
    | 3, 1 => 4
    | 3, 2 => 3
    | 3, 3 => 2
    | 3, 4 => 2
    | 4, 0 => 2
    | 4, 1 => 4
    | 4, 2 => 3
    | 4, 3 => 2
    | 4, 4 => 1
    | _, _ => 0

private theorem gramVInv2_mul_gramV :
    gramVInv2 * gramV = (-2 : ℤ) • (1 : Matrix (Fin 5) (Fin 5) ℤ) := by
  ext i j
  fin_cases i <;> fin_cases j <;> decide

private theorem gramV_mul_gramVInv2 :
    gramV * gramVInv2 = (-2 : ℤ) • (1 : Matrix (Fin 5) (Fin 5) ℤ) := by
  ext i j
  fin_cases i <;> fin_cases j <;> decide

private theorem adjacent_cell_base_identities :
    gramPairing baseCellCenter baseCellCenter = -2 ∧
    gramPairing adjacentCellCenter adjacentCellCenter = -2 ∧
    gramPairing baseCellCenter adjacentCellCenter = -6 ∧
    (gramPairing baseCellCenter adjacentCellCenter : ℝ) / 2 = -3 ∧
    adjacentCellCenter - baseCellCenter = (2 : ℤ) • baseWallNormal ∧
    polarFacetProjection baseCellCenter adjacentCellCenter = baseWallNormal ∧
    polarFacetProjection adjacentCellCenter baseCellCenter = -baseWallNormal ∧
    IsOnDS4 baseWallNormal ∧
    IsOnDS4 (-baseWallNormal) := by
  have h00 : gramPairing baseCellCenter baseCellCenter = -2 := by decide
  have h11 : gramPairing adjacentCellCenter adjacentCellCenter = -2 := by decide
  have h01 : gramPairing baseCellCenter adjacentCellCenter = -6 := by decide
  have hDiff : adjacentCellCenter - baseCellCenter = (2 : ℤ) • baseWallNormal := by
    ext i
    fin_cases i <;> decide
  have hProj : polarFacetProjection baseCellCenter adjacentCellCenter = baseWallNormal := by
    ext i
    fin_cases i <;> decide
  have hProjNeg : polarFacetProjection adjacentCellCenter baseCellCenter = -baseWallNormal := by
    ext i
    fin_cases i <;> decide
  have hDS4 : IsOnDS4 baseWallNormal := by
    unfold IsOnDS4 baseWallNormal
    decide
  have hDS4Neg : IsOnDS4 (-baseWallNormal) := by
    unfold IsOnDS4 baseWallNormal
    decide
  refine ⟨h00, h11, h01, ?_, hDiff, hProj, hProjNeg, hDS4, hDS4Neg⟩
  rw [h01]
  norm_num

private theorem gramPairing_applyWord_eq (w : List (Fin 5)) (x y : Fin 5 → ℤ) :
    gramPairing (applyWord w x) (applyWord w y) = gramPairing x y := by
  have hPres : (evalWord w)ᵀ * gramV * evalWord w = gramV :=
    (thm_pdsq_integer_gl5z_coxeter3434_and_polar_ds4_discreteness.2.2.2.2.2.2.1 w).1
  unfold gramPairing applyWord
  calc
    ((evalWord w).mulVec x) ⬝ᵥ gramV.mulVec ((evalWord w).mulVec y)
        = (gramV.mulVec ((evalWord w).mulVec y)) ⬝ᵥ ((evalWord w).mulVec x) := dotProduct_comm _ _
    _ = ((gramV.mulVec ((evalWord w).mulVec y)) ᵥ* evalWord w) ⬝ᵥ x := Matrix.dotProduct_mulVec _ _ _
    _ = ((evalWord w)ᵀ.mulVec (gramV.mulVec ((evalWord w).mulVec y))) ⬝ᵥ x := by
          rw [← Matrix.mulVec_transpose]
    _ = (((evalWord w)ᵀ * gramV * evalWord w).mulVec y) ⬝ᵥ x := by
          rw [Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, Matrix.mul_assoc]
    _ = (gramV.mulVec y) ⬝ᵥ x := by rw [hPres]
    _ = x ⬝ᵥ gramV.mulVec y := dotProduct_comm _ _

private theorem adjacent_cell_equivariance (w : List (Fin 5)) :
    let ca := applyWord w baseCellCenter
    let cb := applyWord w adjacentCellCenter
    let nw := applyWord w baseWallNormal
    IsOrthochronous41 (evalWord w) ∧
    gramPairing ca ca = -2 ∧
    gramPairing cb cb = -2 ∧
    gramPairing ca cb = -6 ∧
    (gramPairing ca cb : ℝ) / 2 = -3 ∧
    cb - ca = (2 : ℤ) • nw ∧
    polarFacetProjection ca cb = nw ∧
    polarFacetProjection cb ca = -nw ∧
    IsOnDS4 nw ∧
    IsOnDS4 (-nw) ∧
    nw ∈ polarOrbit := by
  have hBase := adjacent_cell_base_identities
  have hOrth : IsOrthochronous41 (evalWord w) :=
    thm_pdsq_polar_ds4_causal_diamonds_finite_and_stabilizer_obstruction.2.2.1 w
  dsimp only
  have hDiff : applyWord w adjacentCellCenter - applyWord w baseCellCenter =
      (2 : ℤ) • applyWord w baseWallNormal := by
    unfold applyWord
    rw [← Matrix.mulVec_sub, hBase.2.2.2.2.1, Matrix.mulVec_smul]
  have hProj : polarFacetProjection (applyWord w baseCellCenter) (applyWord w adjacentCellCenter) =
      applyWord w baseWallNormal := by
    ext i
    unfold polarFacetProjection
    have hi : applyWord w adjacentCellCenter i - applyWord w baseCellCenter i =
        2 * applyWord w baseWallNormal i := by
      have := congrFun hDiff i
      simpa [Pi.sub_apply, Pi.smul_apply, smul_eq_mul] using this
    omega
  have hProjNeg :
      polarFacetProjection (applyWord w adjacentCellCenter) (applyWord w baseCellCenter) =
        -applyWord w baseWallNormal := by
    ext i
    unfold polarFacetProjection
    have hi : applyWord w adjacentCellCenter i - applyWord w baseCellCenter i =
        2 * applyWord w baseWallNormal i := by
      have := congrFun hDiff i
      simpa [Pi.sub_apply, Pi.smul_apply, smul_eq_mul] using this
    simp only [Pi.neg_apply]
    omega
  have hNegDS4 : IsOnDS4 (-applyWord w baseWallNormal) := by
    unfold IsOnDS4
    have hNegEq : -applyWord w baseWallNormal = applyWord w (-baseWallNormal) := by
      unfold applyWord
      rw [Matrix.mulVec_neg]
    rw [hNegEq, gramPairing_applyWord_eq]
    exact hBase.2.2.2.2.2.2.2.2
  refine ⟨hOrth, ?_, ?_, ?_, ?_, hDiff, hProj, hProjNeg, ?_, hNegDS4, ⟨w, rfl⟩⟩
  · rw [gramPairing_applyWord_eq]; exact hBase.1
  · rw [gramPairing_applyWord_eq]; exact hBase.2.1
  · rw [gramPairing_applyWord_eq]; exact hBase.2.2.1
  · rw [gramPairing_applyWord_eq, hBase.2.2.1]; norm_num
  · unfold IsOnDS4
    rw [gramPairing_applyWord_eq]
    exact hBase.2.2.2.2.2.2.2.1

private theorem bipartite_handshaking_and_facet_fibers
    {C F E : Type*} [Fintype C] [Fintype F] [Fintype E]
    [DecidableEq C] [DecidableEq F] [DecidableEq E]
    (K : FiniteBipartite24_2Complex C F E) :
    Fintype.card C * 24 = Fintype.card E ∧
    Fintype.card E = Fintype.card F * 2 ∧
    Fintype.card F = 12 * Fintype.card C ∧
    (∀ e : E, Finset.univ.filter (fun e' : E => K.facetOf e' = K.facetOf e) = {e, K.partner e}) := by
  have hCell : Fintype.card E = Fintype.card C * 24 := by
    have hPart := Finset.card_eq_sum_card_fiberwise (s := (Finset.univ : Finset E))
      (t := (Finset.univ : Finset C)) (f := K.cellOf) (fun e _ => Finset.mem_univ _)
    simp only [Finset.card_univ] at hPart
    rw [hPart]
    have hSum : ∑ c : C, (Finset.univ.filter (fun e : E => K.cellOf e = c)).card =
        ∑ _c : C, 24 := Finset.sum_congr rfl fun c _ => K.cell_deg_24 c
    rw [hSum, Finset.sum_const, Finset.card_univ, smul_eq_mul]
  have hFacet : Fintype.card E = Fintype.card F * 2 := by
    have hPart := Finset.card_eq_sum_card_fiberwise (s := (Finset.univ : Finset E))
      (t := (Finset.univ : Finset F)) (f := K.facetOf) (fun e _ => Finset.mem_univ _)
    simp only [Finset.card_univ] at hPart
    rw [hPart]
    have hSum : ∑ f : F, (Finset.univ.filter (fun e : E => K.facetOf e = f)).card =
        ∑ _f : F, 2 := Finset.sum_congr rfl fun f _ => K.facet_deg_2 f
    rw [hSum, Finset.sum_const, Finset.card_univ, smul_eq_mul]
  have hFiber : ∀ e : E,
      Finset.univ.filter (fun e' : E => K.facetOf e' = K.facetOf e) = {e, K.partner e} := by
    intro e
    have hSub : ({e, K.partner e} : Finset E) ⊆
        Finset.univ.filter (fun e' : E => K.facetOf e' = K.facetOf e) := by
      intro x hx
      simp only [Finset.mem_insert, Finset.mem_singleton] at hx
      simp only [Finset.mem_filter, Finset.mem_univ, true_and]
      rcases hx with rfl | rfl
      · rfl
      · exact K.partner_same_facet e
    have hCardPair : ({e, K.partner e} : Finset E).card = 2 :=
      Finset.card_pair (Ne.symm (K.partner_ne e))
    have hCardFib : (Finset.univ.filter (fun e' : E => K.facetOf e' = K.facetOf e)).card = 2 :=
      K.facet_deg_2 (K.facetOf e)
    exact (Finset.eq_of_subset_of_card_le hSub (by omega)).symm
  exact ⟨hCell.symm, hFacet, by omega, hFiber⟩

private theorem bipartiteCellCoinMat_hermitian {C E : Type*} [DecidableEq C] [DecidableEq E]
    (cellOf : E → C) :
    (bipartiteCellCoinMat cellOf)ᴴ = bipartiteCellCoinMat cellOf := by
  ext e₁ e₂
  simp only [Matrix.conjTranspose_apply, bipartiteCellCoinMat, star_sub]
  congr 1
  · by_cases h : cellOf e₂ = cellOf e₁
    · have h' : cellOf e₁ = cellOf e₂ := h.symm
      simp only [eq_true h, eq_true h', ↓reduceIte]
      simp
    · have h' : cellOf e₁ ≠ cellOf e₂ := fun heq => h heq.symm
      simp only [eq_false h, eq_false h', ↓reduceIte, star_zero]
  · by_cases h : e₂ = e₁
    · subst h; simp
    · have h' : e₁ ≠ e₂ := fun heq => h heq.symm
      simp [h, h']

private theorem bipartiteCellCoinMat_sq {C E : Type*} [Fintype E] [DecidableEq C] [DecidableEq E]
    (cellOf : E → C)
    (hDeg : ∀ c : C, (Finset.univ.filter (fun e : E => cellOf e = c)).card = 24) :
    bipartiteCellCoinMat cellOf * bipartiteCellCoinMat cellOf = 1 := by
  ext e₁ e₂
  simp only [Matrix.mul_apply, bipartiteCellCoinMat, Matrix.one_apply]
  have hExpand : ∀ k : E,
      ((if cellOf e₁ = cellOf k then (1 / 12 : ℂ) else 0) - (if e₁ = k then 1 else 0)) *
      ((if cellOf k = cellOf e₂ then (1 / 12 : ℂ) else 0) - (if k = e₂ then 1 else 0)) =
      (if cellOf e₁ = cellOf k then (1 / 12 : ℂ) else 0) *
        (if cellOf k = cellOf e₂ then (1 / 12 : ℂ) else 0) -
      (if cellOf e₁ = cellOf k then (1 / 12 : ℂ) else 0) * (if k = e₂ then 1 else 0) -
      (if e₁ = k then (1 : ℂ) else 0) * (if cellOf k = cellOf e₂ then (1 / 12 : ℂ) else 0) +
      (if e₁ = k then (1 : ℂ) else 0) * (if k = e₂ then 1 else 0) := by
    intro k; ring
  simp_rw [hExpand, Finset.sum_add_distrib, Finset.sum_sub_distrib]
  have hS1 :
      ∑ k : E, (if cellOf e₁ = cellOf k then (1 / 12 : ℂ) else 0) *
        (if cellOf k = cellOf e₂ then (1 / 12 : ℂ) else 0) =
      if cellOf e₁ = cellOf e₂ then (1 / 6 : ℂ) else 0 := by
    by_cases hC : cellOf e₁ = cellOf e₂
    · simp only [hC, ↓reduceIte]
      have hTerm : ∀ k : E,
          (if cellOf e₂ = cellOf k then (1 / 12 : ℂ) else 0) *
            (if cellOf k = cellOf e₂ then (1 / 12 : ℂ) else 0) =
          if cellOf k = cellOf e₂ then (1 / 144 : ℂ) else 0 := by
        intro k
        by_cases hk : cellOf k = cellOf e₂
        · simp only [hk, ↓reduceIte]; norm_num
        · have hk' : cellOf e₂ ≠ cellOf k := fun heq => hk heq.symm
          simp [hk, hk']
      simp_rw [hTerm]
      rw [← Finset.sum_filter, Finset.sum_const, hDeg (cellOf e₂), nsmul_eq_mul]
      norm_num
    · simp only [hC, ↓reduceIte]
      refine Finset.sum_eq_zero fun k _ => ?_
      by_cases hk : cellOf e₁ = cellOf k
      · have hk2 : cellOf k ≠ cellOf e₂ := by rw [← hk]; exact hC
        simp [hk, hk2]
      · simp [hk]
  have hS2 :
      ∑ k : E, (if cellOf e₁ = cellOf k then (1 / 12 : ℂ) else 0) * (if k = e₂ then 1 else 0) =
      if cellOf e₁ = cellOf e₂ then (1 / 12 : ℂ) else 0 := by
    rw [Finset.sum_eq_single e₂]
    · simp
    · intro k _ hk; simp [hk]
    · intro h; exact absurd (Finset.mem_univ e₂) h
  have hS3 :
      ∑ k : E, (if e₁ = k then (1 : ℂ) else 0) * (if cellOf k = cellOf e₂ then (1 / 12 : ℂ) else 0) =
      if cellOf e₁ = cellOf e₂ then (1 / 12 : ℂ) else 0 := by
    rw [Finset.sum_eq_single e₁]
    · simp
    · intro k _ hk; simp [Ne.symm hk]
    · intro h; exact absurd (Finset.mem_univ e₁) h
  have hS4 :
      ∑ k : E, (if e₁ = k then (1 : ℂ) else 0) * (if k = e₂ then 1 else 0) =
      if e₁ = e₂ then 1 else 0 := by
    rw [Finset.sum_eq_single e₁]
    · simp
    · intro k _ hk; simp [Ne.symm hk]
    · intro h; exact absurd (Finset.mem_univ e₁) h
  rw [hS1, hS2, hS3, hS4]
  by_cases hC : cellOf e₁ = cellOf e₂
  · simp only [hC, ↓reduceIte]; ring
  · simp only [hC, ↓reduceIte]; ring

private theorem bipartiteWallScatterMat_conjTranspose {E : Type*} [DecidableEq E]
    (partner : E → E) (hInvol : ∀ e : E, partner (partner e) = e) (θ : ℝ) :
    (bipartiteWallScatterMat partner θ)ᴴ = bipartiteWallScatterMat partner (-θ) := by
  ext e₁ e₂
  simp only [Matrix.conjTranspose_apply, bipartiteWallScatterMat, star_add, Real.cos_neg,
    Real.sin_neg]
  congr 1
  · by_cases h : e₂ = e₁
    · simp only [eq_true h, eq_true h.symm, ↓reduceIte, Complex.star_def, Complex.conj_ofReal]
    · have h' : e₁ ≠ e₂ := fun heq => h heq.symm
      simp only [eq_false h, eq_false h', ↓reduceIte, star_zero]
  · have hEquiv : partner e₂ = e₁ ↔ partner e₁ = e₂ := by
      constructor
      · intro h; rw [← h, hInvol]
      · intro h; rw [← h, hInvol]
    by_cases h : partner e₂ = e₁
    · have h' : partner e₁ = e₂ := hEquiv.mp h
      simp only [eq_true h, eq_true h', ↓reduceIte, star_mul', Complex.star_def,
        Complex.conj_ofReal, Complex.conj_I, Complex.ofReal_neg]
      ring
    · have h' : partner e₁ ≠ e₂ := fun heq => h (hEquiv.mpr heq)
      simp only [eq_false h, eq_false h', ↓reduceIte, star_zero]

private theorem bipartiteWallScatterMat_mul {E : Type*} [Fintype E] [DecidableEq E]
    (partner : E → E) (hInvol : ∀ e : E, partner (partner e) = e) (θ₁ θ₂ : ℝ) :
    bipartiteWallScatterMat partner θ₁ * bipartiteWallScatterMat partner θ₂ =
      bipartiteWallScatterMat partner (θ₁ + θ₂) := by
  ext e₁ e₂
  simp only [Matrix.mul_apply, bipartiteWallScatterMat]
  have hExpand : ∀ k : E,
      ((if e₁ = k then (Real.cos θ₁ : ℂ) else 0) +
        (if partner e₁ = k then Complex.I * (Real.sin θ₁ : ℂ) else 0)) *
      ((if k = e₂ then (Real.cos θ₂ : ℂ) else 0) +
        (if partner k = e₂ then Complex.I * (Real.sin θ₂ : ℂ) else 0)) =
      (if e₁ = k then (Real.cos θ₁ : ℂ) else 0) * (if k = e₂ then (Real.cos θ₂ : ℂ) else 0) +
      (if e₁ = k then (Real.cos θ₁ : ℂ) else 0) *
        (if partner k = e₂ then Complex.I * (Real.sin θ₂ : ℂ) else 0) +
      (if partner e₁ = k then Complex.I * (Real.sin θ₁ : ℂ) else 0) *
        (if k = e₂ then (Real.cos θ₂ : ℂ) else 0) +
      (if partner e₁ = k then Complex.I * (Real.sin θ₁ : ℂ) else 0) *
        (if partner k = e₂ then Complex.I * (Real.sin θ₂ : ℂ) else 0) := by
    intro k; ring
  simp_rw [hExpand, Finset.sum_add_distrib]
  have h1 :
      ∑ k : E, (if e₁ = k then (Real.cos θ₁ : ℂ) else 0) *
        (if k = e₂ then (Real.cos θ₂ : ℂ) else 0) =
      if e₁ = e₂ then (Real.cos θ₁ : ℂ) * (Real.cos θ₂ : ℂ) else 0 := by
    rw [Finset.sum_eq_single e₁]
    · by_cases h : e₁ = e₂ <;> simp [h]
    · intro k _ hk; simp [Ne.symm hk]
    · intro h; exact absurd (Finset.mem_univ e₁) h
  have h2 :
      ∑ k : E, (if e₁ = k then (Real.cos θ₁ : ℂ) else 0) *
        (if partner k = e₂ then Complex.I * (Real.sin θ₂ : ℂ) else 0) =
      if partner e₁ = e₂ then (Real.cos θ₁ : ℂ) * (Complex.I * (Real.sin θ₂ : ℂ)) else 0 := by
    rw [Finset.sum_eq_single e₁]
    · by_cases h : partner e₁ = e₂ <;> simp [h]
    · intro k _ hk; simp [Ne.symm hk]
    · intro h; exact absurd (Finset.mem_univ e₁) h
  have h3 :
      ∑ k : E, (if partner e₁ = k then Complex.I * (Real.sin θ₁ : ℂ) else 0) *
        (if k = e₂ then (Real.cos θ₂ : ℂ) else 0) =
      if partner e₁ = e₂ then Complex.I * (Real.sin θ₁ : ℂ) * (Real.cos θ₂ : ℂ) else 0 := by
    rw [Finset.sum_eq_single (partner e₁)]
    · by_cases h : partner e₁ = e₂ <;> simp [h]
    · intro k _ hk; simp [Ne.symm hk]
    · intro h; exact absurd (Finset.mem_univ (partner e₁)) h
  have h4 :
      ∑ k : E, (if partner e₁ = k then Complex.I * (Real.sin θ₁ : ℂ) else 0) *
        (if partner k = e₂ then Complex.I * (Real.sin θ₂ : ℂ) else 0) =
      if e₁ = e₂ then -(Real.sin θ₁ : ℂ) * (Real.sin θ₂ : ℂ) else 0 := by
    rw [Finset.sum_eq_single (partner e₁)]
    · rw [hInvol e₁]
      by_cases h : e₁ = e₂
      · simp only [h, ↓reduceIte]
        have hI2 : Complex.I * Complex.I = -1 := Complex.I_mul_I
        linear_combination (Real.sin θ₁ : ℂ) * (Real.sin θ₂ : ℂ) * hI2
      · simp [h]
    · intro k _ hk; simp [Ne.symm hk]
    · intro h; exact absurd (Finset.mem_univ (partner e₁)) h
  rw [h1, h2, h3, h4, Real.cos_add, Real.sin_add]
  push_cast
  by_cases hEq : e₁ = e₂
  · by_cases hP : partner e₁ = e₂
    · simp only [eq_true hEq, eq_true hP, ↓reduceIte]; ring
    · simp only [eq_true hEq, eq_false hP, ↓reduceIte]; ring
  · by_cases hP : partner e₁ = e₂
    · simp only [eq_false hEq, eq_true hP, ↓reduceIte]; ring
    · simp only [eq_false hEq, eq_false hP, ↓reduceIte]; ring

private theorem bipartiteWallScatterMat_zero {E : Type*} [DecidableEq E] (partner : E → E) :
    bipartiteWallScatterMat partner 0 = 1 := by
  ext e₁ e₂
  simp [bipartiteWallScatterMat, Matrix.one_apply]

private theorem star_mulVec_eq_vecMul_conjTranspose_gen {E : Type*} [Fintype E]
    (M : Matrix E E ℂ) (ψ : E → ℂ) :
    star (M *ᵥ ψ) = star ψ ᵥ* Mᴴ := by
  ext i
  simp only [Pi.star_apply, Matrix.mulVec, Matrix.vecMul, dotProduct,
    Matrix.conjTranspose_apply, star_sum, star_mul']
  refine Finset.sum_congr rfl fun j _ => ?_
  ring

private theorem bipartite_unitary_reversal_and_equivariance
    {C F E : Type*} [Fintype C] [Fintype F] [Fintype E]
    [DecidableEq C] [DecidableEq F] [DecidableEq E]
    (K : FiniteBipartite24_2Complex C F E) (θ : ℝ) :
    bipartiteInvMat K.cellOf K.partner θ = (bipartiteStepMat K.cellOf K.partner θ)ᴴ ∧
    (bipartiteStepMat K.cellOf K.partner θ)ᴴ * bipartiteStepMat K.cellOf K.partner θ = 1 ∧
    bipartiteStepMat K.cellOf K.partner θ * (bipartiteStepMat K.cellOf K.partner θ)ᴴ = 1 ∧
    bipartiteInvMat K.cellOf K.partner θ * bipartiteStepMat K.cellOf K.partner θ = 1 ∧
    bipartiteStepMat K.cellOf K.partner θ * bipartiteInvMat K.cellOf K.partner θ = 1 ∧
    (∀ ψ : E → ℂ,
      bipartiteInvMat K.cellOf K.partner θ *ᵥ (bipartiteStepMat K.cellOf K.partner θ *ᵥ ψ) = ψ ∧
      bipartiteStepMat K.cellOf K.partner θ *ᵥ (bipartiteInvMat K.cellOf K.partner θ *ᵥ ψ) = ψ) ∧
    (∀ ψ φ : E → ℂ,
      dotProduct (star (bipartiteStepMat K.cellOf K.partner θ *ᵥ ψ))
        (bipartiteStepMat K.cellOf K.partner θ *ᵥ φ) = dotProduct (star ψ) φ) ∧
    (∀ σ : Equiv.Perm E,
      (∀ e₁ e₂ : E, K.cellOf (σ e₁) = K.cellOf (σ e₂) ↔ K.cellOf e₁ = K.cellOf e₂) →
      (∀ e : E, K.partner (σ e) = σ (K.partner e)) →
      edgePermMat σ * bipartiteStepMat K.cellOf K.partner θ =
        bipartiteStepMat K.cellOf K.partner θ * edgePermMat σ) := by
  have hCH : (bipartiteCellCoinMat K.cellOf)ᴴ = bipartiteCellCoinMat K.cellOf :=
    bipartiteCellCoinMat_hermitian K.cellOf
  have hCSq : bipartiteCellCoinMat K.cellOf * bipartiteCellCoinMat K.cellOf = 1 :=
    bipartiteCellCoinMat_sq K.cellOf K.cell_deg_24
  have hWH : (bipartiteWallScatterMat K.partner θ)ᴴ = bipartiteWallScatterMat K.partner (-θ) :=
    bipartiteWallScatterMat_conjTranspose K.partner K.partner_invol θ
  have hWL : bipartiteWallScatterMat K.partner (-θ) * bipartiteWallScatterMat K.partner θ = 1 := by
    rw [bipartiteWallScatterMat_mul K.partner K.partner_invol, neg_add_cancel,
      bipartiteWallScatterMat_zero]
  have hWR : bipartiteWallScatterMat K.partner θ * bipartiteWallScatterMat K.partner (-θ) = 1 := by
    rw [bipartiteWallScatterMat_mul K.partner K.partner_invol, add_neg_cancel,
      bipartiteWallScatterMat_zero]
  have hInvEq : bipartiteInvMat K.cellOf K.partner θ = (bipartiteStepMat K.cellOf K.partner θ)ᴴ := by
    unfold bipartiteInvMat bipartiteStepMat
    rw [Matrix.conjTranspose_mul, hCH, hWH]
  have hUnitL : (bipartiteStepMat K.cellOf K.partner θ)ᴴ * bipartiteStepMat K.cellOf K.partner θ = 1 := by
    rw [← hInvEq]
    unfold bipartiteInvMat bipartiteStepMat
    calc
      bipartiteCellCoinMat K.cellOf * bipartiteWallScatterMat K.partner (-θ) *
          (bipartiteWallScatterMat K.partner θ * bipartiteCellCoinMat K.cellOf)
          = bipartiteCellCoinMat K.cellOf *
              (bipartiteWallScatterMat K.partner (-θ) * bipartiteWallScatterMat K.partner θ) *
              bipartiteCellCoinMat K.cellOf := by simp only [Matrix.mul_assoc]
      _ = bipartiteCellCoinMat K.cellOf * bipartiteCellCoinMat K.cellOf := by
            rw [hWL, Matrix.mul_one]
      _ = 1 := hCSq
  have hUnitR : bipartiteStepMat K.cellOf K.partner θ * (bipartiteStepMat K.cellOf K.partner θ)ᴴ = 1 := by
    rw [← hInvEq]
    unfold bipartiteInvMat bipartiteStepMat
    calc
      bipartiteWallScatterMat K.partner θ * bipartiteCellCoinMat K.cellOf *
          (bipartiteCellCoinMat K.cellOf * bipartiteWallScatterMat K.partner (-θ))
          = bipartiteWallScatterMat K.partner θ *
              (bipartiteCellCoinMat K.cellOf * bipartiteCellCoinMat K.cellOf) *
              bipartiteWallScatterMat K.partner (-θ) := by simp only [Matrix.mul_assoc]
      _ = bipartiteWallScatterMat K.partner θ * bipartiteWallScatterMat K.partner (-θ) := by
            rw [hCSq, Matrix.mul_one]
      _ = 1 := hWR
  have hInvL : bipartiteInvMat K.cellOf K.partner θ * bipartiteStepMat K.cellOf K.partner θ = 1 := by
    rw [hInvEq]; exact hUnitL
  have hInvR : bipartiteStepMat K.cellOf K.partner θ * bipartiteInvMat K.cellOf K.partner θ = 1 := by
    rw [hInvEq]; exact hUnitR
  refine ⟨hInvEq, hUnitL, hUnitR, hInvL, hInvR, ?_, ?_, ?_⟩
  · intro ψ
    constructor
    · rw [Matrix.mulVec_mulVec, hInvL, Matrix.one_mulVec]
    · rw [Matrix.mulVec_mulVec, hInvR, Matrix.one_mulVec]
  · intro ψ φ
    rw [star_mulVec_eq_vecMul_conjTranspose_gen, Matrix.dotProduct_mulVec,
      Matrix.vecMul_vecMul, hUnitL, Matrix.vecMul_one]
  · intro σ hCell hPart
    have hPermComm : ∀ M : Matrix E E ℂ, (∀ a b : E, M (σ a) (σ b) = M a b) →
        edgePermMat σ * M = M * edgePermMat σ := by
      intro M hM
      ext i j
      simp only [Matrix.mul_apply, edgePermMat]
      rw [Finset.sum_eq_single (σ⁻¹ i)]
      · rw [Finset.sum_eq_single (σ j)]
        · have hInv : σ (σ⁻¹ i) = i := σ.apply_symm_apply i
          simp only [hInv, ↓reduceIte, one_mul, mul_one]
          have hStep := hM (σ⁻¹ i) j
          rw [hInv] at hStep
          exact hStep.symm
        · intro k _ hk; simp [Ne.symm hk]
        · intro h; exact absurd (Finset.mem_univ (σ j)) h
      · intro k _ hk
        have hne : σ k ≠ i := fun heq => hk (by rw [← heq]; exact (σ.symm_apply_apply k).symm)
        simp [hne]
      · intro h; exact absurd (Finset.mem_univ (σ⁻¹ i)) h
    have hCellComm : edgePermMat σ * bipartiteCellCoinMat K.cellOf =
        bipartiteCellCoinMat K.cellOf * edgePermMat σ := by
      refine hPermComm _ fun a b => ?_
      simp only [bipartiteCellCoinMat, hCell a b, σ.injective.eq_iff]
    have hWallComm : edgePermMat σ * bipartiteWallScatterMat K.partner θ =
        bipartiteWallScatterMat K.partner θ * edgePermMat σ := by
      refine hPermComm _ fun a b => ?_
      simp only [bipartiteWallScatterMat, σ.injective.eq_iff, hPart a]
    unfold bipartiteStepMat
    calc
      edgePermMat σ * (bipartiteWallScatterMat K.partner θ * bipartiteCellCoinMat K.cellOf)
          = (edgePermMat σ * bipartiteWallScatterMat K.partner θ) * bipartiteCellCoinMat K.cellOf := by
              rw [Matrix.mul_assoc]
      _ = (bipartiteWallScatterMat K.partner θ * edgePermMat σ) * bipartiteCellCoinMat K.cellOf := by
              rw [hWallComm]
      _ = bipartiteWallScatterMat K.partner θ * (edgePermMat σ * bipartiteCellCoinMat K.cellOf) := by
              rw [Matrix.mul_assoc]
      _ = bipartiteWallScatterMat K.partner θ * (bipartiteCellCoinMat K.cellOf * edgePermMat σ) := by
              rw [hCellComm]
      _ = (bipartiteWallScatterMat K.partner θ * bipartiteCellCoinMat K.cellOf) * edgePermMat σ := by
              rw [Matrix.mul_assoc]

private theorem congruence_trace_mod_sq (p : ℕ) (hp : p.Prime) (hp3 : 3 ≤ p)
    (A : Matrix (Fin 5) (Fin 5) ℤ)
    (hPres : (1 + (p : ℤ) • A)ᵀ * gramV * (1 + (p : ℤ) • A) = gramV) :
    ((p : ℤ) ^ 2) ∣ (Matrix.trace (1 + (p : ℤ) • A) - 5) := by
  have hpNe : (p : ℤ) ≠ 0 := by exact_mod_cast hp.ne_zero
  have hExpand :
      (p : ℤ) • (Aᵀ * gramV + gramV * A) + ((p : ℤ) ^ 2) • (Aᵀ * gramV * A) = 0 := by
    have h1 :
        (1 + (p : ℤ) • A)ᵀ * gramV * (1 + (p : ℤ) • A) =
          gramV + (p : ℤ) • (Aᵀ * gramV + gramV * A) + ((p : ℤ) ^ 2) • (Aᵀ * gramV * A) := by
      rw [Matrix.transpose_add, Matrix.transpose_one, Matrix.transpose_smul]
      simp only [Matrix.add_mul, Matrix.mul_add, Matrix.one_mul, Matrix.mul_one,
        Matrix.smul_mul, Matrix.mul_smul, smul_add, smul_smul, sq]
      abel
    rw [h1] at hPres
    have hSub : gramV + ((p : ℤ) • (Aᵀ * gramV + gramV * A) + ((p : ℤ) ^ 2) • (Aᵀ * gramV * A)) =
        gramV + 0 := by
      simpa only [add_assoc, add_zero] using hPres
    exact add_left_cancel hSub
  have hLin : Aᵀ * gramV + gramV * A = -(p : ℤ) • (Aᵀ * gramV * A) := by
    ext i j
    have hij := congrFun (congrFun hExpand i) j
    simp only [Matrix.add_apply, Matrix.smul_apply, Matrix.zero_apply, smul_eq_mul, sq] at hij
    have hMul :
        (p : ℤ) * (((Aᵀ * gramV) i j + (gramV * A) i j) + (p : ℤ) * (Aᵀ * gramV * A) i j) = 0 := by
      linarith
    have hZero : ((Aᵀ * gramV) i j + (gramV * A) i j) + (p : ℤ) * (Aᵀ * gramV * A) i j = 0 :=
      (mul_eq_zero.mp hMul).resolve_left hpNe
    simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
    linarith
  have hTr1 : Matrix.trace (gramVInv2 * (Aᵀ * gramV + gramV * A)) = -4 * Matrix.trace A := by
    rw [Matrix.mul_add, Matrix.trace_add]
    have hTerm1 : Matrix.trace (gramVInv2 * (Aᵀ * gramV)) = -2 * Matrix.trace A := by
      rw [← Matrix.mul_assoc, Matrix.trace_mul_comm, ← Matrix.mul_assoc, gramV_mul_gramVInv2,
        Matrix.smul_mul, Matrix.one_mul, Matrix.trace_smul, Matrix.trace_transpose, smul_eq_mul]
    have hTerm2 : Matrix.trace (gramVInv2 * (gramV * A)) = -2 * Matrix.trace A := by
      rw [← Matrix.mul_assoc, gramVInv2_mul_gramV, Matrix.smul_mul, Matrix.one_mul,
        Matrix.trace_smul, smul_eq_mul]
    linarith
  have hTr2 : Matrix.trace (gramVInv2 * (Aᵀ * gramV + gramV * A)) =
      -(p : ℤ) * Matrix.trace (gramVInv2 * (Aᵀ * gramV * A)) := by
    rw [hLin, Matrix.mul_smul, Matrix.trace_smul, smul_eq_mul]
  have hDvd4 : (p : ℤ) ∣ 4 * Matrix.trace A := by
    refine ⟨Matrix.trace (gramVInv2 * (Aᵀ * gramV * A)), ?_⟩
    linarith
  have hNotDvd2 : ¬ ((p : ℤ) ∣ 2) := by
    intro h2
    have hNat : p ∣ 2 := Int.ofNat_dvd.mp h2
    have hLe : p ≤ 2 := Nat.le_of_dvd (by decide) hNat
    omega
  have hPrimeInt : Prime (p : ℤ) := Nat.prime_iff_prime_int.mp hp
  have hNotDvd4 : ¬ ((p : ℤ) ∣ 4) := by
    intro h4
    have h22 : (p : ℤ) ∣ 2 * 2 := by simpa using h4
    rcases hPrimeInt.dvd_or_dvd h22 with h2 | h2 <;> exact hNotDvd2 h2
  have hDvdTr : (p : ℤ) ∣ Matrix.trace A :=
    (hPrimeInt.dvd_or_dvd hDvd4).resolve_left hNotDvd4
  rcases hDvdTr with ⟨q, hq⟩
  refine ⟨q, ?_⟩
  have hTrOne : Matrix.trace (1 : Matrix (Fin 5) (Fin 5) ℤ) = 5 := by decide
  rw [Matrix.trace_add, hTrOne, Matrix.trace_smul, smul_eq_mul, hq]
  ring

private theorem arccosh_cosh_and_systole_bounds :
    (∀ x : ℝ, 1 ≤ x → Real.cosh (arccosh x) = x) ∧
    (∀ p : ℕ, 3 ≤ p →
      0 < 2 * Real.log (p : ℝ) ∧
      0 < arccosh (1 + (p : ℝ) ^ 2 / 2) ∧
      2 * Real.log (p : ℝ) < arccosh (1 + (p : ℝ) ^ 2 / 2) ∧
      arccosh (1 + (p : ℝ) ^ 2 / 2) < 2 * Real.log (p : ℝ) + 1) := by
  constructor
  · intro x hx
    set s : ℝ := Real.sqrt (x ^ 2 - 1)
    have hRadNn : 0 ≤ x ^ 2 - 1 := by nlinarith
    have hsSq : s ^ 2 = x ^ 2 - 1 := Real.sq_sqrt hRadNn
    have hsNn : 0 ≤ s := Real.sqrt_nonneg _
    have hSumPos : 0 < x + s := by linarith
    have hProd : (x + s) * (x - s) = 1 := by nlinarith
    have hInv : (x + s)⁻¹ = x - s := inv_eq_of_mul_eq_one_right hProd
    unfold arccosh
    rw [Real.cosh_eq, Real.exp_log hSumPos, Real.exp_neg, Real.exp_log hSumPos, hInv]
    ring
  · intro p hp3
    have hpR : (3 : ℝ) ≤ (p : ℝ) := by exact_mod_cast hp3
    have hpPos : (0 : ℝ) < (p : ℝ) := by linarith
    have hLogPos : 0 < Real.log (p : ℝ) := Real.log_pos (by linarith)
    set x : ℝ := 1 + (p : ℝ) ^ 2 / 2
    have hxPos : 0 < x := by positivity
    have hRad : x ^ 2 - 1 = ((p : ℝ) ^ 2 / 2) ^ 2 + (p : ℝ) ^ 2 := by
      dsimp only [x]; ring
    have hSqrtGt : (p : ℝ) ^ 2 / 2 < Real.sqrt (x ^ 2 - 1) := by
      rw [Real.lt_sqrt (by positivity)]
      nlinarith
    have hSqrtLt : Real.sqrt (x ^ 2 - 1) < x := by
      rw [Real.sqrt_lt' hxPos]
      linarith
    have hSumGt : (p : ℝ) ^ 2 < x + Real.sqrt (x ^ 2 - 1) := by
      dsimp only [x]; linarith
    have hExp1Gt : (27 / 10 : ℝ) < Real.exp 1 := by
      have h9 := Real.exp_one_gt_d9
      linarith
    have hSumLt : x + Real.sqrt (x ^ 2 - 1) < Real.exp 1 * (p : ℝ) ^ 2 := by
      have hx2 : 2 * x = 2 + (p : ℝ) ^ 2 := by dsimp only [x]; ring
      have h2x : x + Real.sqrt (x ^ 2 - 1) < 2 + (p : ℝ) ^ 2 := by linarith
      have hPol : 2 + (p : ℝ) ^ 2 < (27 / 10 : ℝ) * (p : ℝ) ^ 2 := by nlinarith
      nlinarith [sq_pos_of_pos hpPos]
    have hLogLo : 2 * Real.log (p : ℝ) < arccosh x := by
      unfold arccosh
      have hLogSq : Real.log ((p : ℝ) ^ 2) = 2 * Real.log (p : ℝ) := by
        rw [Real.log_pow]
        push_cast
        ring
      rw [← hLogSq]
      exact Real.log_lt_log (by positivity) hSumGt
    have hLogHi : arccosh x < 2 * Real.log (p : ℝ) + 1 := by
      unfold arccosh
      have hLogRhs : Real.log (Real.exp 1 * (p : ℝ) ^ 2) = 2 * Real.log (p : ℝ) + 1 := by
        rw [Real.log_mul (ne_of_gt (Real.exp_pos 1)) (by positivity), Real.log_exp, Real.log_pow]
        push_cast
        ring
      rw [← hLogRhs]
      exact Real.log_lt_log (by positivity) hSumLt
    exact ⟨by linarith, by linarith, hLogLo, hLogHi⟩

private theorem sumPrincipalMinors4_smul_dvd (p : ℕ) (A : Matrix (Fin 5) (Fin 5) ℤ) :
    sumPrincipalMinors4 ((p : ℤ) • A) = (p : ℤ) ^ 4 * sumPrincipalMinors4 A ∧
    ((p : ℤ) ^ 4) ∣ sumPrincipalMinors4 ((p : ℤ) • A) := by
  have hEq : sumPrincipalMinors4 ((p : ℤ) • A) = (p : ℤ) ^ 4 * sumPrincipalMinors4 A := by
    unfold sumPrincipalMinors4
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun i _ => ?_
    have hSub : ((p : ℤ) • A).submatrix i.succAbove i.succAbove =
        (p : ℤ) • (A.submatrix i.succAbove i.succAbove) := by
      ext a b
      rfl
    rw [hSub, Matrix.det_smul, Fintype.card_fin]
  exact ⟨hEq, ⟨sumPrincipalMinors4 A, hEq⟩⟩

private theorem arccosh_mono_and_cosh_inv :
    (∀ x y : ℝ, 1 ≤ x → x ≤ y → arccosh x ≤ arccosh y) ∧
    (∀ ℓ : ℝ, 0 ≤ ℓ → arccosh (Real.cosh ℓ) = ℓ) := by
  constructor
  · intro x y hx hxy
    have hxPos : 0 < x + Real.sqrt (x ^ 2 - 1) := by
      have hs : 0 ≤ Real.sqrt (x ^ 2 - 1) := Real.sqrt_nonneg _
      linarith
    have hSqLe : x ^ 2 - 1 ≤ y ^ 2 - 1 := by nlinarith
    have hSqrtLe : Real.sqrt (x ^ 2 - 1) ≤ Real.sqrt (y ^ 2 - 1) := Real.sqrt_le_sqrt hSqLe
    unfold arccosh
    exact Real.log_le_log hxPos (by linarith)
  · intro ℓ hℓ
    have hExpPos : 0 < Real.exp ℓ := Real.exp_pos ℓ
    have hExpNe : Real.exp ℓ ≠ 0 := ne_of_gt hExpPos
    have hExpProd : Real.exp ℓ * Real.exp (-ℓ) = 1 := by
      rw [← Real.exp_add, add_neg_cancel, Real.exp_zero]
    have hDiffNn : 0 ≤ (Real.exp ℓ - Real.exp (-ℓ)) / 2 := by
      have hMono : Real.exp (-ℓ) ≤ Real.exp ℓ := Real.exp_le_exp.mpr (by linarith)
      linarith
    have hRad : Real.cosh ℓ ^ 2 - 1 = ((Real.exp ℓ - Real.exp (-ℓ)) / 2) ^ 2 := by
      rw [Real.cosh_eq]
      linear_combination hExpProd
    unfold arccosh
    rw [hRad, Real.sqrt_sq hDiffNn, Real.cosh_eq]
    have hSum : (Real.exp ℓ + Real.exp (-ℓ)) / 2 + (Real.exp ℓ - Real.exp (-ℓ)) / 2 =
        Real.exp ℓ := by ring
    rw [hSum, Real.log_exp]

private theorem loxodromic_charpoly_and_screw_systole :
    (∀ s u v : ℝ,
      s * (s ^ 2 - u * s - u) * (s ^ 2 - v * s - v) =
        s ^ 5 - (u + v) * s ^ 4 + (u * v - u - v) * s ^ 3 + (2 * u * v) * s ^ 2 + (u * v) * s) ∧
    (∀ s ℓ : ℝ,
      (1 + s - Real.exp ℓ) * (1 + s - Real.exp (-ℓ)) =
        s ^ 2 - (2 * (Real.cosh ℓ - 1)) * s - (2 * (Real.cosh ℓ - 1))) ∧
    (∀ s φ : ℝ,
      ((1 + s : ℂ) - Complex.exp (Complex.I * (φ : ℂ))) *
          ((1 + s : ℂ) - Complex.exp (-(Complex.I * (φ : ℂ)))) =
        (s : ℂ) ^ 2 - ((2 * (Real.cos φ - 1) : ℝ) : ℂ) * (s : ℂ) -
          ((2 * (Real.cos φ - 1) : ℝ) : ℂ)) ∧
    (∀ p : ℕ, 3 ≤ p → ∀ ℓ φ : ℝ, 0 < ℓ →
      let u := 2 * (Real.cosh ℓ - 1)
      let v := 2 * (Real.cos φ - 1)
      (∃ m : ℤ, u + v = (m : ℝ) * (p : ℝ) ^ 2) →
      (∃ n : ℤ, u * v = (n : ℝ) * (p : ℝ) ^ 4) →
      0 < u ∧ -4 ≤ v ∧ v ≤ 0 ∧ (p : ℝ) ^ 2 ≤ u ∧
        1 + (p : ℝ) ^ 2 / 2 ≤ Real.cosh ℓ ∧
        arccosh (1 + (p : ℝ) ^ 2 / 2) ≤ ℓ) ∧
    (∀ p : ℕ, p.Prime → 3 ≤ p → ∀ A : Matrix (Fin 5) (Fin 5) ℤ,
      (1 + (p : ℤ) • A)ᵀ * gramV * (1 + (p : ℤ) • A) = gramV →
      ∀ ℓ φ : ℝ, 0 < ℓ →
      let u := 2 * (Real.cosh ℓ - 1)
      let v := 2 * (Real.cos φ - 1)
      u + v = ((Matrix.trace (1 + (p : ℤ) • A) - 5 : ℤ) : ℝ) →
      u * v = ((sumPrincipalMinors4 ((p : ℤ) • A) : ℤ) : ℝ) →
      (p : ℝ) ^ 2 ≤ u ∧ arccosh (1 + (p : ℝ) ^ 2 / 2) ≤ ℓ) := by
  have hPoly : ∀ s u v : ℝ,
      s * (s ^ 2 - u * s - u) * (s ^ 2 - v * s - v) =
        s ^ 5 - (u + v) * s ^ 4 + (u * v - u - v) * s ^ 3 + (2 * u * v) * s ^ 2 + (u * v) * s := by
    intro s u v; ring
  have hHyp : ∀ s ℓ : ℝ,
      (1 + s - Real.exp ℓ) * (1 + s - Real.exp (-ℓ)) =
        s ^ 2 - (2 * (Real.cosh ℓ - 1)) * s - (2 * (Real.cosh ℓ - 1)) := by
    intro s ℓ
    have hProd : Real.exp ℓ * Real.exp (-ℓ) = 1 := by
      rw [← Real.exp_add, add_neg_cancel, Real.exp_zero]
    rw [Real.cosh_eq]
    linear_combination hProd
  have hRot : ∀ s φ : ℝ,
      ((1 + s : ℂ) - Complex.exp (Complex.I * (φ : ℂ))) *
          ((1 + s : ℂ) - Complex.exp (-(Complex.I * (φ : ℂ)))) =
        (s : ℂ) ^ 2 - ((2 * (Real.cos φ - 1) : ℝ) : ℂ) * (s : ℂ) -
          ((2 * (Real.cos φ - 1) : ℝ) : ℂ) := by
    intro s φ
    have hProd : Complex.exp (Complex.I * (φ : ℂ)) * Complex.exp (-(Complex.I * (φ : ℂ))) = 1 := by
      rw [← Complex.exp_add, add_neg_cancel, Complex.exp_zero]
    have hPlus : Complex.exp (Complex.I * (φ : ℂ)) =
        (Real.cos φ : ℂ) + (Real.sin φ : ℂ) * Complex.I := by
      rw [mul_comm, Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin]
    have hMinus : Complex.exp (-(Complex.I * (φ : ℂ))) =
        (Real.cos φ : ℂ) - (Real.sin φ : ℂ) * Complex.I := by
      have hArg : -(Complex.I * (φ : ℂ)) = ((-φ : ℝ) : ℂ) * Complex.I := by push_cast; ring
      rw [hArg, Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin,
        Real.cos_neg, Real.sin_neg]
      push_cast
      ring
    have hSum : Complex.exp (Complex.I * (φ : ℂ)) + Complex.exp (-(Complex.I * (φ : ℂ))) =
        2 * (Real.cos φ : ℂ) := by
      rw [hPlus, hMinus]; ring
    push_cast
    rw [← Complex.ofReal_cos]
    linear_combination hProd - (1 + (s : ℂ)) * hSum
  have hScrew : ∀ p : ℕ, 3 ≤ p → ∀ ℓ φ : ℝ, 0 < ℓ →
      let u := 2 * (Real.cosh ℓ - 1)
      let v := 2 * (Real.cos φ - 1)
      (∃ m : ℤ, u + v = (m : ℝ) * (p : ℝ) ^ 2) →
      (∃ n : ℤ, u * v = (n : ℝ) * (p : ℝ) ^ 4) →
      0 < u ∧ -4 ≤ v ∧ v ≤ 0 ∧ (p : ℝ) ^ 2 ≤ u ∧
        1 + (p : ℝ) ^ 2 / 2 ≤ Real.cosh ℓ ∧
        arccosh (1 + (p : ℝ) ^ 2 / 2) ≤ ℓ := by
    intro p hp3 ℓ φ hℓ u v ⟨m, hm⟩ ⟨n, hn⟩
    have hExpGt1 : 1 < Real.exp ℓ := Real.one_lt_exp_iff.mpr hℓ
    have hExpPos : 0 < Real.exp ℓ := by linarith
    have hExpProd : Real.exp ℓ * Real.exp (-ℓ) = 1 := by
      rw [← Real.exp_add, add_neg_cancel, Real.exp_zero]
    have hCoshGt1 : 1 < Real.cosh ℓ := by
      rw [Real.cosh_eq]
      have hDiff : 0 < (Real.exp ℓ - 1) ^ 2 := sq_pos_of_pos (by linarith)
      have hMul : 2 * Real.exp ℓ < (Real.exp ℓ + Real.exp (-ℓ)) * Real.exp ℓ := by
        nlinarith
      nlinarith
    have huPos : 0 < u := by dsimp only [u]; linarith
    have hvLo : -4 ≤ v := by
      dsimp only [v]; linarith [Real.neg_one_le_cos φ]
    have hvHi : v ≤ 0 := by
      dsimp only [v]; linarith [Real.cos_le_one φ]
    have hpR : (3 : ℝ) ≤ (p : ℝ) := by exact_mod_cast hp3
    have hp2Ge : (9 : ℝ) ≤ (p : ℝ) ^ 2 := by nlinarith
    have hp4Ge : (81 : ℝ) ≤ (p : ℝ) ^ 4 := by nlinarith
    have hmGe1 : (1 : ℤ) ≤ m := by
      by_contra hNotGe
      have hmLe0 : m ≤ 0 := by omega
      rcases lt_or_eq_of_le hmLe0 with hmNeg | hmZero
      · have hmLeNeg1 : m ≤ -1 := by omega
        have hmR : (m : ℝ) ≤ -1 := by exact_mod_cast hmLeNeg1
        have hSumLe : u + v ≤ -9 := by nlinarith
        linarith
      · subst hmZero
        have hSum0 : u + v = 0 := by simpa using hm
        have hvEq : v = -u := by linarith
        have huLe4 : u ≤ 4 := by linarith
        have huSqPos : 0 < u ^ 2 := sq_pos_of_pos huPos
        have huSqLe16 : u ^ 2 ≤ 16 := by nlinarith
        have hProdEq : -u ^ 2 = (n : ℝ) * (p : ℝ) ^ 4 := by
          rw [← hn, hvEq]; ring
        by_cases hnNonneg : (0 : ℤ) ≤ n
        · have hnR : (0 : ℝ) ≤ (n : ℝ) := by exact_mod_cast hnNonneg
          have hRhsNn : 0 ≤ (n : ℝ) * (p : ℝ) ^ 4 := by positivity
          linarith
        · have hnLeNeg1 : n ≤ -1 := by omega
          have hnR : (n : ℝ) ≤ -1 := by exact_mod_cast hnLeNeg1
          have hRhsLe : (n : ℝ) * (p : ℝ) ^ 4 ≤ -81 := by nlinarith
          linarith
    have hmR1 : (1 : ℝ) ≤ (m : ℝ) := by exact_mod_cast hmGe1
    have huGeP2 : (p : ℝ) ^ 2 ≤ u := by nlinarith
    have hCoshGe : 1 + (p : ℝ) ^ 2 / 2 ≤ Real.cosh ℓ := by dsimp only [u] at huGeP2; linarith
    have hArcLe : arccosh (1 + (p : ℝ) ^ 2 / 2) ≤ ℓ := by
      have hMono := arccosh_mono_and_cosh_inv.1 (1 + (p : ℝ) ^ 2 / 2) (Real.cosh ℓ)
        (by nlinarith) hCoshGe
      rwa [arccosh_mono_and_cosh_inv.2 ℓ (le_of_lt hℓ)] at hMono
    exact ⟨huPos, hvLo, hvHi, huGeP2, hCoshGe, hArcLe⟩
  refine ⟨hPoly, hHyp, hRot, hScrew, ?_⟩
  intro p hp hp3 A hPres ℓ φ hℓ u v hSum hProd
  rcases congruence_trace_mod_sq p hp hp3 A hPres with ⟨m, hm⟩
  rcases (sumPrincipalMinors4_smul_dvd p A).2 with ⟨n, hn⟩
  have hmR : u + v = (m : ℝ) * (p : ℝ) ^ 2 := by
    rw [hSum, hm]
    push_cast
    ring
  have hnR : u * v = (n : ℝ) * (p : ℝ) ^ 4 := by
    rw [hProd, hn]
    push_cast
    ring
  have hRes := hScrew p hp3 ℓ φ hℓ ⟨m, hmR⟩ ⟨n, hnR⟩
  exact ⟨hRes.2.2.2.1, hRes.2.2.2.2.2⟩

private theorem cusp_horizon_97_98_bracket :
    (10 : ℝ) ^ 121 < (18 : ℝ) ^ 97 ∧
    (18 : ℝ) ^ 97 < observedHubbleOverPlanckRatio ^ 2 ∧
    observedHubbleOverPlanckRatio ^ 2 < (1057 : ℝ) / 1000 * (10 : ℝ) ^ 122 ∧
    (1057 : ℝ) / 1000 * (10 : ℝ) ^ 122 < (18 : ℝ) ^ 98 ∧
    (18 : ℝ) ^ ((97 : ℝ) / 2) < observedHubbleOverPlanckRatio ∧
    observedHubbleOverPlanckRatio < (18 : ℝ) ^ ((98 : ℝ) / 2) ∧
    (18 : ℝ) ^ 97 < empiricalHubbleOverPlanckSq ∧
    empiricalHubbleOverPlanckSq < (1057 : ℝ) / 1000 * (10 : ℝ) ^ 122 ∧
    (∀ D : ℕ, (18 : ℝ) ^ D < observedHubbleOverPlanckRatio ^ 2 →
      observedHubbleOverPlanckRatio ^ 2 < (18 : ℝ) ^ (D + 1) → D = 97) := by
  have h1 : (10 : ℝ) ^ 121 < (18 : ℝ) ^ 97 := by norm_num
  have h2 : (18 : ℝ) ^ 97 < observedHubbleOverPlanckRatio ^ 2 := by
    unfold observedHubbleOverPlanckRatio; norm_num
  have h3 : observedHubbleOverPlanckRatio ^ 2 < (1057 : ℝ) / 1000 * (10 : ℝ) ^ 122 := by
    unfold observedHubbleOverPlanckRatio; norm_num
  have h4 : (1057 : ℝ) / 1000 * (10 : ℝ) ^ 122 < (18 : ℝ) ^ 98 := by norm_num
  have hHalfLo : (18 : ℝ) ^ ((97 : ℝ) / 2) < observedHubbleOverPlanckRatio := by
    have hSq : ((18 : ℝ) ^ ((97 : ℝ) / 2)) ^ 2 = (18 : ℝ) ^ 97 := by
      rw [← Real.rpow_natCast ((18 : ℝ) ^ ((97 : ℝ) / 2)) 2, ← Real.rpow_mul (by norm_num)]
      norm_num
    have hNonneg : 0 ≤ (18 : ℝ) ^ ((97 : ℝ) / 2) := by positivity
    have hRPos : 0 ≤ observedHubbleOverPlanckRatio := by
      unfold observedHubbleOverPlanckRatio; positivity
    nlinarith
  have hHalfHi : observedHubbleOverPlanckRatio < (18 : ℝ) ^ ((98 : ℝ) / 2) := by
    have hSq : ((18 : ℝ) ^ ((98 : ℝ) / 2)) ^ 2 = (18 : ℝ) ^ 98 := by
      rw [← Real.rpow_natCast ((18 : ℝ) ^ ((98 : ℝ) / 2)) 2, ← Real.rpow_mul (by norm_num)]
      norm_num
    have hNonneg : 0 ≤ (18 : ℝ) ^ ((98 : ℝ) / 2) := by positivity
    have hRPos : 0 ≤ observedHubbleOverPlanckRatio := by
      unfold observedHubbleOverPlanckRatio; positivity
    nlinarith
  have hPiLo : (31415 : ℝ) / 10000 < Real.pi := by linarith [Real.pi_gt_d4]
  have hPiHi : Real.pi < (31416 : ℝ) / 10000 := by linarith [Real.pi_lt_d4]
  have hEmpLo : (18 : ℝ) ^ 97 < empiricalHubbleOverPlanckSq := by
    unfold empiricalHubbleOverPlanckSq observedPlanckMassGeV observedDarkEnergyDensityGeV4
    have hDenPos : 0 < 8 * Real.pi * ((251 : ℝ) / 100 * (10 : ℝ) ^ (-47 : ℤ)) := by
      have hpi : 0 < Real.pi := Real.pi_pos
      positivity
    rw [lt_div_iff₀ hDenPos]
    have hNum : (18 : ℝ) ^ 97 *
        (8 * ((31416 : ℝ) / 10000) * ((251 : ℝ) / 100 * (10 : ℝ) ^ (-47 : ℤ))) <
        3 * ((122089 : ℝ) / 100000 * (10 : ℝ) ^ 19) ^ 4 := by norm_num
    have hMono : (18 : ℝ) ^ 97 * (8 * Real.pi * ((251 : ℝ) / 100 * (10 : ℝ) ^ (-47 : ℤ))) <
        (18 : ℝ) ^ 97 * (8 * ((31416 : ℝ) / 10000) * ((251 : ℝ) / 100 * (10 : ℝ) ^ (-47 : ℤ))) := by
      have hPos : 0 < (18 : ℝ) ^ 97 * 8 * ((251 : ℝ) / 100 * (10 : ℝ) ^ (-47 : ℤ)) := by positivity
      nlinarith
    linarith
  have hEmpHi : empiricalHubbleOverPlanckSq < (1057 : ℝ) / 1000 * (10 : ℝ) ^ 122 := by
    unfold empiricalHubbleOverPlanckSq observedPlanckMassGeV observedDarkEnergyDensityGeV4
    have hDenPos : 0 < 8 * Real.pi * ((251 : ℝ) / 100 * (10 : ℝ) ^ (-47 : ℤ)) := by
      have hpi : 0 < Real.pi := Real.pi_pos
      positivity
    rw [div_lt_iff₀ hDenPos]
    have hNum : 3 * ((122089 : ℝ) / 100000 * (10 : ℝ) ^ 19) ^ 4 <
        (1057 : ℝ) / 1000 * (10 : ℝ) ^ 122 *
          (8 * ((31415 : ℝ) / 10000) * ((251 : ℝ) / 100 * (10 : ℝ) ^ (-47 : ℤ))) := by norm_num
    have hMono :
        (1057 : ℝ) / 1000 * (10 : ℝ) ^ 122 *
          (8 * ((31415 : ℝ) / 10000) * ((251 : ℝ) / 100 * (10 : ℝ) ^ (-47 : ℤ))) <
        (1057 : ℝ) / 1000 * (10 : ℝ) ^ 122 *
          (8 * Real.pi * ((251 : ℝ) / 100 * (10 : ℝ) ^ (-47 : ℤ))) := by
      have hPos : 0 < (1057 : ℝ) / 1000 * (10 : ℝ) ^ 122 * 8 *
          ((251 : ℝ) / 100 * (10 : ℝ) ^ (-47 : ℤ)) := by positivity
      nlinarith
    linarith
  have hUniq : ∀ D : ℕ, (18 : ℝ) ^ D < observedHubbleOverPlanckRatio ^ 2 →
      observedHubbleOverPlanckRatio ^ 2 < (18 : ℝ) ^ (D + 1) → D = 97 := by
    intro D hLo hHi
    by_contra hNe
    rcases lt_or_gt_of_ne hNe with hLt | hGt
    · have hLe97 : D + 1 ≤ 97 := hLt
      have hPow : (18 : ℝ) ^ (D + 1) ≤ (18 : ℝ) ^ 97 :=
        pow_le_pow_right₀ (by norm_num : (1 : ℝ) ≤ 18) hLe97
      linarith
    · have hGe98 : 98 ≤ D := hGt
      have hPow : (18 : ℝ) ^ 98 ≤ (18 : ℝ) ^ D :=
        pow_le_pow_right₀ (by norm_num : (1 : ℝ) ≤ 18) hGe98
      linarith
  exact ⟨h1, h2, h3, h4, hHalfLo, hHalfHi, hEmpLo, hEmpHi, hUniq⟩

/--
Scope: Formalizes the exact `GL(5, ℤ)` adjacent-cell octahedral facet lift `(c₀, c₁ = S₄ c₀)`
with `gramPairing c₀ c₀ = -2`, `gramPairing c₁ c₁ = -2`, `gramPairing c₀ c₁ = -6`
(`⟨c₀, c₁⟩_{4,1} = -3`), half-difference polar wall projection `c₁ - c₀ = 2 • n₀`
(`π({c₀, c₁}) = ±n₀ ∈ W ⊂ dS₄`), and exact `O⁺(4, 1)` equivariance under every finite Coxeter
word `w : List (Fin 5)`; proves the exact `(24, 2)` bipartite handshaking identity
(`|C| * 24 = |E| = |F| * 2`, `|F| = 12 * |C|`, exact 2-edge facet fiber `{e, partner e}`),
arithmetic handshaking check for the `|C| = 90` target counts (`90 * 24 = 2160 = 1080 * 2`) plus
explicit non-empty 2-cell 24-facet double-cover complex instantiation
(`doubleCoverBipartite24_2Complex`) proving non-vacuity, exact unitarity (`U† U = I = U U†`), `ℓ²`
inner-product preservation, exact memoryless reversal (`U_bipartite⁻¹ ∘ U_bipartite = id`), and
exact graph-automorphism covariance of `U_bipartite(θ) = U_wall(θ) ∘ U_cell` on any finite
`(24, 2)` bipartite complex; and proves the 4D `SO⁺(4, 1)` congruence-systole bridge and dichotomy
(`p² ∣ (Tr(I + p A) - 5)` and `p⁴ ∣ sumPrincipalMinors4 (p • A)` for odd primes `p ≥ 3`, exact
loxodromic shifted characteristic-polynomial factorization `s (s² - u s - u)(s² - v s - v)`
forcing `p² ≤ u` and `arccosh(1 + p² / 2) ≤ ℓ` for every loxodromic screw motion matching those
congruence invariants, `0 < 2 log p < arccosh(1 + p² / 2) < 2 log p + 1` for all `p ≥ 3`, versus
`{3,4,3,4}` cusp horizon scaling `18^{D/2}` uniquely bracketing `1.028 × 10^{61}` and
`√(3 M_Pl⁴ / (8 π ρ_Λ))` at `D ∈ {97, 98}`).

Does not prove: Formal construction of the `p = 3` congruence quotient and its orbit cardinalities
(`90` cells, `72` mod-3 walls) or congruence quotients for general primes `p`, Jordan-normal-form
spectral decomposition of an arbitrary non-elliptic `γ ∈ SO⁺(4, 1)` into eigenvalues
`{e^ℓ, e^{-ℓ}, e^{iφ}, e^{-iφ}, 1}` (taken as hypothesis in the loxodromic systole lemma),
discrete Sorkin-Johnston Wightman diagonalization on causal diamonds, equivalence of bipartite
external-beat evolution with intrinsic `dS₄` lightcone propagation, or dynamical selection of
`D ∈ {97, 98}`.
-/
theorem thm_wsbs_bipartite_polar_24_2_incidence_and_congruence_systole_dichotomy :
    -- (1) Exact GL(5, Z) adjacent-cell facet lift and O^+(4, 1) equivariance
    ((gramPairing baseCellCenter baseCellCenter = -2 ∧
      gramPairing adjacentCellCenter adjacentCellCenter = -2 ∧
      gramPairing baseCellCenter adjacentCellCenter = -6 ∧
      (gramPairing baseCellCenter adjacentCellCenter : ℝ) / 2 = -3 ∧
      adjacentCellCenter - baseCellCenter = (2 : ℤ) • baseWallNormal ∧
      polarFacetProjection baseCellCenter adjacentCellCenter = baseWallNormal ∧
      polarFacetProjection adjacentCellCenter baseCellCenter = -baseWallNormal ∧
      IsOnDS4 baseWallNormal ∧
      IsOnDS4 (-baseWallNormal)) ∧
     (∀ w : List (Fin 5),
      let ca := applyWord w baseCellCenter
      let cb := applyWord w adjacentCellCenter
      let nw := applyWord w baseWallNormal
      IsOrthochronous41 (evalWord w) ∧
      gramPairing ca ca = -2 ∧
      gramPairing cb cb = -2 ∧
      gramPairing ca cb = -6 ∧
      (gramPairing ca cb : ℝ) / 2 = -3 ∧
      cb - ca = (2 : ℤ) • nw ∧
      polarFacetProjection ca cb = nw ∧
      polarFacetProjection cb ca = -nw ∧
      IsOnDS4 nw ∧
      IsOnDS4 (-nw) ∧
      nw ∈ polarOrbit)) ∧
    -- (2) Finite (24, 2) bipartite handshaking, non-empty double-cover witness, unitarity, reversal, covariance
    ((90 * 24 = 2160 ∧ 2160 = 1080 * 2 ∧ 1080 = 12 * 90 ∧
      (3 : ℕ) ^ 4 - 3 ^ 2 = 72 ∧ (3 : ℕ) ^ 4 + 3 ^ 2 = 90) ∧
     (Fintype.card (Fin 2) = 2 ∧ Fintype.card (Fin 24) = 24 ∧
      Fintype.card (Fin 2 × Fin 24) = 48 ∧
      (∀ θ : ℝ,
        bipartiteInvMat doubleCoverBipartite24_2Complex.cellOf
            doubleCoverBipartite24_2Complex.partner θ *
          bipartiteStepMat doubleCoverBipartite24_2Complex.cellOf
            doubleCoverBipartite24_2Complex.partner θ = 1 ∧
        bipartiteStepMat doubleCoverBipartite24_2Complex.cellOf
            doubleCoverBipartite24_2Complex.partner θ *
          bipartiteInvMat doubleCoverBipartite24_2Complex.cellOf
            doubleCoverBipartite24_2Complex.partner θ = 1)) ∧
     (∀ {C F E : Type} [Fintype C] [Fintype F] [Fintype E]
        [DecidableEq C] [DecidableEq F] [DecidableEq E]
        (K : FiniteBipartite24_2Complex C F E),
        (Fintype.card C * 24 = Fintype.card E ∧
         Fintype.card E = Fintype.card F * 2 ∧
         Fintype.card F = 12 * Fintype.card C ∧
         (∀ e : E, Finset.univ.filter (fun e' : E => K.facetOf e' = K.facetOf e) =
           {e, K.partner e})) ∧
        (∀ θ : ℝ,
          bipartiteInvMat K.cellOf K.partner θ = (bipartiteStepMat K.cellOf K.partner θ)ᴴ ∧
          (bipartiteStepMat K.cellOf K.partner θ)ᴴ * bipartiteStepMat K.cellOf K.partner θ = 1 ∧
          bipartiteStepMat K.cellOf K.partner θ * (bipartiteStepMat K.cellOf K.partner θ)ᴴ = 1 ∧
          bipartiteInvMat K.cellOf K.partner θ * bipartiteStepMat K.cellOf K.partner θ = 1 ∧
          bipartiteStepMat K.cellOf K.partner θ * bipartiteInvMat K.cellOf K.partner θ = 1 ∧
          (∀ ψ : E → ℂ,
            bipartiteInvMat K.cellOf K.partner θ *ᵥ
              (bipartiteStepMat K.cellOf K.partner θ *ᵥ ψ) = ψ ∧
            bipartiteStepMat K.cellOf K.partner θ *ᵥ
              (bipartiteInvMat K.cellOf K.partner θ *ᵥ ψ) = ψ) ∧
          (∀ ψ φ : E → ℂ,
            dotProduct (star (bipartiteStepMat K.cellOf K.partner θ *ᵥ ψ))
              (bipartiteStepMat K.cellOf K.partner θ *ᵥ φ) = dotProduct (star ψ) φ) ∧
          (∀ σ : Equiv.Perm E,
            (∀ e₁ e₂ : E, K.cellOf (σ e₁) = K.cellOf (σ e₂) ↔ K.cellOf e₁ = K.cellOf e₂) →
            (∀ e : E, K.partner (σ e) = σ (K.partner e)) →
            edgePermMat σ * bipartiteStepMat K.cellOf K.partner θ =
              bipartiteStepMat K.cellOf K.partner θ * edgePermMat σ)))) ∧
    -- (3) Exact 4D SO^+(4, 1) p^4 | c_4 loxodromic screw-motion systole bridge vs {3,4,3,4} cusp 18^{D/2}
    ((∀ p : ℕ, p.Prime → 3 ≤ p → ∀ A : Matrix (Fin 5) (Fin 5) ℤ,
        (1 + (p : ℤ) • A)ᵀ * gramV * (1 + (p : ℤ) • A) = gramV →
        ((p : ℤ) ^ 2) ∣ (Matrix.trace (1 + (p : ℤ) • A) - 5)) ∧
     (∀ p : ℕ, ∀ A : Matrix (Fin 5) (Fin 5) ℤ,
        sumPrincipalMinors4 ((p : ℤ) • A) = (p : ℤ) ^ 4 * sumPrincipalMinors4 A ∧
        ((p : ℤ) ^ 4) ∣ sumPrincipalMinors4 ((p : ℤ) • A)) ∧
     ((∀ s u v : ℝ,
        s * (s ^ 2 - u * s - u) * (s ^ 2 - v * s - v) =
          s ^ 5 - (u + v) * s ^ 4 + (u * v - u - v) * s ^ 3 + (2 * u * v) * s ^ 2 + (u * v) * s) ∧
      (∀ s ℓ : ℝ,
        (1 + s - Real.exp ℓ) * (1 + s - Real.exp (-ℓ)) =
          s ^ 2 - (2 * (Real.cosh ℓ - 1)) * s - (2 * (Real.cosh ℓ - 1))) ∧
      (∀ s φ : ℝ,
        ((1 + s : ℂ) - Complex.exp (Complex.I * (φ : ℂ))) *
            ((1 + s : ℂ) - Complex.exp (-(Complex.I * (φ : ℂ)))) =
          (s : ℂ) ^ 2 - ((2 * (Real.cos φ - 1) : ℝ) : ℂ) * (s : ℂ) -
            ((2 * (Real.cos φ - 1) : ℝ) : ℂ)) ∧
      (∀ p : ℕ, 3 ≤ p → ∀ ℓ φ : ℝ, 0 < ℓ →
        let u := 2 * (Real.cosh ℓ - 1)
        let v := 2 * (Real.cos φ - 1)
        (∃ m : ℤ, u + v = (m : ℝ) * (p : ℝ) ^ 2) →
        (∃ n : ℤ, u * v = (n : ℝ) * (p : ℝ) ^ 4) →
        0 < u ∧ -4 ≤ v ∧ v ≤ 0 ∧ (p : ℝ) ^ 2 ≤ u ∧
          1 + (p : ℝ) ^ 2 / 2 ≤ Real.cosh ℓ ∧
          arccosh (1 + (p : ℝ) ^ 2 / 2) ≤ ℓ) ∧
      (∀ p : ℕ, p.Prime → 3 ≤ p → ∀ A : Matrix (Fin 5) (Fin 5) ℤ,
        (1 + (p : ℤ) • A)ᵀ * gramV * (1 + (p : ℤ) • A) = gramV →
        ∀ ℓ φ : ℝ, 0 < ℓ →
        let u := 2 * (Real.cosh ℓ - 1)
        let v := 2 * (Real.cos φ - 1)
        u + v = ((Matrix.trace (1 + (p : ℤ) • A) - 5 : ℤ) : ℝ) →
        u * v = ((sumPrincipalMinors4 ((p : ℤ) • A) : ℤ) : ℝ) →
        (p : ℝ) ^ 2 ≤ u ∧ arccosh (1 + (p : ℝ) ^ 2 / 2) ≤ ℓ)) ∧
     (∀ x : ℝ, 1 ≤ x → Real.cosh (arccosh x) = x) ∧
     (∀ p : ℕ, 3 ≤ p →
        0 < 2 * Real.log (p : ℝ) ∧
        0 < arccosh (1 + (p : ℝ) ^ 2 / 2) ∧
        2 * Real.log (p : ℝ) < arccosh (1 + (p : ℝ) ^ 2 / 2) ∧
        arccosh (1 + (p : ℝ) ^ 2 / 2) < 2 * Real.log (p : ℝ) + 1) ∧
     ((10 : ℝ) ^ 121 < (18 : ℝ) ^ 97 ∧
      (18 : ℝ) ^ 97 < observedHubbleOverPlanckRatio ^ 2 ∧
      observedHubbleOverPlanckRatio ^ 2 < (1057 : ℝ) / 1000 * (10 : ℝ) ^ 122 ∧
      (1057 : ℝ) / 1000 * (10 : ℝ) ^ 122 < (18 : ℝ) ^ 98 ∧
      (18 : ℝ) ^ ((97 : ℝ) / 2) < observedHubbleOverPlanckRatio ∧
      observedHubbleOverPlanckRatio < (18 : ℝ) ^ ((98 : ℝ) / 2) ∧
      (18 : ℝ) ^ 97 < empiricalHubbleOverPlanckSq ∧
      empiricalHubbleOverPlanckSq < (1057 : ℝ) / 1000 * (10 : ℝ) ^ 122 ∧
      (∀ D : ℕ, (18 : ℝ) ^ D < observedHubbleOverPlanckRatio ^ 2 →
        observedHubbleOverPlanckRatio ^ 2 < (18 : ℝ) ^ (D + 1) → D = 97))) :=
  ⟨⟨adjacent_cell_base_identities, adjacent_cell_equivariance⟩,
    ⟨by decide,
      ⟨Fintype.card_fin 2, Fintype.card_fin 24, by simp, fun θ =>
        let h := bipartite_unitary_reversal_and_equivariance doubleCoverBipartite24_2Complex θ
        ⟨h.2.2.2.1, h.2.2.2.2.1⟩⟩,
      fun K => ⟨bipartite_handshaking_and_facet_fibers K, fun θ =>
        bipartite_unitary_reversal_and_equivariance K θ⟩⟩,
    ⟨congruence_trace_mod_sq, sumPrincipalMinors4_smul_dvd,
      loxodromic_charpoly_and_screw_systole, arccosh_cosh_and_systole_bounds.1,
      arccosh_cosh_and_systole_bounds.2, cusp_horizon_97_98_bracket⟩⟩

/-! ## Section 2: `D₃ = FCC` Abelian `U(1)` Qutrit Legendre Dichotomy, Corrected 2-Loop `SU(3)` RG, and Warped `ΔD = 5` Spectral Action -/

/-- Exact enumeration of all `12` roots `{±e_i ± e_j | i < j} ⊂ ℤ³` of the 3D `D₃ = FCC`
    horosphere lattice. -/
def d3Root : Fin 12 → Fin 3 → ℤ
  | ⟨0, _⟩ => ![1, 1, 0]
  | ⟨1, _⟩ => ![1, -1, 0]
  | ⟨2, _⟩ => ![-1, 1, 0]
  | ⟨3, _⟩ => ![-1, -1, 0]
  | ⟨4, _⟩ => ![1, 0, 1]
  | ⟨5, _⟩ => ![1, 0, -1]
  | ⟨6, _⟩ => ![-1, 0, 1]
  | ⟨7, _⟩ => ![-1, 0, -1]
  | ⟨8, _⟩ => ![0, 1, 1]
  | ⟨9, _⟩ => ![0, 1, -1]
  | ⟨10, _⟩ => ![0, -1, 1]
  | ⟨11, _⟩ => ![0, -1, -1]

/-- Exact integer inner product between two `D₃` roots (each of squared norm `2`). -/
def d3RootDot (i j : Fin 12) : ℤ :=
  ∑ μ : Fin 3, d3Root i μ * d3Root j μ

/-- All `D₃` roots forming an equilateral triangle with root `i` (`u · v = 1`, angle `60°`). -/
def d3LinkTriangles (i : Fin 12) : Finset (Fin 12) :=
  Finset.univ.filter (fun j => d3RootDot i j = 1)

/-- All unordered origin-incident equilateral triangles `{i, j}` (`i < j`, `u · v = 1`) in `D₃`
    (`24` origin-incident triangles, i.e., `24 / 3 = 8` triangles per lattice site). -/
def d3OriginTriangles : Finset (Fin 12 × Fin 12) :=
  Finset.univ.filter (fun p => p.1 < p.2 ∧ d3RootDot p.1 p.2 = 1)

/-- Unit-normalized `D₃` root vector `û_r = d3Root r / √2`. -/
def unitD3Root (r : Fin 12) (μ : Fin 3) : ℝ :=
  (d3Root r μ : ℝ) / Real.sqrt 2

/-- Tree-level magnetic flux continuum normalization per coordinate plane `(μ, ν)` on `D₃`,
    summing `(1 / 3) * B_{μν}(û, v̂)²` over all `24` origin-incident triangles. -/
def d3MagneticNormPerPlane (μ ν : Fin 3) : ℝ :=
  ∑ p ∈ d3OriginTriangles,
    (1 / 3 : ℝ) *
      ((1 / 2 : ℝ) * (unitD3Root p.1 μ * unitD3Root p.2 ν -
        unitD3Root p.1 ν * unitD3Root p.2 μ)) ^ 2

/-- Tree-level electric kinetic continuum normalization per coordinate axis `μ` on `D₃`,
    summing `(1 / 2) * û_μ²` over all `12` directed unit roots (`6` undirected links/site). -/
def d3ElectricNormPerAxis (μ : Fin 3) : ℝ :=
  (1 / 2 : ℝ) * ∑ r : Fin 12, (unitD3Root r μ) ^ 2

/-- Legendre transform objective `p v - (g_lat² / 2) c_E p²` relating canonical electric momentum `p`
    to time-derivative velocity `v = ∂_t A_ℓ` on a lattice link. -/
def linkLegendreObjective (gLatSq cE v p : ℝ) : ℝ :=
  p * v - (gLatSq / 2) * cE * p ^ 2

/-- Exact `(d + 1)`D continuum wave-speed squared `c_{d+1}² = (c_B * bNorm) / (eNorm / c_E)`
    obtained by Legendre-transforming
    `H = (g_lat² / 2) c_E ∑ E_ℓ² + (c_B / (2 g_lat²)) ∑ B_△²` into the per-site Lagrangian
    `L_site = (1 / (2 g_lat²)) [(eNorm / c_E) (∂_t A)² - (c_B * bNorm) B²]` and continuum
    Lagrangian density `ℒ = L_site / V_site`. Unit wave speed `c_{d+1}² = 1` fixes ONLY the
    product `c_E * c_B = eNorm / bNorm`. -/
def continuumWaveSpeedSq (cE cB eNorm bNorm : ℝ) : ℝ :=
  (cB * bNorm) / (eNorm / cE)

/-- Existence of a nonzero Coulomb-phase single-link mean-field order parameter `u > 0` for the
    Abelian `U(1)` spin-`1` qutrit quantum link model with `nPlaq` plaquettes per link, plaquette
    length `plaqLen`, electric prefactor `elecScale = c_E`, magnetic prefactor `magScale = c_B`,
    and bare lattice squared coupling `gLatSq = g_lat²`. Reduces to `HasQutritCoulombSolution`
    when `magScale = 1`. -/
def HasQutritCoulombSolutionScaled (nPlaq : ℝ) (plaqLen : ℕ)
    (elecScale magScale gLatSq : ℝ) : Prop :=
  ∃ u : ℝ, 0 < u ∧
    u = qutritGroundExpectation ((gLatSq / 2) * elecScale)
          (((nPlaq * magScale) / (2 * gLatSq)) * u ^ (plaqLen - 1))

/-- Primitive cell volume `v₀(D_d) = 2^{1 - d/2}` of the unit-link-length `D_d` lattice (`d ≥ 3`):
    `v₀(D₃) = 1 / √2` and `v₀(D₄) = 1 / 2`. -/
def dLatticePrimitiveVol (d : ℕ) : ℝ :=
  (2 : ℝ) ^ (1 - (d : ℝ) / 2)

/-- Tree-level electric kinetic per-site continuum normalization `eNorm(D_d) = d - 1` (`d ≥ 3`):
    `2` on `D₃` and `3` on `D₄`. -/
def dLatticeElectricNorm (d : ℕ) : ℝ :=
  (d : ℝ) - 1

/-- Tree-level magnetic flux per-site continuum normalization `bNorm(D_d) = (d - 2) / 2` (`d ≥ 3`):
    `1 / 2` on `D₃` and `1` on `D₄`. -/
def dLatticeMagneticNorm (d : ℕ) : ℝ :=
  ((d : ℝ) - 2) / 2

/-- Analytic Abelian `U(1)` spin-`1` qutrit mean-field critical coupling `g_{c}²(ℤ^d)` on `ℤ^d`
    (`(16 (d - 1)² / 27)^{1/4}` for `d ≥ 3`, with `v₀(ℤ^d) = 1`, `eNorm = bNorm = 1`). -/
def abelianQutritCriticalZd (d : ℕ) : ℝ :=
  (16 * ((d : ℝ) - 1) ^ 2 / 27) ^ (1 / 4 : ℝ)

/-- Analytic Abelian `U(1)` spin-`1` qutrit mean-field critical bare coupling `g_{lat,c}²(D_d, bare)`
    for the bare anisotropic Hamiltonian (`c_E = c_B = 1`): `(8 (d - 2)²)^{1/4}` (`d ≥ 3`). -/
def abelianQutritCriticalDdBare (d : ℕ) : ℝ :=
  (8 * ((d : ℝ) - 2) ^ 2) ^ (1 / 4 : ℝ)

/-- Exact `(c_E, c_B)`-invariant continuum-isotropic Abelian `U(1)` spin-`1` qutrit mean-field
    critical coupling `g_{cont,c}²(D_d, c = 1)` at unit link length `a = 1`
    (`g_cont² = (v₀ / (c_B bNorm)) g_lat²`):
    `(8 (d - 2)² v₀(D_d)⁴ / (eNorm(D_d)² bNorm(D_d)²))^{1/4} = (2^{9 - 2d} / (d - 1)²)^{1/4}`,
    evaluating to `2^{1/4}` on `D₃` (`3 + 1D`) and `(2 / 9)^{1/4}` on `D₄` (`4 + 1D`). -/
def abelianQutritCriticalDdIsotropic (d : ℕ) : ℝ :=
  ((2 : ℝ) ^ (9 - 2 * (d : ℝ)) / ((d : ℝ) - 1) ^ 2) ^ (1 / 4 : ℝ)

/-- Minimal Pati-Salam unified inverse coupling anchor `α_GUT⁻¹ = 45.13`. -/
def alphaGutInvAnchor : ℝ :=
  (4513 : ℝ) / 100

/-- Native `{3,4,3,4}` 3D horosphere linear inverse warp factor `w(ΔD)⁻¹ = 18^{ΔD / 3}`. -/
def horosphereWarpInv (deltaD : ℕ) : ℝ :=
  (18 : ℝ) ^ ((deltaD : ℝ) / 3)

/-- UV Planck-brane spectral cutoff `Λ_UV = M_Pl / √(4 α_GUT⁻¹ (f₂ / f₀))` fixing observed `M_Pl`. -/
def warpedUvCutoff (alphaGutInv ratioF2OverF0 mPl : ℝ) : ℝ :=
  mPl / Real.sqrt (4 * alphaGutInv * ratioF2OverF0)

/-- Warped GUT scale predicted at integer cusp depth `ΔD`: `M_GUT,pred = Λ_UV / w(ΔD)⁻¹`. -/
def warpedPredictedGutScale (deltaD : ℕ) (alphaGutInv ratioF2OverF0 mPl : ℝ) : ℝ :=
  warpedUvCutoff alphaGutInv ratioF2OverF0 mPl / horosphereWarpInv deltaD

/-- Warped Planck mass predicted at fixed `M_GUT` and integer cusp depth `ΔD`:
    `M_Pl,pred = √(4 α_GUT⁻¹ (f₂ / f₀) (w(ΔD)⁻¹ M_GUT)²)`. -/
def warpedPredictedPlanckMass (deltaD : ℕ) (alphaGutInv ratioF2OverF0 mGut : ℝ) : ℝ :=
  spectralPlanckMass alphaGutInv ratioF2OverF0 (horosphereWarpInv deltaD * mGut)

private theorem d3_root_injective : Function.Injective d3Root := by
  intro i j h
  have hDec : ∀ a b : Fin 12, (∀ μ : Fin 3, d3Root a μ = d3Root b μ) → a = b := by decide
  exact hDec i j (fun μ => congrFun h μ)

private theorem d3_root_norm_and_parity (r : Fin 12) :
    d3RootDot r r = 2 ∧ (2 : ℤ) ∣ (d3Root r 0 + d3Root r 1 + d3Root r 2) := by
  fin_cases r <;> decide

private theorem d3_link_triangles_card (i : Fin 12) : (d3LinkTriangles i).card = 4 := by
  revert i; decide

private theorem d3_origin_triangles_card : d3OriginTriangles.card = 24 := by
  decide

private theorem d3_magnetic_int_sum (μ ν : Fin 3) (hNe : μ ≠ ν) :
    (∑ p ∈ d3OriginTriangles,
      (d3Root p.1 μ * d3Root p.2 ν - d3Root p.1 ν * d3Root p.2 μ) ^ 2) = 24 := by
  fin_cases μ <;> fin_cases ν
  all_goals first
    | exact absurd rfl hNe
    | decide

private theorem d3_electric_int_sum (μ : Fin 3) :
    (∑ r : Fin 12, d3Root r μ ^ 2) = 8 := by
  fin_cases μ <;> decide

private theorem d3_magnetic_norm_eq_half (μ ν : Fin 3) (hNe : μ ≠ ν) :
    d3MagneticNormPerPlane μ ν = 1 / 2 := by
  have hSqrt2Sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hTerm : ∀ p : Fin 12 × Fin 12,
      (1 / 3 : ℝ) *
        ((1 / 2 : ℝ) * (unitD3Root p.1 μ * unitD3Root p.2 ν -
          unitD3Root p.1 ν * unitD3Root p.2 μ)) ^ 2 =
      (1 / 48 : ℝ) *
        (((d3Root p.1 μ * d3Root p.2 ν - d3Root p.1 ν * d3Root p.2 μ : ℤ) : ℝ) ^ 2) := by
    intro p
    unfold unitD3Root
    have hS2Ne : Real.sqrt 2 ≠ 0 := by positivity
    push_cast
    field_simp
    have hPow4 : Real.sqrt 2 ^ 4 = 4 := by
      calc
        Real.sqrt 2 ^ 4 = (Real.sqrt 2 ^ 2) ^ 2 := by ring
        _ = 4 := by rw [hSqrt2Sq]; norm_num
    rw [hPow4]
    ring
  unfold d3MagneticNormPerPlane
  simp_rw [hTerm, ← Finset.mul_sum]
  have hInt := d3_magnetic_int_sum μ ν hNe
  have hIntR :
      (∑ p ∈ d3OriginTriangles,
        (((d3Root p.1 μ * d3Root p.2 ν - d3Root p.1 ν * d3Root p.2 μ : ℤ) : ℝ) ^ 2)) = (24 : ℝ) := by
    have hCast :
        ((∑ p ∈ d3OriginTriangles,
          (d3Root p.1 μ * d3Root p.2 ν - d3Root p.1 ν * d3Root p.2 μ) ^ 2 : ℤ) : ℝ) = (24 : ℝ) := by
      exact_mod_cast hInt
    simpa [Int.cast_sum, Int.cast_pow, Int.cast_sub, Int.cast_mul] using hCast
  rw [hIntR]
  norm_num

private theorem d3_electric_norm_eq_two (μ : Fin 3) :
    d3ElectricNormPerAxis μ = 2 := by
  have hSqrt2Sq : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  unfold d3ElectricNormPerAxis unitD3Root
  have hTerm : ∀ r : Fin 12,
      ((d3Root r μ : ℝ) / Real.sqrt 2) ^ 2 = (1 / 2 : ℝ) * ((d3Root r μ : ℝ) ^ 2) := by
    intro r
    rw [div_pow, hSqrt2Sq]
    ring
  simp_rw [hTerm, ← Finset.mul_sum]
  have hInt := d3_electric_int_sum μ
  have hIntR : (∑ r : Fin 12, ((d3Root r μ : ℝ) ^ 2)) = (8 : ℝ) := by
    have hCast : ((∑ r : Fin 12, d3Root r μ ^ 2 : ℤ) : ℝ) = (8 : ℝ) := by exact_mod_cast hInt
    simpa [Int.cast_sum, Int.cast_pow] using hCast
  rw [hIntR]
  norm_num

private theorem legendre_isotropy_derivation :
    (∀ gLatSq cE v p : ℝ, 0 < gLatSq → 0 < cE →
      linkLegendreObjective gLatSq cE v p =
        v ^ 2 / (2 * gLatSq * cE) - (gLatSq / 2) * cE * (p - v / (gLatSq * cE)) ^ 2 ∧
      linkLegendreObjective gLatSq cE v p ≤ v ^ 2 / (2 * gLatSq * cE) ∧
      linkLegendreObjective gLatSq cE v (v / (gLatSq * cE)) = v ^ 2 / (2 * gLatSq * cE)) ∧
    (∀ cE cB eNorm bNorm : ℝ, 0 < cE → 0 < cB → 0 < eNorm → 0 < bNorm →
      (continuumWaveSpeedSq cE cB eNorm bNorm = 1 ↔ cE * cB = eNorm / bNorm)) ∧
    continuumWaveSpeedSq 4 1 2 (1 / 2) = 1 ∧
    continuumWaveSpeedSq 2 2 2 (1 / 2) = 1 ∧
    continuumWaveSpeedSq (2 * Real.sqrt 2) (Real.sqrt 2) 2 (1 / 2) = 1 ∧
    continuumWaveSpeedSq 3 1 3 1 = 1 ∧
    continuumWaveSpeedSq 6 (1 / 2) 3 1 = 1 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro gLatSq cE v p hg hc
    have hgcNe : gLatSq * cE ≠ 0 := ne_of_gt (mul_pos hg hc)
    have hComp : ∀ q : ℝ, linkLegendreObjective gLatSq cE v q =
        v ^ 2 / (2 * gLatSq * cE) - (gLatSq / 2) * cE * (q - v / (gLatSq * cE)) ^ 2 := by
      intro q
      unfold linkLegendreObjective
      field_simp [hgcNe]
      ring
    refine ⟨hComp p, ?_, ?_⟩
    · rw [hComp p]
      have hSq : 0 ≤ (gLatSq / 2) * cE * (p - v / (gLatSq * cE)) ^ 2 := by positivity
      linarith
    · rw [hComp (v / (gLatSq * cE)), sub_self]
      ring
  · intro cE cB eNorm bNorm hcE hcB he hb
    unfold continuumWaveSpeedSq
    have hcENe : cE ≠ 0 := ne_of_gt hcE
    have heNe : eNorm ≠ 0 := ne_of_gt he
    have hbNe : bNorm ≠ 0 := ne_of_gt hb
    rw [div_div_eq_mul_div, div_eq_one_iff_eq heNe]
    constructor
    · intro hEq
      rw [eq_div_iff hbNe]
      linarith
    · intro hEq
      have hMul : cE * cB * bNorm = eNorm := (eq_div_iff hbNe).mp hEq
      linarith
  · unfold continuumWaveSpeedSq; norm_num
  · unfold continuumWaveSpeedSq; norm_num
  · unfold continuumWaveSpeedSq
    have hSq : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num)
    have hNe : Real.sqrt 2 ≠ 0 := by positivity
    rw [div_div_eq_mul_div]
    linear_combination (1 / 2 : ℝ) * hSq
  · unfold continuumWaveSpeedSq; norm_num
  · unfold continuumWaveSpeedSq; norm_num

private theorem qutrit_general_self_consistency_equiv {nPlaq elecScale g5Sq u : ℝ} {plaqLen : ℕ}
    (hn : 0 < nPlaq) (hs : 0 < elecScale) (hg : 0 < g5Sq) (hu : 0 < u) (hL : 2 ≤ plaqLen) :
    u = qutritGroundExpectation ((g5Sq / 2) * elecScale)
          ((nPlaq / (2 * g5Sq)) * u ^ (plaqLen - 1)) ↔
      (u ^ 2 < 1 / 2 ∧
        elecScale ^ 2 * g5Sq ^ 4 = 4 * nPlaq ^ 2 * (u ^ 2) ^ (plaqLen - 2) * (1 - 2 * u ^ 2)) := by
  set ε : ℝ := (g5Sq / 2) * elecScale
  set κ : ℝ := (nPlaq / (2 * g5Sq)) * u ^ (plaqLen - 1)
  have hεPos : 0 < ε := by positivity
  have hκPos : 0 < κ := by positivity
  have hRadPos : 0 < ε ^ 2 + 8 * κ ^ 2 := by positivity
  have hSqrtPos : 0 < Real.sqrt (ε ^ 2 + 8 * κ ^ 2) := Real.sqrt_pos.mpr hRadPos
  have hPowSplit : (u ^ (plaqLen - 1)) ^ 2 = u ^ 2 * (u ^ 2) ^ (plaqLen - 2) := by
    have hExp : 2 * (plaqLen - 1) = 2 + 2 * (plaqLen - 2) := by omega
    calc
      (u ^ (plaqLen - 1)) ^ 2 = u ^ (2 * (plaqLen - 1)) := by rw [← pow_mul, mul_comm]
      _ = u ^ (2 + 2 * (plaqLen - 2)) := by rw [hExp]
      _ = u ^ 2 * u ^ (2 * (plaqLen - 2)) := by rw [pow_add]
      _ = u ^ 2 * (u ^ 2) ^ (plaqLen - 2) := by rw [pow_mul]
  constructor
  · intro hEq
    unfold qutritGroundExpectation at hEq
    have hMul : u * Real.sqrt (ε ^ 2 + 8 * κ ^ 2) = 2 * κ :=
      (eq_div_iff (ne_of_gt hSqrtPos)).mp hEq
    have hSq : u ^ 2 * (ε ^ 2 + 8 * κ ^ 2) = 4 * κ ^ 2 := by
      have := congrArg (fun x : ℝ => x ^ 2) hMul
      rw [mul_pow, Real.sq_sqrt (le_of_lt hRadPos)] at this
      linarith
    have hCore : u ^ 2 * ε ^ 2 = 4 * κ ^ 2 * (1 - 2 * u ^ 2) := by linarith
    have hLtHalf : u ^ 2 < 1 / 2 := by
      have hPosL : 0 < u ^ 2 * ε ^ 2 := by positivity
      have hPosR : 0 < 4 * κ ^ 2 := by positivity
      nlinarith
    refine ⟨hLtHalf, ?_⟩
    have hu2Ne : u ^ 2 ≠ 0 := ne_of_gt (sq_pos_of_pos hu)
    have hgNe : g5Sq ≠ 0 := ne_of_gt hg
    have hSub : u ^ 2 * ((g5Sq / 2) * elecScale) ^ 2 =
        4 * ((nPlaq / (2 * g5Sq)) * u ^ (plaqLen - 1)) ^ 2 * (1 - 2 * u ^ 2) := hCore
    simp only [mul_pow] at hSub
    rw [hPowSplit] at hSub
    field_simp at hSub
    nlinarith
  · rintro ⟨_, hAlg⟩
    unfold qutritGroundExpectation
    rw [eq_div_iff (ne_of_gt hSqrtPos)]
    have hSqEq : (u * Real.sqrt (ε ^ 2 + 8 * κ ^ 2)) ^ 2 = (2 * κ) ^ 2 := by
      rw [mul_pow, Real.sq_sqrt (le_of_lt hRadPos)]
      dsimp only [ε, κ]
      simp only [mul_pow]
      rw [hPowSplit]
      have hgNe : g5Sq ≠ 0 := ne_of_gt hg
      field_simp
      nlinarith
    have hLpos : 0 ≤ u * Real.sqrt (ε ^ 2 + 8 * κ ^ 2) := by positivity
    have hRpos : 0 ≤ 2 * κ := by positivity
    nlinarith

private theorem qutrit_general_zd_threshold (d : ℕ) (hd : 3 ≤ d) {g5Sq : ℝ} (hg : 0 < g5Sq) :
    HasQutritCoulombSolution (2 * ((d : ℝ) - 1)) 4 1 g5Sq ↔
      g5Sq ^ 4 ≤ 16 * ((d : ℝ) - 1) ^ 2 / 27 := by
  have hd1 : (0 : ℝ) < (d : ℝ) - 1 := by
    have : (3 : ℝ) ≤ (d : ℝ) := by exact_mod_cast hd
    linarith
  have hnPos : 0 < 2 * ((d : ℝ) - 1) := by positivity
  constructor
  · rintro ⟨u, hu, hEq⟩
    have ⟨_, hAlg⟩ := (qutrit_general_self_consistency_equiv hnPos (by norm_num) hg hu (by omega)).mp hEq
    set t : ℝ := u ^ 2
    have htnn : 0 ≤ t := sq_nonneg u
    have hFact : (1 / 27 : ℝ) - t ^ 2 * (1 - 2 * t) =
        (1 / 27 : ℝ) * (3 * t - 1) ^ 2 * (6 * t + 1) := by ring
    have hLe : t ^ 2 * (1 - 2 * t) ≤ 1 / 27 := by
      nlinarith [sq_nonneg (3 * t - 1)]
    have hSimp : (4 - 2 : ℕ) = 2 := rfl
    rw [hSimp] at hAlg
    have hC : 0 ≤ 16 * ((d : ℝ) - 1) ^ 2 := by positivity
    have hEq' : g5Sq ^ 4 = 16 * ((d : ℝ) - 1) ^ 2 * (t ^ 2 * (1 - 2 * t)) := by
      dsimp only [t]; linarith
    nlinarith
  · intro hLe
    set C : ℝ := 16 * ((d : ℝ) - 1) ^ 2
    set f : ℝ → ℝ := fun t => C * t ^ 2 * (1 - 2 * t)
    have hCont : ContinuousOn f (Set.Icc (0 : ℝ) (1 / 3)) := by fun_prop
    have hMem : g5Sq ^ 4 ∈ Set.Icc (f 0) (f (1 / 3)) := by
      constructor
      · simp only [f]; norm_num; positivity
      · have hEnd : f (1 / 3) = C / 27 := by simp only [f]; ring
        dsimp only [C] at hEnd
        linarith
    rcases intermediate_value_Icc (by norm_num : (0 : ℝ) ≤ 1 / 3) hCont hMem with ⟨t, htIcc, hft⟩
    have htPos : 0 < t := by
      rcases lt_or_eq_of_le htIcc.1 with hLt | hZero
      · exact hLt
      · exfalso
        have : f t = 0 := by rw [← hZero]; simp [f]
        have hPos4 : 0 < g5Sq ^ 4 := by positivity
        linarith
    refine ⟨Real.sqrt t, Real.sqrt_pos.mpr htPos, ?_⟩
    rw [qutrit_general_self_consistency_equiv hnPos (by norm_num) hg (Real.sqrt_pos.mpr htPos)
      (by omega), Real.sq_sqrt (le_of_lt htPos)]
    refine ⟨by linarith [htIcc.2], ?_⟩
    have hEq : C * t ^ 2 * (1 - 2 * t) = g5Sq ^ 4 := hft
    dsimp only [C] at hEq
    have hSimp : (4 - 2 : ℕ) = 2 := rfl
    rw [hSimp]
    linarith

private theorem qutrit_triangle_scaled_threshold {nPlaq cE cB gLatSq : ℝ}
    (hn : 0 < nPlaq) (hE : 0 < cE) (hB : 0 < cB) (hg : 0 < gLatSq) :
    HasQutritCoulombSolutionScaled nPlaq 3 cE cB gLatSq ↔
      cE ^ 2 * gLatSq ^ 4 ≤ (nPlaq ^ 2 / 2) * cB ^ 2 := by
  have hnBPos : 0 < nPlaq * cB := mul_pos hn hB
  constructor
  · rintro ⟨u, hu, hEq⟩
    have ⟨_, hAlg⟩ := (qutrit_general_self_consistency_equiv hnBPos hE hg hu (by omega)).mp hEq
    set t : ℝ := u ^ 2
    have hLe : t * (1 - 2 * t) ≤ 1 / 8 := by nlinarith [sq_nonneg (t - 1 / 4)]
    have hSimp : (3 - 2 : ℕ) = 1 := rfl
    rw [hSimp, pow_one] at hAlg
    have hAlg' : cE ^ 2 * gLatSq ^ 4 = 4 * (nPlaq * cB) ^ 2 * (t * (1 - 2 * t)) := by
      dsimp only [t]; linarith
    have hPosC : 0 ≤ 4 * (nPlaq * cB) ^ 2 := by positivity
    nlinarith
  · intro hLe
    set C : ℝ := 4 * (nPlaq * cB) ^ 2
    set f : ℝ → ℝ := fun t => C * t * (1 - 2 * t)
    have hCont : ContinuousOn f (Set.Icc (0 : ℝ) (1 / 4)) := by fun_prop
    have hMem : cE ^ 2 * gLatSq ^ 4 ∈ Set.Icc (f 0) (f (1 / 4)) := by
      constructor
      · simp only [f]; norm_num; positivity
      · have hEnd : f (1 / 4) = (nPlaq ^ 2 / 2) * cB ^ 2 := by simp only [f, C]; ring
        linarith
    rcases intermediate_value_Icc (by norm_num : (0 : ℝ) ≤ 1 / 4) hCont hMem with ⟨t, htIcc, hft⟩
    have htPos : 0 < t := by
      rcases lt_or_eq_of_le htIcc.1 with hLt | hZero
      · exact hLt
      · exfalso
        have : f t = 0 := by rw [← hZero]; simp [f]
        have hPos4 : 0 < cE ^ 2 * gLatSq ^ 4 := by positivity
        linarith
    refine ⟨Real.sqrt t, Real.sqrt_pos.mpr htPos, ?_⟩
    rw [qutrit_general_self_consistency_equiv hnBPos hE hg (Real.sqrt_pos.mpr htPos)
      (by omega), Real.sq_sqrt (le_of_lt htPos)]
    refine ⟨by linarith [htIcc.2], ?_⟩
    have hEq : 4 * (nPlaq * cB) ^ 2 * t * (1 - 2 * t) = cE ^ 2 * gLatSq ^ 4 := hft
    have hSimp : (3 - 2 : ℕ) = 1 := rfl
    rw [hSimp, pow_one]
    linarith

private theorem qutrit_general_dd_scaled_and_cb_invariant_threshold (d : ℕ) (hd : 3 ≤ d) :
    (∀ cE cB gLatSq : ℝ, 0 < cE → 0 < cB → 0 < gLatSq →
      (HasQutritCoulombSolutionScaled (4 * ((d : ℝ) - 2)) 3 cE cB gLatSq ↔
        cE ^ 2 * gLatSq ^ 4 ≤ 8 * ((d : ℝ) - 2) ^ 2 * cB ^ 2)) ∧
    (8 * ((d : ℝ) - 2) ^ 2 * (dLatticePrimitiveVol d) ^ 4 /
        ((dLatticeElectricNorm d) ^ 2 * (dLatticeMagneticNorm d) ^ 2) =
      (2 : ℝ) ^ (9 - 2 * (d : ℝ)) / ((d : ℝ) - 1) ^ 2) ∧
    (∀ cE cB gContSq : ℝ, 0 < cE → 0 < cB → 0 < gContSq →
      continuumWaveSpeedSq cE cB (dLatticeElectricNorm d) (dLatticeMagneticNorm d) = 1 →
      let gLatSq := (cB * dLatticeMagneticNorm d / dLatticePrimitiveVol d) * gContSq
      (HasQutritCoulombSolutionScaled (4 * ((d : ℝ) - 2)) 3 cE cB gLatSq ↔
        gContSq ^ 4 ≤ (2 : ℝ) ^ (9 - 2 * (d : ℝ)) / ((d : ℝ) - 1) ^ 2)) ∧
    ((abelianQutritCriticalDdIsotropic d) ^ 4 = (2 : ℝ) ^ (9 - 2 * (d : ℝ)) / ((d : ℝ) - 1) ^ 2 ∧
     (abelianQutritCriticalZd d) ^ 4 = 16 * ((d : ℝ) - 1) ^ 2 / 27 ∧
     abelianQutritCriticalDdIsotropic d < abelianQutritCriticalZd d) := by
  have hdR : (3 : ℝ) ≤ (d : ℝ) := by exact_mod_cast hd
  have hd1 : (0 : ℝ) < (d : ℝ) - 1 := by linarith
  have hd2 : (0 : ℝ) < (d : ℝ) - 2 := by linarith
  have hePos : 0 < dLatticeElectricNorm d := by unfold dLatticeElectricNorm; linarith
  have hbPos : 0 < dLatticeMagneticNorm d := by unfold dLatticeMagneticNorm; linarith
  have hvPos : 0 < dLatticePrimitiveVol d := by
    unfold dLatticePrimitiveVol; exact Real.rpow_pos_of_pos (by norm_num) _
  have hScaled : ∀ cE cB gLatSq : ℝ, 0 < cE → 0 < cB → 0 < gLatSq →
      (HasQutritCoulombSolutionScaled (4 * ((d : ℝ) - 2)) 3 cE cB gLatSq ↔
        cE ^ 2 * gLatSq ^ 4 ≤ 8 * ((d : ℝ) - 2) ^ 2 * cB ^ 2) := by
    intro cE cB gLatSq hE hB hg
    have h := qutrit_triangle_scaled_threshold (by positivity : 0 < 4 * ((d : ℝ) - 2)) hE hB hg
    have hSimp : ((4 * ((d : ℝ) - 2)) ^ 2 / 2) * cB ^ 2 = 8 * ((d : ℝ) - 2) ^ 2 * cB ^ 2 := by ring
    rwa [hSimp] at h
  have hVol4 : (dLatticePrimitiveVol d) ^ 4 = (2 : ℝ) ^ (4 - 2 * (d : ℝ)) := by
    unfold dLatticePrimitiveVol
    rw [← Real.rpow_natCast ((2 : ℝ) ^ (1 - (d : ℝ) / 2)) 4,
      ← Real.rpow_mul (by norm_num : (0 : ℝ) ≤ 2)]
    congr 1
    push_cast
    ring
  have hPow32 : (32 : ℝ) * (2 : ℝ) ^ (4 - 2 * (d : ℝ)) = (2 : ℝ) ^ (9 - 2 * (d : ℝ)) := by
    have h32 : (32 : ℝ) = (2 : ℝ) ^ (5 : ℝ) := by norm_num
    rw [h32, ← Real.rpow_add (by norm_num : (0 : ℝ) < 2)]
    congr 1
    ring
  have hFormula :
      8 * ((d : ℝ) - 2) ^ 2 * (dLatticePrimitiveVol d) ^ 4 /
          ((dLatticeElectricNorm d) ^ 2 * (dLatticeMagneticNorm d) ^ 2) =
        (2 : ℝ) ^ (9 - 2 * (d : ℝ)) / ((d : ℝ) - 1) ^ 2 := by
    calc
      8 * ((d : ℝ) - 2) ^ 2 * (dLatticePrimitiveVol d) ^ 4 /
          ((dLatticeElectricNorm d) ^ 2 * (dLatticeMagneticNorm d) ^ 2)
          = (32 * (2 : ℝ) ^ (4 - 2 * (d : ℝ))) / ((d : ℝ) - 1) ^ 2 := by
              rw [hVol4]
              unfold dLatticeElectricNorm dLatticeMagneticNorm
              rw [div_eq_div_iff (by positivity) (by positivity)]
              ring
      _ = (2 : ℝ) ^ (9 - 2 * (d : ℝ)) / ((d : ℝ) - 1) ^ 2 := by rw [hPow32]
  have hInv : ∀ cE cB gContSq : ℝ, 0 < cE → 0 < cB → 0 < gContSq →
      continuumWaveSpeedSq cE cB (dLatticeElectricNorm d) (dLatticeMagneticNorm d) = 1 →
      let gLatSq := (cB * dLatticeMagneticNorm d / dLatticePrimitiveVol d) * gContSq
      (HasQutritCoulombSolutionScaled (4 * ((d : ℝ) - 2)) 3 cE cB gLatSq ↔
        gContSq ^ 4 ≤ (2 : ℝ) ^ (9 - 2 * (d : ℝ)) / ((d : ℝ) - 1) ^ 2) := by
    intro cE cB gContSq hE hB hg hWave gLatSq
    have hgLatPos : 0 < gLatSq := by dsimp only [gLatSq]; positivity
    rw [hScaled cE cB gLatSq hE hB hgLatPos]
    have hProd : cE * cB = dLatticeElectricNorm d / dLatticeMagneticNorm d :=
      (legendre_isotropy_derivation.2.1 cE cB (dLatticeElectricNorm d) (dLatticeMagneticNorm d)
        hE hB hePos hbPos).mp hWave
    have hcBNe : cB ≠ 0 := ne_of_gt hB
    have hbNe : dLatticeMagneticNorm d ≠ 0 := ne_of_gt hbPos
    have heNe : dLatticeElectricNorm d ≠ 0 := ne_of_gt hePos
    have hvNe : dLatticePrimitiveVol d ≠ 0 := ne_of_gt hvPos
    have hLhsEq : cE ^ 2 * gLatSq ^ 4 =
        cB ^ 2 * ((dLatticeElectricNorm d) ^ 2 * (dLatticeMagneticNorm d) ^ 2 /
          (dLatticePrimitiveVol d) ^ 4) * gContSq ^ 4 := by
      have hcE_eq : cE = dLatticeElectricNorm d / (cB * dLatticeMagneticNorm d) := by
        rw [eq_div_iff (mul_ne_zero hcBNe hbNe)]
        have := (eq_div_iff hbNe).mp hProd
        linarith
      dsimp only [gLatSq]
      rw [hcE_eq]
      field_simp [hcBNe, hbNe, hvNe]
    rw [hLhsEq, ← hFormula]
    have hKPos : 0 < cB ^ 2 * ((dLatticeElectricNorm d) ^ 2 * (dLatticeMagneticNorm d) ^ 2 /
        (dLatticePrimitiveVol d) ^ 4) := by positivity
    have hProdRhs :
        (cB ^ 2 * ((dLatticeElectricNorm d) ^ 2 * (dLatticeMagneticNorm d) ^ 2 /
          (dLatticePrimitiveVol d) ^ 4)) *
          (8 * ((d : ℝ) - 2) ^ 2 * (dLatticePrimitiveVol d) ^ 4 /
            ((dLatticeElectricNorm d) ^ 2 * (dLatticeMagneticNorm d) ^ 2)) =
          8 * ((d : ℝ) - 2) ^ 2 * cB ^ 2 := by
      field_simp [heNe, hbNe, hvNe]
    constructor
    · intro hLe
      have hMul : (cB ^ 2 * ((dLatticeElectricNorm d) ^ 2 * (dLatticeMagneticNorm d) ^ 2 /
            (dLatticePrimitiveVol d) ^ 4)) * gContSq ^ 4 ≤
          (cB ^ 2 * ((dLatticeElectricNorm d) ^ 2 * (dLatticeMagneticNorm d) ^ 2 /
            (dLatticePrimitiveVol d) ^ 4)) *
            (8 * ((d : ℝ) - 2) ^ 2 * (dLatticePrimitiveVol d) ^ 4 /
              ((dLatticeElectricNorm d) ^ 2 * (dLatticeMagneticNorm d) ^ 2)) := by
        linarith
      exact le_of_mul_le_mul_left hMul hKPos
    · intro hLe
      have hMul := mul_le_mul_of_nonneg_left hLe (le_of_lt hKPos)
      linarith
  have hPowIso : (abelianQutritCriticalDdIsotropic d) ^ 4 =
      (2 : ℝ) ^ (9 - 2 * (d : ℝ)) / ((d : ℝ) - 1) ^ 2 := by
    unfold abelianQutritCriticalDdIsotropic
    have hBaseNn : 0 ≤ (2 : ℝ) ^ (9 - 2 * (d : ℝ)) / ((d : ℝ) - 1) ^ 2 := by positivity
    rw [← Real.rpow_natCast, ← Real.rpow_mul hBaseNn]
    norm_num
  have hPowZd : (abelianQutritCriticalZd d) ^ 4 = 16 * ((d : ℝ) - 1) ^ 2 / 27 := by
    unfold abelianQutritCriticalZd
    have hBaseNn : 0 ≤ 16 * ((d : ℝ) - 1) ^ 2 / 27 := by positivity
    rw [← Real.rpow_natCast, ← Real.rpow_mul hBaseNn]
    norm_num
  have hLtAll : abelianQutritCriticalDdIsotropic d < abelianQutritCriticalZd d := by
    have hL : 0 ≤ abelianQutritCriticalDdIsotropic d := by
      unfold abelianQutritCriticalDdIsotropic; positivity
    have hR : 0 ≤ abelianQutritCriticalZd d := by
      unfold abelianQutritCriticalZd; positivity
    rw [← pow_lt_pow_iff_left₀ hL hR (by norm_num : 4 ≠ 0), hPowIso, hPowZd]
    have hPowLe8 : (2 : ℝ) ^ (9 - 2 * (d : ℝ)) ≤ 8 := by
      calc
        (2 : ℝ) ^ (9 - 2 * (d : ℝ)) ≤ (2 : ℝ) ^ (3 : ℝ) :=
          Real.rpow_le_rpow_of_exponent_le (by norm_num : (1 : ℝ) ≤ 2) (by linarith)
        _ = 8 := by norm_num
    have hd1Ge2 : (2 : ℝ) ≤ (d : ℝ) - 1 := by linarith
    have hd1SqGe4 : (4 : ℝ) ≤ ((d : ℝ) - 1) ^ 2 := by nlinarith
    have hd1Pow4Ge16 : (16 : ℝ) ≤ ((d : ℝ) - 1) ^ 4 := by nlinarith
    rw [div_lt_div_iff₀ (by positivity) (by norm_num)]
    nlinarith
  exact ⟨hScaled, hFormula, hInv, ⟨hPowIso, hPowZd, hLtAll⟩⟩

private theorem abelian_qutrit_d3_d4_bare_vs_isotropic :
    -- 3+1D (d = 3, c_4, dimensionless g_4^2): Z^3 vs D_3 under all three normalizations + bare anisotropic
    (∀ g4Sq : ℝ, 0 < g4Sq → (HasQutritCoulombSolution 4 4 1 g4Sq ↔ g4Sq ^ 4 ≤ 64 / 27)) ∧
    (∀ gLatSq : ℝ, 0 < gLatSq →
      (HasQutritCoulombSolutionScaled 4 3 1 1 gLatSq ↔ gLatSq ^ 4 ≤ 8)) ∧
    (∀ gContSq : ℝ, 0 < gContSq →
      (HasQutritCoulombSolutionScaled 4 3 (2 * Real.sqrt 2) (Real.sqrt 2) gContSq ↔
        gContSq ^ 4 ≤ 2)) ∧
    (∀ gSiteSq : ℝ, 0 < gSiteSq →
      (HasQutritCoulombSolutionScaled 4 3 2 2 gSiteSq ↔ gSiteSq ^ 4 ≤ 8)) ∧
    (∀ gLatSq : ℝ, 0 < gLatSq →
      (HasQutritCoulombSolutionScaled 4 3 4 1 gLatSq ↔ gLatSq ^ 4 ≤ 1 / 2)) ∧
    -- 4+1D (d = 4, c_5, g_5^2 of length dimension [a]): Z^4 vs D_4 per-site, fixed-link-length, and matched-site-density
    (∀ g5Sq : ℝ, 0 < g5Sq → (HasQutritCoulombSolution 6 4 1 g5Sq ↔ g5Sq ^ 4 ≤ 16 / 3)) ∧
    (∀ gSiteSq : ℝ, 0 < gSiteSq →
      (HasQutritCoulombSolutionScaled 8 3 3 1 gSiteSq ↔ gSiteSq ^ 4 ≤ 32 / 9)) ∧
    (∀ gContSq : ℝ, 0 < gContSq →
      (HasQutritCoulombSolutionScaled 8 3 6 (1 / 2) gContSq ↔ gContSq ^ 4 ≤ 2 / 9)) ∧
    (∀ cE cB gEffSq : ℝ, 0 < cE → 0 < cB → 0 < gEffSq →
      continuumWaveSpeedSq cE cB 3 1 = 1 →
      let gLatSq := (cB / ((1 / 2 : ℝ) ^ (3 / 4 : ℝ))) * gEffSq
      (HasQutritCoulombSolutionScaled 8 3 cE cB gLatSq ↔ gEffSq ^ 4 ≤ 4 / 9)) ∧
    -- Bare anisotropic D_3 expands by (27 / 8)^{1/4} > 1.35 over Z^3
    ((abelianQutritCriticalDdBare 3 / abelianQutritCriticalZd 3) ^ 4 = 27 / 8 ∧
     (135 : ℝ) / 100 < abelianQutritCriticalDdBare 3 / abelianQutritCriticalZd 3) ∧
    -- Exact (c_E, c_B)-invariant continuum thresholds: D_3 (2 < 64/27) and D_4 (2/9, 4/9, 32/9 < 16/3)
    ((abelianQutritCriticalDdIsotropic 3) ^ 4 = 2 ∧
     (abelianQutritCriticalZd 3) ^ 4 = 64 / 27 ∧
     (2 : ℝ) < 64 / 27 ∧
     (64 / 27 : ℝ) < 8 ∧
     abelianQutritCriticalDdIsotropic 3 < abelianQutritCriticalZd 3 ∧
     (abelianQutritCriticalDdIsotropic 4) ^ 4 = 2 / 9 ∧
     (abelianQutritCriticalZd 4) ^ 4 = 16 / 3 ∧
     (2 / 9 : ℝ) < 16 / 3 ∧
     (4 / 9 : ℝ) < 16 / 3 ∧
     (32 / 9 : ℝ) < 16 / 3 ∧
     abelianQutritCriticalDdIsotropic 4 < abelianQutritCriticalZd 4) := by
  have hZ3 : ∀ g4Sq : ℝ, 0 < g4Sq → (HasQutritCoulombSolution 4 4 1 g4Sq ↔ g4Sq ^ 4 ≤ 64 / 27) := by
    intro g4Sq hg
    have h := qutrit_general_zd_threshold 3 (by decide) hg
    have h1 : 2 * (((3 : ℕ) : ℝ) - 1) = 4 := by norm_num
    have h2 : 16 * (((3 : ℕ) : ℝ) - 1) ^ 2 / 27 = 64 / 27 := by norm_num
    simpa only [h1, h2] using h
  have hD3Bare : ∀ gLatSq : ℝ, 0 < gLatSq →
      (HasQutritCoulombSolutionScaled 4 3 1 1 gLatSq ↔ gLatSq ^ 4 ≤ 8) := by
    intro gLatSq hg
    have h := qutrit_triangle_scaled_threshold (nPlaq := 4) (cE := 1) (cB := 1)
      (by norm_num) (by norm_num) (by norm_num) hg
    constructor
    · intro hSol; have hLe := h.mp hSol; linarith
    · intro hLe; exact h.mpr (by linarith)
  have hD3Cont : ∀ gContSq : ℝ, 0 < gContSq →
      (HasQutritCoulombSolutionScaled 4 3 (2 * Real.sqrt 2) (Real.sqrt 2) gContSq ↔
        gContSq ^ 4 ≤ 2) := by
    intro gContSq hg
    have h := qutrit_triangle_scaled_threshold (nPlaq := 4) (cE := 2 * Real.sqrt 2)
      (cB := Real.sqrt 2) (by norm_num) (by positivity) (by positivity) hg
    have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hL : (2 * Real.sqrt 2) ^ 2 * gContSq ^ 4 = 8 * gContSq ^ 4 := by
      rw [mul_pow, hSq2]; ring
    have hR : ((4 : ℝ) ^ 2 / 2) * Real.sqrt 2 ^ 2 = 16 := by
      rw [hSq2]; norm_num
    rw [hL, hR] at h
    constructor
    · intro hSol; have hLe := h.mp hSol; linarith
    · intro hLe; exact h.mpr (by linarith)
  have hD3Site : ∀ gSiteSq : ℝ, 0 < gSiteSq →
      (HasQutritCoulombSolutionScaled 4 3 2 2 gSiteSq ↔ gSiteSq ^ 4 ≤ 8) := by
    intro gSiteSq hg
    have h := qutrit_triangle_scaled_threshold (nPlaq := 4) (cE := 2) (cB := 2)
      (by norm_num) (by norm_num) (by norm_num) hg
    constructor
    · intro hSol; have hLe := h.mp hSol; linarith
    · intro hLe; exact h.mpr (by linarith)
  have hD3Raw : ∀ gLatSq : ℝ, 0 < gLatSq →
      (HasQutritCoulombSolutionScaled 4 3 4 1 gLatSq ↔ gLatSq ^ 4 ≤ 1 / 2) := by
    intro gLatSq hg
    have h := qutrit_triangle_scaled_threshold (nPlaq := 4) (cE := 4) (cB := 1)
      (by norm_num) (by norm_num) (by norm_num) hg
    constructor
    · intro hSol; have hLe := h.mp hSol; linarith
    · intro hLe; exact h.mpr (by linarith)
  have hZ4 : ∀ g5Sq : ℝ, 0 < g5Sq → (HasQutritCoulombSolution 6 4 1 g5Sq ↔ g5Sq ^ 4 ≤ 16 / 3) := by
    intro g5Sq hg
    have h := qutrit_general_zd_threshold 4 (by decide) hg
    have h1 : 2 * (((4 : ℕ) : ℝ) - 1) = 6 := by norm_num
    have h2 : 16 * (((4 : ℕ) : ℝ) - 1) ^ 2 / 27 = 16 / 3 := by norm_num
    simpa only [h1, h2] using h
  have hD4Site : ∀ gSiteSq : ℝ, 0 < gSiteSq →
      (HasQutritCoulombSolutionScaled 8 3 3 1 gSiteSq ↔ gSiteSq ^ 4 ≤ 32 / 9) := by
    intro gSiteSq hg
    have h := qutrit_triangle_scaled_threshold (nPlaq := 8) (cE := 3) (cB := 1)
      (by norm_num) (by norm_num) (by norm_num) hg
    constructor
    · intro hSol; have hLe := h.mp hSol; linarith
    · intro hLe; exact h.mpr (by linarith)
  have hD4Cont : ∀ gContSq : ℝ, 0 < gContSq →
      (HasQutritCoulombSolutionScaled 8 3 6 (1 / 2) gContSq ↔ gContSq ^ 4 ≤ 2 / 9) := by
    intro gContSq hg
    have h := qutrit_triangle_scaled_threshold (nPlaq := 8) (cE := 6) (cB := 1 / 2)
      (by norm_num) (by norm_num) (by norm_num) hg
    constructor
    · intro hSol; have hLe := h.mp hSol; linarith
    · intro hLe; exact h.mpr (by linarith)
  have hD4Density : ∀ cE cB gEffSq : ℝ, 0 < cE → 0 < cB → 0 < gEffSq →
      continuumWaveSpeedSq cE cB 3 1 = 1 →
      let gLatSq := (cB / ((1 / 2 : ℝ) ^ (3 / 4 : ℝ))) * gEffSq
      (HasQutritCoulombSolutionScaled 8 3 cE cB gLatSq ↔ gEffSq ^ 4 ≤ 4 / 9) := by
    intro cE cB gEffSq hE hB hg hWave gLatSq
    have hHalfPowPos : 0 < (1 / 2 : ℝ) ^ (3 / 4 : ℝ) := Real.rpow_pos_of_pos (by norm_num) _
    have hgLatPos : 0 < gLatSq := by dsimp only [gLatSq]; positivity
    have h := qutrit_triangle_scaled_threshold (nPlaq := 8) (by norm_num) hE hB hgLatPos
    have hProd : cE * cB = 3 := by
      have hp := (legendre_isotropy_derivation.2.1 cE cB 3 1 hE hB (by norm_num) (by norm_num)).mp hWave
      linarith
    have hPow4Den : ((1 / 2 : ℝ) ^ (3 / 4 : ℝ)) ^ 4 = (1 / 8 : ℝ) := by
      rw [← Real.rpow_natCast ((1 / 2 : ℝ) ^ (3 / 4 : ℝ)) 4,
        ← Real.rpow_mul (by norm_num : (0 : ℝ) ≤ 1 / 2)]
      norm_num
    have hLhsEq : cE ^ 2 * gLatSq ^ 4 = 72 * cB ^ 2 * gEffSq ^ 4 := by
      have hcE_eq : cE = 3 / cB := eq_div_of_mul_eq (ne_of_gt hB) hProd
      dsimp only [gLatSq]
      rw [hcE_eq, mul_pow, div_pow, div_pow, hPow4Den]
      have hcB2Ne : cB ^ 2 ≠ 0 := pow_ne_zero 2 (ne_of_gt hB)
      have hCancel : cB ^ 2 * ((3 : ℝ) ^ 2 / cB ^ 2) = 9 := by
        rw [mul_div_cancel₀ _ hcB2Ne]; norm_num
      have hMul : cB ^ 2 * ((3 : ℝ) ^ 2 / cB ^ 2 * (cB ^ 4 / (1 / 8) * gEffSq ^ 4)) =
          cB ^ 2 * (72 * cB ^ 2 * gEffSq ^ 4) := by
        calc
          cB ^ 2 * ((3 : ℝ) ^ 2 / cB ^ 2 * (cB ^ 4 / (1 / 8) * gEffSq ^ 4))
              = (cB ^ 2 * ((3 : ℝ) ^ 2 / cB ^ 2)) * (cB ^ 4 / (1 / 8) * gEffSq ^ 4) := by ring
          _ = 9 * (cB ^ 4 / (1 / 8) * gEffSq ^ 4) := by rw [hCancel]
          _ = cB ^ 2 * (72 * cB ^ 2 * gEffSq ^ 4) := by ring
      exact mul_left_cancel₀ hcB2Ne hMul
    have hRhsEq : ((8 : ℝ) ^ 2 / 2) * cB ^ 2 = 32 * cB ^ 2 := by ring
    rw [hLhsEq, hRhsEq] at h
    have hcB2Pos : 0 < cB ^ 2 := sq_pos_of_pos hB
    rw [h]
    constructor
    · intro hLe
      have h1 : cB ^ 2 * (72 * gEffSq ^ 4) ≤ cB ^ 2 * 32 := by linarith
      have h2 := le_of_mul_le_mul_left h1 hcB2Pos
      linarith
    · intro hLe
      have h1 : 72 * gEffSq ^ 4 ≤ 32 := by linarith
      nlinarith
  have hD3Gen := qutrit_general_dd_scaled_and_cb_invariant_threshold 3 (by decide)
  have hD4Gen := qutrit_general_dd_scaled_and_cb_invariant_threshold 4 (by decide)
  have hPow4Z3 : (abelianQutritCriticalZd 3) ^ 4 = 64 / 27 := by
    rw [hD3Gen.2.2.2.2.1]; norm_num
  have hPow4D3Bare : (abelianQutritCriticalDdBare 3) ^ 4 = 8 := by
    unfold abelianQutritCriticalDdBare
    rw [← Real.rpow_natCast, ← Real.rpow_mul (by norm_num)]
    norm_num
  have hPow4D3Iso : (abelianQutritCriticalDdIsotropic 3) ^ 4 = 2 := by
    rw [hD3Gen.2.2.2.1]; norm_num
  have hPow4Z4 : (abelianQutritCriticalZd 4) ^ 4 = 16 / 3 := by
    rw [hD4Gen.2.2.2.2.1]; norm_num
  have hPow4D4Iso : (abelianQutritCriticalDdIsotropic 4) ^ 4 = 2 / 9 := by
    rw [hD4Gen.2.2.2.1]; norm_num
  have hBareRat4 : (abelianQutritCriticalDdBare 3 / abelianQutritCriticalZd 3) ^ 4 = 27 / 8 := by
    rw [div_pow, hPow4D3Bare, hPow4Z3]
    norm_num
  have hBareRatPos : 0 ≤ abelianQutritCriticalDdBare 3 / abelianQutritCriticalZd 3 := by
    unfold abelianQutritCriticalDdBare abelianQutritCriticalZd
    positivity
  have hBareGt135 : (135 : ℝ) / 100 < abelianQutritCriticalDdBare 3 / abelianQutritCriticalZd 3 := by
    rw [← pow_lt_pow_iff_left₀ (by norm_num : (0 : ℝ) ≤ (135 : ℝ) / 100) hBareRatPos
      (by norm_num : 4 ≠ 0), hBareRat4]
    norm_num
  exact ⟨hZ3, hD3Bare, hD3Cont, hD3Site, hD3Raw, hZ4, hD4Site, hD4Cont, hD4Density,
    ⟨hBareRat4, hBareGt135⟩,
    ⟨hPow4D3Iso, hPow4Z3, by norm_num, by norm_num, hD3Gen.2.2.2.2.2,
      hPow4D4Iso, hPow4Z4, by norm_num, by norm_num, by norm_num, hD4Gen.2.2.2.2.2⟩⟩

private theorem su3_dtheory_13layers_exceeds_1e19 :
    (10 : ℝ) ^ 19 < Real.exp (dTheoryTwoLoopLogXi 3 2 13) := by
  have hPiLo : (31415 : ℝ) / 10000 < Real.pi := by linarith [Real.pi_gt_d4]
  have hPiHi : Real.pi < (31416 : ℝ) / 10000 := by linarith [Real.pi_lt_d4]
  have hPiSqLo : ((31415 : ℝ) / 10000) ^ 2 < Real.pi ^ 2 := by nlinarith
  have hPiSqHi : Real.pi ^ 2 < ((31416 : ℝ) / 10000) ^ 2 := by nlinarith
  have hOneLoop : (466 : ℝ) / 10 < (24 * Real.pi ^ 2 * 13) / (11 * 3 * 2) := by nlinarith
  have hExp1 : (2718 : ℝ) / 1000 < Real.exp 1 := by
    have h9 := Real.exp_one_gt_d9
    linarith
  have hExp5 : (100 : ℝ) < Real.exp 5 := by
    have hPow : (100 : ℝ) < ((2718 : ℝ) / 1000) ^ 5 := by norm_num
    have hMono : ((2718 : ℝ) / 1000) ^ 5 < (Real.exp 1) ^ 5 :=
      pow_lt_pow_left₀ hExp1 (by norm_num) (by norm_num)
    have hEq : (Real.exp 1) ^ 5 = Real.exp 5 := by
      rw [← Real.exp_nat_mul]
      norm_num
    linarith
  have hArgGt : Real.exp (-5) < (11 * (3 : ℝ) * 2) / (48 * Real.pi ^ 2 * 13) := by
    rw [Real.exp_neg]
    have hInv : (Real.exp 5)⁻¹ < (1 : ℝ) / 100 := by
      rw [inv_lt_comm₀ (Real.exp_pos 5) (by norm_num : (0 : ℝ) < 1 / 100)]
      norm_num
      exact hExp5
    have hArg100 : (1 : ℝ) / 100 < (11 * (3 : ℝ) * 2) / (48 * Real.pi ^ 2 * 13) := by
      rw [div_lt_div_iff₀ (by norm_num) (by positivity)]
      nlinarith
    linarith
  have hLogGt : (-5 : ℝ) < Real.log ((11 * (3 : ℝ) * 2) / (48 * Real.pi ^ 2 * 13)) := by
    have hL := Real.log_lt_log (Real.exp_pos (-5)) hArgGt
    rwa [Real.log_exp] at hL
  have hLogTotal : (44 : ℝ) < dTheoryTwoLoopLogXi 3 2 13 := by
    unfold dTheoryTwoLoopLogXi
    nlinarith
  have hPowGt : (10 : ℝ) ^ 19 < ((2718 : ℝ) / 1000) ^ 44 := by norm_num
  have hExpPow : ((2718 : ℝ) / 1000) ^ 44 < Real.exp 44 := by
    calc
      ((2718 : ℝ) / 1000) ^ 44 < (Real.exp 1) ^ 44 :=
        pow_lt_pow_left₀ hExp1 (by norm_num) (by norm_num)
      _ = Real.exp ((44 : ℕ) * (1 : ℝ)) := (Real.exp_nat_mul 1 44).symm
      _ = Real.exp 44 := by norm_num
  exact lt_trans (lt_trans hPowGt hExpPow) (Real.exp_lt_exp.mpr hLogTotal)

private theorem warped_delta5_spectral_action_resolution :
    (123 : ℕ) ^ 3 = 1860867 ∧
    (18 : ℕ) ^ 5 = 1889568 ∧
    (124 : ℕ) ^ 3 = 1906624 ∧
    (123 : ℝ) < horosphereWarpInv 5 ∧
    horosphereWarpInv 5 < (124 : ℝ) ∧
    spectralMomentF2 expCutoff / spectralMomentF0 expCutoff = 1 ∧
    (13000 : ℝ) < requiredMomentRatio alphaGutInvAnchor
      (observedPlanckMassGeV / patiSalamGutScaleGeV) ∧
    (let ratio := spectralMomentF2 expCutoff / spectralMomentF0 expCutoff
     let mPlPred := warpedPredictedPlanckMass 5 alphaGutInvAnchor ratio patiSalamGutScaleGeV
     let mGutPred := warpedPredictedGutScale 5 alphaGutInvAnchor ratio observedPlanckMassGeV
     1 < (mPlPred / observedPlanckMassGeV) ^ 2 ∧
     (mPlPred / observedPlanckMassGeV) ^ 2 < (118 : ℝ) / 100 ∧
     |mPlPred / observedPlanckMassGeV - 1| < (1 : ℝ) / 10 ∧
     |mGutPred / patiSalamGutScaleGeV - 1| < (1 : ℝ) / 10) := by
  have h123Cube : (123 : ℕ) ^ 3 = 1860867 := by decide
  have h18Pow5 : (18 : ℕ) ^ 5 = 1889568 := by decide
  have h124Cube : (124 : ℕ) ^ 3 = 1906624 := by decide
  have hWarpPow3 : (horosphereWarpInv 5) ^ 3 = (18 : ℝ) ^ 5 := by
    unfold horosphereWarpInv
    rw [show ((5 : ℕ) : ℝ) = 5 by norm_num,
      ← Real.rpow_natCast ((18 : ℝ) ^ ((5 : ℝ) / 3)) 3,
      ← Real.rpow_mul (by norm_num : (0 : ℝ) ≤ 18)]
    norm_num
  have hWarpPos : 0 < horosphereWarpInv 5 := by
    unfold horosphereWarpInv
    exact Real.rpow_pos_of_pos (by norm_num) _
  have hWarpLo : (123 : ℝ) < horosphereWarpInv 5 := by
    rw [← pow_lt_pow_iff_left₀ (by norm_num : (0 : ℝ) ≤ 123) (le_of_lt hWarpPos)
      (by norm_num : 3 ≠ 0), hWarpPow3]
    norm_num
  have hWarpHi : horosphereWarpInv 5 < (124 : ℝ) := by
    rw [← pow_lt_pow_iff_left₀ (le_of_lt hWarpPos) (by norm_num : (0 : ℝ) ≤ 124)
      (by norm_num : 3 ≠ 0), hWarpPow3]
    norm_num
  have hExpRat : spectralMomentF2 expCutoff / spectralMomentF0 expCutoff = 1 :=
    thm_sadm_spectral_action_gravity_gut_mismatch_and_sigma_portal_ceiling.1.1.2.2.2.2
  have hFlatWall : (13000 : ℝ) < requiredMomentRatio alphaGutInvAnchor
      (observedPlanckMassGeV / patiSalamGutScaleGeV) :=
    thm_sadm_spectral_action_gravity_gut_mismatch_and_sigma_portal_ceiling.2.1.2.2.2.2.1
  refine ⟨h123Cube, h18Pow5, h124Cube, hWarpLo, hWarpHi, hExpRat, hFlatWall, ?_⟩
  dsimp only
  rw [hExpRat]
  set w5 : ℝ := horosphereWarpInv 5
  set mPlPred : ℝ := warpedPredictedPlanckMass 5 alphaGutInvAnchor 1 patiSalamGutScaleGeV
  set mGutPred : ℝ := warpedPredictedGutScale 5 alphaGutInvAnchor 1 observedPlanckMassGeV
  have hMPlObsPos : 0 < observedPlanckMassGeV := by unfold observedPlanckMassGeV; positivity
  have hMGutObsPos : 0 < patiSalamGutScaleGeV := by unfold patiSalamGutScaleGeV; positivity
  have hAlphaPos : 0 < alphaGutInvAnchor := by unfold alphaGutInvAnchor; positivity
  have hMPlPredSq : mPlPred ^ 2 = 4 * alphaGutInvAnchor * (w5 * patiSalamGutScaleGeV) ^ 2 := by
    dsimp only [mPlPred, w5]
    unfold warpedPredictedPlanckMass spectralPlanckMass spectralPlanckMassSq
    rw [Real.sq_sqrt (by positivity)]
    ring
  have hRatioSq :
      (mPlPred / observedPlanckMassGeV) ^ 2 =
        w5 ^ 2 * (4 * alphaGutInvAnchor * (patiSalamGutScaleGeV / observedPlanckMassGeV) ^ 2) := by
    rw [div_pow, hMPlPredSq]
    have hNe : observedPlanckMassGeV ≠ 0 := ne_of_gt hMPlObsPos
    field_simp [hNe]
  have hW5SqLo : (123 : ℝ) ^ 2 < w5 ^ 2 :=
    pow_lt_pow_left₀ hWarpLo (by norm_num) (by norm_num)
  have hW5SqHi : w5 ^ 2 < (124 : ℝ) ^ 2 :=
    pow_lt_pow_left₀ hWarpHi (le_of_lt hWarpPos) (by norm_num)
  have hCoeffPos : 0 < 4 * alphaGutInvAnchor * (patiSalamGutScaleGeV / observedPlanckMassGeV) ^ 2 := by
    positivity
  have hSqGt1 : 1 < (mPlPred / observedPlanckMassGeV) ^ 2 := by
    rw [hRatioSq]
    have hNum : (1 : ℝ) < (123 : ℝ) ^ 2 *
        (4 * alphaGutInvAnchor * (patiSalamGutScaleGeV / observedPlanckMassGeV) ^ 2) := by
      unfold alphaGutInvAnchor patiSalamGutScaleGeV observedPlanckMassGeV
      norm_num
    nlinarith
  have hSqLt118 : (mPlPred / observedPlanckMassGeV) ^ 2 < (118 : ℝ) / 100 := by
    rw [hRatioSq]
    have hNum : (124 : ℝ) ^ 2 *
        (4 * alphaGutInvAnchor * (patiSalamGutScaleGeV / observedPlanckMassGeV) ^ 2) <
        (118 : ℝ) / 100 := by
      unfold alphaGutInvAnchor patiSalamGutScaleGeV observedPlanckMassGeV
      norm_num
    nlinarith
  have hMPlPredPos : 0 < mPlPred := by
    dsimp only [mPlPred]
    unfold warpedPredictedPlanckMass spectralPlanckMass spectralPlanckMassSq
    exact Real.sqrt_pos.mpr (by positivity)
  have hRatPos : 0 < mPlPred / observedPlanckMassGeV := div_pos hMPlPredPos hMPlObsPos
  have hRatGt1 : 1 < mPlPred / observedPlanckMassGeV := by nlinarith
  have hRatLt11 : mPlPred / observedPlanckMassGeV < (11 : ℝ) / 10 := by
    have hSqLt121 : (mPlPred / observedPlanckMassGeV) ^ 2 < ((11 : ℝ) / 10) ^ 2 := by linarith
    nlinarith
  have hAbsPl : |mPlPred / observedPlanckMassGeV - 1| < (1 : ℝ) / 10 := by
    rw [abs_lt]
    constructor <;> linarith
  have hProdRecip : (mPlPred / observedPlanckMassGeV) * (mGutPred / patiSalamGutScaleGeV) = 1 := by
    dsimp only [mPlPred, mGutPred, w5]
    unfold warpedPredictedPlanckMass warpedPredictedGutScale warpedUvCutoff
      spectralPlanckMass spectralPlanckMassSq
    have hSqrtSplit :
        Real.sqrt (4 * alphaGutInvAnchor * 1 * (horosphereWarpInv 5 * patiSalamGutScaleGeV) ^ 2) =
          Real.sqrt (4 * alphaGutInvAnchor * 1) * (horosphereWarpInv 5 * patiSalamGutScaleGeV) := by
      rw [Real.sqrt_mul (by positivity), Real.sqrt_sq (by positivity)]
    rw [hSqrtSplit]
    have hNe1 : observedPlanckMassGeV ≠ 0 := ne_of_gt hMPlObsPos
    have hNe2 : patiSalamGutScaleGeV ≠ 0 := ne_of_gt hMGutObsPos
    have hNe3 : horosphereWarpInv 5 ≠ 0 := ne_of_gt hWarpPos
    have hNe4 : Real.sqrt (4 * alphaGutInvAnchor * 1) ≠ 0 :=
      ne_of_gt (Real.sqrt_pos.mpr (by positivity))
    field_simp [hNe1, hNe2, hNe3, hNe4]
  have hGutRatGt : (10 : ℝ) / 11 < mGutPred / patiSalamGutScaleGeV := by
    have h1 : (mPlPred / observedPlanckMassGeV) * ((10 : ℝ) / 11) < 1 := by linarith
    nlinarith
  have hGutRatLt : mGutPred / patiSalamGutScaleGeV < 1 := by
    nlinarith
  have hAbsGut : |mGutPred / patiSalamGutScaleGeV - 1| < (1 : ℝ) / 10 := by
    rw [abs_lt]
    constructor <;> linarith
  exact ⟨hSqGt1, hSqLt118, hAbsPl, hAbsGut⟩

/--
Scope: Verifies the exact `D₃ = FCC` 3D horosphere root geometry (`12` distinct roots, `4`
triangles/link, `24` origin triangles / `8` per site, magnetic flux `bNorm = 1/2` per plane,
electric kinetic `eNorm = 2` per axis, ratio `eNorm / bNorm = 4`); proves the exact `(d + 1)`D
Hamiltonian-to-Lagrangian Legendre transform showing unit wave speed `c_{d+1}² = 1` fixes ONLY the
product `c_E * c_B = eNorm / bNorm` (`4` on `D₃` in `3 + 1D`, `3` on `D₄` in `4 + 1D`); proves the
exact `(c_E, c_B)`-invariant continuum coupling normalization
`g_cont² = a^{d - 3} (v₀ / (c_B bNorm)) g_lat²` and Abelian `U(1)` spin-`1` qutrit single-link
mean-field dichotomy for all `d ≥ 3`:
- Universally for `d ≥ 3`, `c_B` cancels identically from the continuum-isotropic threshold,
  yielding `(g_{cont,c}²(D_d, c = 1))⁴ = 2^{9 - 2d} / (d - 1)² < 16 (d - 1)² / 27 = (g_c²(ℤ^d))⁴`;
- In `3 + 1D` (`D₃` vs `ℤ³`, dimensionless `g₄²`, `c₄`): true continuum matching (`v₀ = 1/√2`)
  gives `2 < 64 / 27` (honest negative shrink); omitting `v₀` (per-site `c_B = 2, c_E = 2`) gives
  `8 > 64 / 27`; raw `c_B = 1, c_E = 4` gives `1 / 2`; bare anisotropic `c_B = 1, c_E = 1`
  (`c₄ = 1/2 ≠ 1`) gives `8` with bare ratio `(27 / 8)^{1/4} > 1.35`;
- In `4 + 1D` (`D₄` vs `ℤ⁴`, `g₅²` of length dimension `[a]`, `c₅`): per-site (`32 / 9`),
  matched-site-density (`4 / 9`), and fixed-link-length (`2 / 9`) all lie strictly below `16 / 3`;
reuses `Vibe.PolarDeSitter3434CausalSetAndDTheoryQutrit.dTheoryTwoLoopLogXi` directly to prove
`exp(dTheoryTwoLoopLogXi 3 2 13) > 10^{19}` at `L₅ = 13` for the benchmark input `e₅² = 2`; and
proves the exact algebraic/arithmetic scale-matching identity under the warped `{3,4,3,4}` `ΔD = 5`
spectral-action ansatz `Λ_UV = 18^{ΔD/3} M_GUT` (`123³ < 18⁵ < 124³` ⇒ `123 < 18^{5/3} < 124`),
collapsing the flat-4D `> 13,000×` `G_N` wall down to strictly `< 1.18×`
(`|M_Pl,pred / M_Pl,obs - 1| < 1/10`, `|M_GUT,pred / M_GUT,obs - 1| < 1/10`) with one cutoff
`f(x) = e^{-x}` (`f₂ / f₀ = 1`) and `α_GUT⁻¹ = 45.13`.

Does not prove:
- Non-perturbative 5D lattice Monte Carlo phase diagrams for non-Abelian `SU(2)` or `SU(3)` quantum
  link models beyond Abelian `U(1)` spin-`1` single-link mean-field theory, or derivation of the
  illustrative perturbative benchmark input `e₅² = 2` (which lies outside the continuum-isotropic
  Abelian `U(1)` spin-`1` MF bound) from a proved non-Abelian `SU(3)` phase boundary;
- A 5D warped-bulk Seeley-DeWitt heat-kernel derivation explaining why `a₂` sits at `Λ_UV` while
  GUT breaking sits at `w(5) Λ_UV` with unchanged `α_GUT⁻¹ = 45.13`, absence of bulk or
  Kaluza-Klein logarithmic gauge running across the `ln(18^{5/3}) ≈ 4.82` e-fold warped throat, a
  5D `ℍ⁵` / `AdS₅` bulk lift of 4D `ℍ⁴` `{3,4,3,4}` (since `18^{ΔD/3}` is the 3D horosphere linear
  scaling of 4D `ℍ⁴`), 2-loop RGE numerical integration of the warped Higgs/radion portal, or UV
  Planck-brane vacuum-tension cancellation (`σ_UV = σ_RS`, where full-trace `a₀` carries
  `cVacFull = 24 / π²`, giving prefactor `3 / π` in `bareVacuumDensity` after gauge matching
  `f₀ = (π / 8) α_GUT⁻¹`).
-/
theorem thm_wsbs_d3_abelian_qutrit_legendre_dichotomy_and_warped_delta5_spectral_action :
    -- (1) Exact D_3 = FCC 3D horosphere root geometry
    (Fintype.card (Fin 12) = 12 ∧ Function.Injective d3Root ∧
     (∀ r : Fin 12, d3RootDot r r = 2 ∧ (2 : ℤ) ∣ (d3Root r 0 + d3Root r 1 + d3Root r 2)) ∧
     (∀ i : Fin 12, (d3LinkTriangles i).card = 4) ∧
     d3OriginTriangles.card = 24 ∧ d3OriginTriangles.card / 3 = 8 ∧
     (∀ μ ν : Fin 3, μ ≠ ν → d3MagneticNormPerPlane μ ν = 1 / 2) ∧
     (∀ μ : Fin 3, d3ElectricNormPerAxis μ = 2) ∧
     (∀ μ ν ρ : Fin 3, ν ≠ ρ → d3ElectricNormPerAxis μ / d3MagneticNormPerPlane ν ρ = 4)) ∧
    -- (2) Exact (d + 1)D Legendre transform: unit wave speed fixes ONLY the product c_E * c_B = eNorm / bNorm
    ((∀ gLatSq cE v p : ℝ, 0 < gLatSq → 0 < cE →
        linkLegendreObjective gLatSq cE v p =
          v ^ 2 / (2 * gLatSq * cE) - (gLatSq / 2) * cE * (p - v / (gLatSq * cE)) ^ 2 ∧
        linkLegendreObjective gLatSq cE v p ≤ v ^ 2 / (2 * gLatSq * cE) ∧
        linkLegendreObjective gLatSq cE v (v / (gLatSq * cE)) = v ^ 2 / (2 * gLatSq * cE)) ∧
     (∀ cE cB eNorm bNorm : ℝ, 0 < cE → 0 < cB → 0 < eNorm → 0 < bNorm →
        (continuumWaveSpeedSq cE cB eNorm bNorm = 1 ↔ cE * cB = eNorm / bNorm)) ∧
     continuumWaveSpeedSq 4 1 2 (1 / 2) = 1 ∧
     continuumWaveSpeedSq 2 2 2 (1 / 2) = 1 ∧
     continuumWaveSpeedSq (2 * Real.sqrt 2) (Real.sqrt 2) 2 (1 / 2) = 1 ∧
     continuumWaveSpeedSq 3 1 3 1 = 1 ∧
     continuumWaveSpeedSq 6 (1 / 2) 3 1 = 1) ∧
    -- (3) Exact (c_E, c_B)-invariant Abelian U(1) spin-1 qutrit MF dichotomy across D_d vs Z^d (d >= 3)
    ((∀ d : ℕ, 3 ≤ d →
        (∀ gLatSq : ℝ, 0 < gLatSq →
          (HasQutritCoulombSolution (2 * ((d : ℝ) - 1)) 4 1 gLatSq ↔
            gLatSq ^ 4 ≤ 16 * ((d : ℝ) - 1) ^ 2 / 27)) ∧
        (∀ cE cB gLatSq : ℝ, 0 < cE → 0 < cB → 0 < gLatSq →
          (HasQutritCoulombSolutionScaled (4 * ((d : ℝ) - 2)) 3 cE cB gLatSq ↔
            cE ^ 2 * gLatSq ^ 4 ≤ 8 * ((d : ℝ) - 2) ^ 2 * cB ^ 2)) ∧
        (8 * ((d : ℝ) - 2) ^ 2 * (dLatticePrimitiveVol d) ^ 4 /
            ((dLatticeElectricNorm d) ^ 2 * (dLatticeMagneticNorm d) ^ 2) =
          (2 : ℝ) ^ (9 - 2 * (d : ℝ)) / ((d : ℝ) - 1) ^ 2) ∧
        (∀ cE cB gContSq : ℝ, 0 < cE → 0 < cB → 0 < gContSq →
          continuumWaveSpeedSq cE cB (dLatticeElectricNorm d) (dLatticeMagneticNorm d) = 1 →
          let gLatSq := (cB * dLatticeMagneticNorm d / dLatticePrimitiveVol d) * gContSq
          (HasQutritCoulombSolutionScaled (4 * ((d : ℝ) - 2)) 3 cE cB gLatSq ↔
            gContSq ^ 4 ≤ (2 : ℝ) ^ (9 - 2 * (d : ℝ)) / ((d : ℝ) - 1) ^ 2)) ∧
        ((abelianQutritCriticalDdIsotropic d) ^ 4 =
            (2 : ℝ) ^ (9 - 2 * (d : ℝ)) / ((d : ℝ) - 1) ^ 2 ∧
         (abelianQutritCriticalZd d) ^ 4 = 16 * ((d : ℝ) - 1) ^ 2 / 27 ∧
         abelianQutritCriticalDdIsotropic d < abelianQutritCriticalZd d)) ∧
     ((∀ g4Sq : ℝ, 0 < g4Sq → (HasQutritCoulombSolution 4 4 1 g4Sq ↔ g4Sq ^ 4 ≤ 64 / 27)) ∧
      (∀ gLatSq : ℝ, 0 < gLatSq →
        (HasQutritCoulombSolutionScaled 4 3 1 1 gLatSq ↔ gLatSq ^ 4 ≤ 8)) ∧
      (∀ gContSq : ℝ, 0 < gContSq →
        (HasQutritCoulombSolutionScaled 4 3 (2 * Real.sqrt 2) (Real.sqrt 2) gContSq ↔
          gContSq ^ 4 ≤ 2)) ∧
      (∀ gSiteSq : ℝ, 0 < gSiteSq →
        (HasQutritCoulombSolutionScaled 4 3 2 2 gSiteSq ↔ gSiteSq ^ 4 ≤ 8)) ∧
      (∀ gLatSq : ℝ, 0 < gLatSq →
        (HasQutritCoulombSolutionScaled 4 3 4 1 gLatSq ↔ gLatSq ^ 4 ≤ 1 / 2)) ∧
      (∀ g5Sq : ℝ, 0 < g5Sq → (HasQutritCoulombSolution 6 4 1 g5Sq ↔ g5Sq ^ 4 ≤ 16 / 3)) ∧
      (∀ gSiteSq : ℝ, 0 < gSiteSq →
        (HasQutritCoulombSolutionScaled 8 3 3 1 gSiteSq ↔ gSiteSq ^ 4 ≤ 32 / 9)) ∧
      (∀ gContSq : ℝ, 0 < gContSq →
        (HasQutritCoulombSolutionScaled 8 3 6 (1 / 2) gContSq ↔ gContSq ^ 4 ≤ 2 / 9)) ∧
      (∀ cE cB gEffSq : ℝ, 0 < cE → 0 < cB → 0 < gEffSq →
        continuumWaveSpeedSq cE cB 3 1 = 1 →
        let gLatSq := (cB / ((1 / 2 : ℝ) ^ (3 / 4 : ℝ))) * gEffSq
        (HasQutritCoulombSolutionScaled 8 3 cE cB gLatSq ↔ gEffSq ^ 4 ≤ 4 / 9)) ∧
      ((abelianQutritCriticalDdBare 3 / abelianQutritCriticalZd 3) ^ 4 = 27 / 8 ∧
       (135 : ℝ) / 100 < abelianQutritCriticalDdBare 3 / abelianQutritCriticalZd 3) ∧
      ((abelianQutritCriticalDdIsotropic 3) ^ 4 = 2 ∧
       (abelianQutritCriticalZd 3) ^ 4 = 64 / 27 ∧
       (2 : ℝ) < 64 / 27 ∧
       (64 / 27 : ℝ) < 8 ∧
       abelianQutritCriticalDdIsotropic 3 < abelianQutritCriticalZd 3 ∧
       (abelianQutritCriticalDdIsotropic 4) ^ 4 = 2 / 9 ∧
       (abelianQutritCriticalZd 4) ^ 4 = 16 / 3 ∧
       (2 / 9 : ℝ) < 16 / 3 ∧
       (4 / 9 : ℝ) < 16 / 3 ∧
       (32 / 9 : ℝ) < 16 / 3 ∧
       abelianQutritCriticalDdIsotropic 4 < abelianQutritCriticalZd 4))) ∧
    -- (4) Perturbative 2-loop 4D SU(3) RG correlation length (reusing dTheoryTwoLoopLogXi) at L_5 = 13
    ((10 : ℝ) ^ 19 < Real.exp (dTheoryTwoLoopLogXi 3 2 13)) ∧
    -- (5) Algebraic scale-matching identity under the warped {3,4,3,4} Delta_D = 5 ansatz
    ((123 : ℕ) ^ 3 = 1860867 ∧
     (18 : ℕ) ^ 5 = 1889568 ∧
     (124 : ℕ) ^ 3 = 1906624 ∧
     (123 : ℝ) < horosphereWarpInv 5 ∧
     horosphereWarpInv 5 < (124 : ℝ) ∧
     spectralMomentF2 expCutoff / spectralMomentF0 expCutoff = 1 ∧
     (13000 : ℝ) < requiredMomentRatio alphaGutInvAnchor
       (observedPlanckMassGeV / patiSalamGutScaleGeV) ∧
     (let ratio := spectralMomentF2 expCutoff / spectralMomentF0 expCutoff
      let mPlPred := warpedPredictedPlanckMass 5 alphaGutInvAnchor ratio patiSalamGutScaleGeV
      let mGutPred := warpedPredictedGutScale 5 alphaGutInvAnchor ratio observedPlanckMassGeV
      1 < (mPlPred / observedPlanckMassGeV) ^ 2 ∧
      (mPlPred / observedPlanckMassGeV) ^ 2 < (118 : ℝ) / 100 ∧
      |mPlPred / observedPlanckMassGeV - 1| < (1 : ℝ) / 10 ∧
      |mGutPred / patiSalamGutScaleGeV - 1| < (1 : ℝ) / 10)) := by
  refine ⟨⟨Fintype.card_fin 12, d3_root_injective, d3_root_norm_and_parity,
      d3_link_triangles_card, d3_origin_triangles_card, by rw [d3_origin_triangles_card],
      d3_magnetic_norm_eq_half, d3_electric_norm_eq_two, ?_⟩,
    legendre_isotropy_derivation,
    ⟨fun d hd =>
        let hGen := qutrit_general_dd_scaled_and_cb_invariant_threshold d hd
        ⟨fun _ hg => qutrit_general_zd_threshold d hd hg,
          hGen.1, hGen.2.1, hGen.2.2.1, hGen.2.2.2⟩,
      abelian_qutrit_d3_d4_bare_vs_isotropic⟩,
    su3_dtheory_13layers_exceeds_1e19,
    warped_delta5_spectral_action_resolution⟩
  intro μ ν ρ hNe
  rw [d3_electric_norm_eq_two μ, d3_magnetic_norm_eq_half ν ρ hNe]
  norm_num

/-! ## Section 3: `Spin(10)` `A₄` Singlet Bilinear `P₁`, `10_H ⊕ 126_H` Type-I Seesaw Covariance, and Rational `ℤ[1/6]` / `ℤ[ζ₇₂][1/6]` Structure -/

/-- Exact `A₄`-invariant singlet bilinear `(L ⊗ L)_1 = L₁² + 2 L₂ L₃` in the `T`-diagonal basis:
    `P₁ = !![1, 0, 0; 0, 0, 1; 0, 1, 0]`. -/
def a4SingletP1 : Matrix (Fin 3) (Fin 3) ℂ :=
  !![1, 0, 0; 0, 0, 1; 0, 1, 0]

/-- Exact `A₄` `1''`-singlet bilinear `(L ⊗ L)_{1''} = L₂² + 2 L₁ L₃` coupling to `Y^{(4)}_{1'}`:
    `P_{1''} = !![0, 0, 1; 0, 1, 0; 1, 0, 0]`. -/
def a4SingletP1DoublePrime : Matrix (Fin 3) (Fin 3) ℂ :=
  !![0, 0, 1; 0, 1, 0; 1, 0, 0]

/-- Exact `A₄` `1'`-singlet bilinear `(L ⊗ L)_{1'} = L₃² + 2 L₁ L₂` transforming with `ω` under `T`:
    `P_{1'} = !![0, 1, 0; 1, 0, 0; 0, 0, 1]`. -/
def a4SingletP1Prime : Matrix (Fin 3) (Fin 3) ℂ :=
  !![0, 1, 0; 1, 0, 0; 0, 0, 1]

/-- Exact `Spin(10)` `10_H ⊕ 126_H` Type-I Seesaw neutrino mass matrix `M_ν = -(M_Dᵀ * P₁ * M_D)`
    for right-handed Majorana mass `M_R = M_0 P₁` (`P₁⁻¹ = P₁`). -/
def spin10TypeISeesawMat (mD : Matrix (Fin 3) (Fin 3) ℂ) : Matrix (Fin 3) (Fin 3) ℂ :=
  -(mDᵀ * a4SingletP1 * mD)

/-- Pure symmetric `Spin(10)` `Seesaw E2s` Dirac Yukawa ansatz
    `M_D = M_S(Y^{(4)}_3) + g₁ Y^{(4)}_1 P₁ + g₁' Y^{(4)}_{1'} P_{1''}` (zero antisymmetric `120_H`). -/
def seesawE2sDiracMat (Y3 : Fin 3 → ℂ) (y1 y1p g1 g1p : ℂ) : Matrix (Fin 3) (Fin 3) ℂ :=
  a4YukawaMat Y3 + (g1 * y1) • a4SingletP1 + (g1p * y1p) • a4SingletP1DoublePrime

/-- Exact rational localization subring `ℤ[1/6] ⊂ ℝ`. -/
def ringZInv6 : Subring ℝ :=
  Subring.closure {(6 : ℝ)⁻¹}

/-- Winning dual charged-lepton modulus `τ_ℓ = ω + i / 108 ∈ ℤ[ζ₇₂][1/6]`. -/
def tauLeptonWin : ℂ :=
  omega3 + Complex.I / 108

/-- Winning dual neutrino modulus `τ_ν = i + (1 + i) / (12 √2) ∈ ℤ[ζ₇₂][1/6]`. -/
def tauNeutrinoWin : ℂ :=
  Complex.I + (1 + Complex.I) / (12 * (Real.sqrt 2 : ℂ))

/-- Winning `0`-continuous-parameter rational `ℤ[1/6]` coupling tuple `(1, 7/12, 7/12, 7/3, 1/2)`. -/
def winningRationalCouplings : Fin 5 → ℝ :=
  ![(1 : ℝ), (7 : ℝ) / 12, (7 : ℝ) / 12, (7 : ℝ) / 3, (1 : ℝ) / 2]

private lemma omega3_cubed_and_ne_one :
    omega3 ^ 3 = 1 ∧ omega3 ≠ 1 ∧ omega3 ^ 2 ≠ 1 := by
  have h3 : omega3 ^ 3 = 1 := by
    unfold omega3
    rw [← Complex.exp_nat_mul]
    have harg : ((3 : ℕ) : ℂ) * (2 * Real.pi * Complex.I / 3) = 2 * Real.pi * Complex.I := by
      push_cast; ring
    rw [harg, Complex.exp_two_pi_mul_I]
  have hNe1 : omega3 ≠ 1 := by
    intro h1
    have hNoncomm := thm_gamma3_a4_modular_flavor_fixed_points_and_hierarchy_scaling.1.2.2.2.2.2
    have hEq : rho3S * rho3T = rho3T * rho3S := by
      ext i j
      fin_cases i <;> fin_cases j <;>
        simp [rho3S, rho3T, Matrix.mul_apply, Fin.sum_univ_three, h1]
    exact hNoncomm hEq
  have hSqNe1 : omega3 ^ 2 ≠ 1 := by
    intro h2
    have : omega3 = 1 := by
      calc
        omega3 = omega3 * 1 := (mul_one _).symm
        _ = omega3 * omega3 ^ 2 := by rw [h2]
        _ = omega3 ^ 3 := by ring
        _ = 1 := h3
    exact hNe1 this
  exact ⟨h3, hNe1, hSqNe1⟩

private theorem a4_singlet_bilinears_and_identity_nogo :
    a4SingletP1ᵀ = a4SingletP1 ∧
    a4SingletP1 ^ 2 = 1 ∧
    a4SingletP1 * a4SingletP1 = 1 ∧
    rho3Sᵀ * a4SingletP1 * rho3S = a4SingletP1 ∧
    rho3Tᵀ * a4SingletP1 * rho3T = a4SingletP1 ∧
    rho3S * a4SingletP1 * rho3Sᵀ = a4SingletP1 ∧
    rho3T * a4SingletP1 * rho3Tᵀ = a4SingletP1 ∧
    rho3Tᵀ * (1 : Matrix (Fin 3) (Fin 3) ℂ) * rho3T ≠ 1 ∧
    a4SingletP1DoublePrimeᵀ = a4SingletP1DoublePrime ∧
    a4SingletP1DoublePrime ^ 2 = 1 ∧
    rho3Sᵀ * a4SingletP1DoublePrime * rho3S = a4SingletP1DoublePrime ∧
    rho3Tᵀ * a4SingletP1DoublePrime * rho3T = (omega3 ^ 2) • a4SingletP1DoublePrime ∧
    (∀ y : ℂ, rho3Tᵀ * ((omega3 * y) • a4SingletP1DoublePrime) * rho3T =
      y • a4SingletP1DoublePrime) ∧
    rho3Tᵀ * a4SingletP1Prime * rho3T = omega3 • a4SingletP1Prime := by
  have hω := omega3_cubed_and_ne_one
  have hP1T : a4SingletP1ᵀ = a4SingletP1 := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [a4SingletP1]
  have hP1Mul : a4SingletP1 * a4SingletP1 = 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [a4SingletP1, Matrix.mul_apply, Fin.sum_univ_three]
  have hP1Sq : a4SingletP1 ^ 2 = 1 := by rw [sq]; exact hP1Mul
  have hP1S : rho3Sᵀ * a4SingletP1 * rho3S = a4SingletP1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [rho3S, a4SingletP1, Matrix.mul_apply, Fin.sum_univ_three] <;> norm_num
  have hP1TR : rho3Tᵀ * a4SingletP1 * rho3T = a4SingletP1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [rho3T, a4SingletP1, Matrix.mul_apply, Fin.sum_univ_three]
    · linear_combination hω.1
    · linear_combination hω.1
  have hSTrans : rho3Sᵀ = rho3S := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [rho3S]
  have hTTrans : rho3Tᵀ = rho3T := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [rho3T]
  have hP1SR : rho3S * a4SingletP1 * rho3Sᵀ = a4SingletP1 := by
    rw [hSTrans]; simpa only [hSTrans] using hP1S
  have hP1TR' : rho3T * a4SingletP1 * rho3Tᵀ = a4SingletP1 := by
    rw [hTTrans]; simpa only [hTTrans] using hP1TR
  have hIdBreaks : rho3Tᵀ * (1 : Matrix (Fin 3) (Fin 3) ℂ) * rho3T ≠ 1 := by
    intro hEq
    have h11 := congrArg (fun M : Matrix (Fin 3) (Fin 3) ℂ => M 1 1) hEq
    simp [rho3T, Matrix.mul_apply, Fin.sum_univ_three, sq] at h11
    have hSq : omega3 ^ 2 = 1 := by rw [sq]; exact h11
    exact hω.2.2 hSq
  have hP1ppT : a4SingletP1DoublePrimeᵀ = a4SingletP1DoublePrime := by
    ext i j; fin_cases i <;> fin_cases j <;> simp [a4SingletP1DoublePrime]
  have hP1ppSq : a4SingletP1DoublePrime ^ 2 = 1 := by
    rw [sq]
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [a4SingletP1DoublePrime, Matrix.mul_apply, Fin.sum_univ_three]
  have hP1ppS : rho3Sᵀ * a4SingletP1DoublePrime * rho3S = a4SingletP1DoublePrime := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [rho3S, a4SingletP1DoublePrime, Matrix.mul_apply, Fin.sum_univ_three] <;> norm_num
  have hP1ppTR : rho3Tᵀ * a4SingletP1DoublePrime * rho3T = (omega3 ^ 2) • a4SingletP1DoublePrime := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [rho3T, a4SingletP1DoublePrime, Matrix.mul_apply, Fin.sum_univ_three]
    · ring
  have hP1ppCov : ∀ y : ℂ, rho3Tᵀ * ((omega3 * y) • a4SingletP1DoublePrime) * rho3T =
      y • a4SingletP1DoublePrime := by
    intro y
    rw [Matrix.mul_smul, Matrix.smul_mul, hP1ppTR, smul_smul]
    congr 1
    linear_combination y * hω.1
  have hP1pTR : rho3Tᵀ * a4SingletP1Prime * rho3T = omega3 • a4SingletP1Prime := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [rho3T, a4SingletP1Prime, Matrix.mul_apply, Fin.sum_univ_three]
    · linear_combination omega3 * hω.1
  exact ⟨hP1T, hP1Sq, hP1Mul, hP1S, hP1TR, hP1SR, hP1TR', hIdBreaks, hP1ppT, hP1ppSq,
    hP1ppS, hP1ppTR, hP1ppCov, hP1pTR⟩

private theorem spin10_seesaw_symmetry_and_a4_covariance :
    (∀ mD : Matrix (Fin 3) (Fin 3) ℂ,
      (spin10TypeISeesawMat mD)ᵀ = spin10TypeISeesawMat mD) ∧
    (∀ mD : Matrix (Fin 3) (Fin 3) ℂ, mDᵀ = mD →
      spin10TypeISeesawMat mD = -(mD * a4SingletP1 * mD)) ∧
    (∀ g mD mD' : Matrix (Fin 3) (Fin 3) ℂ, ∀ lam : ℂ,
      g * a4SingletP1 * gᵀ = a4SingletP1 →
      gᵀ * mD' * g = lam • mD →
      gᵀ * spin10TypeISeesawMat mD' * g = (lam ^ 2) • spin10TypeISeesawMat mD) ∧
    (∀ (Y3 : Fin 3 → ℂ) (y1 y1p g1 g1p : ℂ),
      (seesawE2sDiracMat Y3 y1 y1p g1 g1p)ᵀ = seesawE2sDiracMat Y3 y1 y1p g1 g1p) ∧
    (∀ (Y3 : Fin 3 → ℂ) (y1 y1p g1 g1p lam : ℂ),
      rho3Sᵀ * seesawE2sDiracMat (lam • (rho3S *ᵥ Y3)) (lam * y1) (lam * y1p) g1 g1p * rho3S =
        lam • seesawE2sDiracMat Y3 y1 y1p g1 g1p ∧
      rho3Sᵀ * spin10TypeISeesawMat
          (seesawE2sDiracMat (lam • (rho3S *ᵥ Y3)) (lam * y1) (lam * y1p) g1 g1p) * rho3S =
        (lam ^ 2) • spin10TypeISeesawMat (seesawE2sDiracMat Y3 y1 y1p g1 g1p)) ∧
    (∀ (Y3 : Fin 3 → ℂ) (y1 y1p g1 g1p : ℂ),
      rho3Tᵀ * seesawE2sDiracMat (rho3T *ᵥ Y3) y1 (omega3 * y1p) g1 g1p * rho3T =
        seesawE2sDiracMat Y3 y1 y1p g1 g1p ∧
      rho3Tᵀ * spin10TypeISeesawMat
          (seesawE2sDiracMat (rho3T *ᵥ Y3) y1 (omega3 * y1p) g1 g1p) * rho3T =
        spin10TypeISeesawMat (seesawE2sDiracMat Y3 y1 y1p g1 g1p)) := by
  have hBi := a4_singlet_bilinears_and_identity_nogo
  have hWork := thm_gamma3_a4_modular_flavor_fixed_points_and_hierarchy_scaling
  have hYukSym : ∀ Y : Fin 3 → ℂ, (a4YukawaMat Y)ᵀ = a4YukawaMat Y := hWork.2.2.2.1.1
  have hYukS : ∀ Y : Fin 3 → ℂ, rho3Sᵀ * a4YukawaMat (rho3S *ᵥ Y) * rho3S = a4YukawaMat Y :=
    hWork.2.2.2.1.2.1
  have hYukT : ∀ Y : Fin 3 → ℂ, rho3Tᵀ * a4YukawaMat (rho3T *ᵥ Y) * rho3T = a4YukawaMat Y :=
    hWork.2.2.2.1.2.2.1
  have hYukSmul : ∀ (lam : ℂ) (Y : Fin 3 → ℂ), a4YukawaMat (lam • Y) = lam • a4YukawaMat Y := by
    intro lam Y
    ext i j
    fin_cases i <;> fin_cases j <;> simp [a4YukawaMat] <;> ring
  have hSeesawSym : ∀ mD : Matrix (Fin 3) (Fin 3) ℂ,
      (spin10TypeISeesawMat mD)ᵀ = spin10TypeISeesawMat mD := by
    intro mD
    unfold spin10TypeISeesawMat
    rw [Matrix.transpose_neg, Matrix.transpose_mul, Matrix.transpose_mul, hBi.1,
      Matrix.transpose_transpose, Matrix.mul_assoc]
  have hSeesawCov : ∀ g mD mD' : Matrix (Fin 3) (Fin 3) ℂ, ∀ lam : ℂ,
      g * a4SingletP1 * gᵀ = a4SingletP1 →
      gᵀ * mD' * g = lam • mD →
      gᵀ * spin10TypeISeesawMat mD' * g = (lam ^ 2) • spin10TypeISeesawMat mD := by
    intro g mD mD' lam hgP hgM
    have hgMT : gᵀ * mD'ᵀ * g = lam • mDᵀ := by
      have hT := congrArg Matrix.transpose hgM
      rw [Matrix.transpose_mul, Matrix.transpose_mul, Matrix.transpose_transpose,
        Matrix.transpose_smul, ← Matrix.mul_assoc] at hT
      exact hT
    unfold spin10TypeISeesawMat
    rw [Matrix.mul_neg, Matrix.neg_mul, smul_neg]
    congr 1
    calc
      gᵀ * (mD'ᵀ * a4SingletP1 * mD') * g
          = gᵀ * (mD'ᵀ * (g * a4SingletP1 * gᵀ) * mD') * g := by rw [hgP]
      _ = (gᵀ * mD'ᵀ * g) * a4SingletP1 * (gᵀ * mD' * g) := by simp only [Matrix.mul_assoc]
      _ = (lam • mDᵀ) * a4SingletP1 * (lam • mD) := by rw [hgMT, hgM]
      _ = (lam ^ 2) • (mDᵀ * a4SingletP1 * mD) := by
            rw [Matrix.smul_mul, Matrix.smul_mul, Matrix.mul_smul, smul_smul, sq]
  refine ⟨hSeesawSym, ?_, hSeesawCov, ?_, ?_, ?_⟩
  · intro mD hSym
    unfold spin10TypeISeesawMat
    rw [hSym]
  · intro Y3 y1 y1p g1 g1p
    unfold seesawE2sDiracMat
    rw [Matrix.transpose_add, Matrix.transpose_add, Matrix.transpose_smul, Matrix.transpose_smul,
      hYukSym Y3, hBi.1, hBi.2.2.2.2.2.2.2.2.1]
  · intro Y3 y1 y1p g1 g1p lam
    have hDiracS :
        rho3Sᵀ * seesawE2sDiracMat (lam • (rho3S *ᵥ Y3)) (lam * y1) (lam * y1p) g1 g1p * rho3S =
          lam • seesawE2sDiracMat Y3 y1 y1p g1 g1p := by
      unfold seesawE2sDiracMat
      rw [hYukSmul]
      simp only [Matrix.mul_add, Matrix.add_mul, Matrix.mul_smul, Matrix.smul_mul,
        hYukS Y3, hBi.2.2.2.1, hBi.2.2.2.2.2.2.2.2.2.2.1, smul_add, smul_smul]
      congr 1
      · congr 1
        congr 1
        ring
      · congr 1
        ring
    refine ⟨hDiracS, hSeesawCov rho3S _ _ lam hBi.2.2.2.2.2.1 hDiracS⟩
  · intro Y3 y1 y1p g1 g1p
    have hDiracT :
        rho3Tᵀ * seesawE2sDiracMat (rho3T *ᵥ Y3) y1 (omega3 * y1p) g1 g1p * rho3T =
          seesawE2sDiracMat Y3 y1 y1p g1 g1p := by
      unfold seesawE2sDiracMat
      have hScal : g1p * (omega3 * y1p) = omega3 * (g1p * y1p) := by ring
      rw [hScal]
      simp only [Matrix.mul_add, Matrix.add_mul, Matrix.mul_smul, Matrix.smul_mul,
        hYukT Y3, hBi.2.2.2.2.1]
      congr 1
      have hTerm := hBi.2.2.2.2.2.2.2.2.2.2.2.2.1 (g1p * y1p)
      simpa only [Matrix.mul_smul, Matrix.smul_mul] using hTerm
    have hSee := hSeesawCov rho3T _ _ 1 hBi.2.2.2.2.2.2.1 (by simpa using hDiracT)
    exact ⟨hDiracT, by simpa using hSee⟩

private theorem winning_moduli_and_rationals_membership :
    tauLeptonWin ∈ ringZ72Inv6 ∧
    tauNeutrinoWin ∈ ringZ72Inv6 ∧
    0 < tauLeptonWin.im ∧
    0 < tauNeutrinoWin.im ∧
    tauLeptonWin ≠ tauNeutrinoWin ∧
    (∀ i : Fin 5, winningRationalCouplings i ∈ ringZInv6) ∧
    (∀ i : Fin 5, (winningRationalCouplings i : ℂ) ∈ ringZ72Inv6) ∧
    (∀ i : Fin 5, (1 : ℝ) / 4 ≤ winningRationalCouplings i ∧ winningRationalCouplings i ≤ 4) := by
  have hSadm := thm_sadm_dual_cusp_z72_modular_weights_2_6_14_and_u_ext_reduction.1
  have hI : Complex.I ∈ ringZ72Inv6 := hSadm.1
  have hω : omega3 ∈ ringZ72Inv6 := hSadm.2.1
  have hSqrt2Inv : (Real.sqrt 2 : ℂ)⁻¹ ∈ ringZ72Inv6 := hSadm.2.2.2.2.2.2.1
  have h6invC : (6 : ℂ)⁻¹ ∈ ringZ72Inv6 := Subring.subset_closure (by simp)
  have h2invC : (2 : ℂ)⁻¹ ∈ ringZ72Inv6 := by
    have heq : (3 : ℂ) * (6 : ℂ)⁻¹ = (2 : ℂ)⁻¹ := by norm_num
    rw [← heq]
    exact Subring.mul_mem _ (natCast_mem ringZ72Inv6 3) h6invC
  have h3invC : (3 : ℂ)⁻¹ ∈ ringZ72Inv6 := by
    have heq : (2 : ℂ) * (6 : ℂ)⁻¹ = (3 : ℂ)⁻¹ := by norm_num
    rw [← heq]
    exact Subring.mul_mem _ (natCast_mem ringZ72Inv6 2) h6invC
  have h108invC : (108 : ℂ)⁻¹ ∈ ringZ72Inv6 := by
    have heq : (108 : ℂ)⁻¹ = (3 : ℂ)⁻¹ * (6 : ℂ)⁻¹ ^ 2 := by norm_num
    rw [heq]
    exact Subring.mul_mem _ h3invC (Subring.pow_mem _ h6invC 2)
  have h12invC : (12 : ℂ)⁻¹ ∈ ringZ72Inv6 := by
    have heq : (12 : ℂ)⁻¹ = (2 : ℂ)⁻¹ * (6 : ℂ)⁻¹ := by norm_num
    rw [heq]
    exact Subring.mul_mem _ h2invC h6invC
  have hTauLMem : tauLeptonWin ∈ ringZ72Inv6 := by
    unfold tauLeptonWin
    rw [div_eq_mul_inv]
    exact Subring.add_mem _ hω (Subring.mul_mem _ hI h108invC)
  have hTauNuMem : tauNeutrinoWin ∈ ringZ72Inv6 := by
    unfold tauNeutrinoWin
    rw [div_eq_mul_inv, mul_inv]
    exact Subring.add_mem _ hI
      (Subring.mul_mem _ (Subring.add_mem _ (Subring.one_mem _) hI)
        (Subring.mul_mem _ h12invC hSqrt2Inv))
  have hωParts : omega3.re = -(1 : ℝ) / 2 ∧ omega3.im = Real.sqrt 3 / 2 := by
    have hcos : Real.cos (2 * Real.pi / 3) = -(1 : ℝ) / 2 := by
      rw [show 2 * Real.pi / 3 = Real.pi - Real.pi / 3 by ring,
        Real.cos_pi_sub, Real.cos_pi_div_three]
      ring
    have hsin : Real.sin (2 * Real.pi / 3) = Real.sqrt 3 / 2 := by
      rw [show 2 * Real.pi / 3 = Real.pi - Real.pi / 3 by ring,
        Real.sin_pi_sub, Real.sin_pi_div_three]
    have hωEq : omega3 = ((-(1 : ℝ) / 2 : ℝ) : ℂ) + ((Real.sqrt 3 / 2 : ℝ) : ℂ) * Complex.I := by
      unfold omega3
      have harg : 2 * (Real.pi : ℂ) * Complex.I / 3 =
          ((2 * Real.pi / 3 : ℝ) : ℂ) * Complex.I := by push_cast; ring
      rw [harg, Complex.exp_mul_I, ← Complex.ofReal_cos (2 * Real.pi / 3),
        ← Complex.ofReal_sin (2 * Real.pi / 3), hcos, hsin]
    rw [hωEq]
    constructor <;> simp
  have hTauLParts : tauLeptonWin.re = -(1 : ℝ) / 2 ∧
      tauLeptonWin.im = Real.sqrt 3 / 2 + 1 / 108 := by
    unfold tauLeptonWin
    have h108 : (108 : ℂ) = ((108 : ℝ) : ℂ) := by norm_num
    rw [Complex.add_re, Complex.add_im, hωParts.1, hωParts.2, h108,
      Complex.div_ofReal_re, Complex.div_ofReal_im]
    simp
  have hTauNuParts : tauNeutrinoWin.re = 1 / (12 * Real.sqrt 2) ∧
      tauNeutrinoWin.im = 1 + 1 / (12 * Real.sqrt 2) := by
    unfold tauNeutrinoWin
    have hDen : (12 : ℂ) * (Real.sqrt 2 : ℂ) = ((12 * Real.sqrt 2 : ℝ) : ℂ) := by push_cast; rfl
    rw [Complex.add_re, Complex.add_im, hDen, Complex.div_ofReal_re, Complex.div_ofReal_im]
    simp
  have hSqrt2Pos : (0 : ℝ) < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  have hSqrt3Pos : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have hTauLIm : 0 < tauLeptonWin.im := by rw [hTauLParts.2]; positivity
  have hTauNuIm : 0 < tauNeutrinoWin.im := by rw [hTauNuParts.2]; positivity
  have hDistinct : tauLeptonWin ≠ tauNeutrinoWin := by
    intro hEq
    have hRe := congrArg Complex.re hEq
    rw [hTauLParts.1, hTauNuParts.1] at hRe
    have hRPos : 0 < 1 / (12 * Real.sqrt 2) := by positivity
    linarith
  have h6invR : (6 : ℝ)⁻¹ ∈ ringZInv6 := Subring.subset_closure (by simp)
  have hRatZ6 : ∀ i : Fin 5, winningRationalCouplings i ∈ ringZInv6 := by
    intro i
    fin_cases i
    · exact Subring.one_mem _
    · change winningRationalCouplings 1 ∈ ringZInv6
      have heq : winningRationalCouplings 1 = (21 : ℝ) * (6 : ℝ)⁻¹ ^ 2 := by
        simp [winningRationalCouplings]; norm_num
      rw [heq]
      exact Subring.mul_mem _ (natCast_mem ringZInv6 21) (Subring.pow_mem _ h6invR 2)
    · change winningRationalCouplings 2 ∈ ringZInv6
      have heq : winningRationalCouplings 2 = (21 : ℝ) * (6 : ℝ)⁻¹ ^ 2 := by
        simp [winningRationalCouplings]; norm_num
      rw [heq]
      exact Subring.mul_mem _ (natCast_mem ringZInv6 21) (Subring.pow_mem _ h6invR 2)
    · change winningRationalCouplings 3 ∈ ringZInv6
      have heq : winningRationalCouplings 3 = (14 : ℝ) * (6 : ℝ)⁻¹ := by
        simp [winningRationalCouplings]; norm_num
      rw [heq]
      exact Subring.mul_mem _ (natCast_mem ringZInv6 14) h6invR
    · change winningRationalCouplings 4 ∈ ringZInv6
      have heq : winningRationalCouplings 4 = (3 : ℝ) * (6 : ℝ)⁻¹ := by
        simp [winningRationalCouplings]; norm_num
      rw [heq]
      exact Subring.mul_mem _ (natCast_mem ringZInv6 3) h6invR
  have hRatZ72 : ∀ i : Fin 5, (winningRationalCouplings i : ℂ) ∈ ringZ72Inv6 := by
    intro i
    fin_cases i
    · simp [winningRationalCouplings]
    · change (winningRationalCouplings 1 : ℂ) ∈ ringZ72Inv6
      have heq : (winningRationalCouplings 1 : ℂ) = (21 : ℂ) * (6 : ℂ)⁻¹ ^ 2 := by
        simp [winningRationalCouplings]; norm_num
      rw [heq]
      exact Subring.mul_mem _ (natCast_mem ringZ72Inv6 21) (Subring.pow_mem _ h6invC 2)
    · change (winningRationalCouplings 2 : ℂ) ∈ ringZ72Inv6
      have heq : (winningRationalCouplings 2 : ℂ) = (21 : ℂ) * (6 : ℂ)⁻¹ ^ 2 := by
        simp [winningRationalCouplings]; norm_num
      rw [heq]
      exact Subring.mul_mem _ (natCast_mem ringZ72Inv6 21) (Subring.pow_mem _ h6invC 2)
    · change (winningRationalCouplings 3 : ℂ) ∈ ringZ72Inv6
      have heq : (winningRationalCouplings 3 : ℂ) = (14 : ℂ) * (6 : ℂ)⁻¹ := by
        simp [winningRationalCouplings]; norm_num
      rw [heq]
      exact Subring.mul_mem _ (natCast_mem ringZ72Inv6 14) h6invC
    · change (winningRationalCouplings 4 : ℂ) ∈ ringZ72Inv6
      have heq : (winningRationalCouplings 4 : ℂ) = (3 : ℂ) * (6 : ℂ)⁻¹ := by
        simp [winningRationalCouplings]; norm_num
      rw [heq]
      exact Subring.mul_mem _ (natCast_mem ringZ72Inv6 3) h6invC
  have hRatO1 : ∀ i : Fin 5, (1 : ℝ) / 4 ≤ winningRationalCouplings i ∧
      winningRationalCouplings i ≤ 4 := by
    intro i
    fin_cases i <;> simp [winningRationalCouplings] <;> norm_num
  exact ⟨hTauLMem, hTauNuMem, hTauLIm, hTauNuIm, hDistinct, hRatZ6, hRatZ72, hRatO1⟩

/--
Scope: Formalizes the exact `A₄` singlet bilinear matrices `P₁ = !![1,0,0; 0,0,1; 0,1,0]` and
`P_{1''} = !![0,0,1; 0,1,0; 1,0,0]` (and `P_{1'}`) over `ℂ` in `Work`'s `T`-diagonal triplet
basis (`rho3S`, `rho3T`), proving:
1. Exact `A₄` covariance of `P₁` (`ρ₃(S)ᵀ P₁ ρ₃(S) = P₁`, `ρ₃(T)ᵀ P₁ ρ₃(T) = P₁`), symmetry
   `P₁ᵀ = P₁`, involution `P₁² = 1`, exact non-covariance of `I₃` (`ρ₃(T)ᵀ I₃ ρ₃(T) ≠ I₃`), and
   exact `S`-invariance and `(1'' × 1') → 1` `T`-covariance of `P_{1''}`
   (`ρ₃(T)ᵀ P_{1''} ρ₃(T) = ω² • P_{1''}`, so `ρ₃(T)ᵀ ((ω y) • P_{1''}) ρ₃(T) = y • P_{1''}`,
   while `ρ₃(T)ᵀ P_{1'} ρ₃(T) = ω • P_{1'}`);
2. Exact `Spin(10)` `10_H ⊕ 126_H` Type-I Seesaw symmetry preservation and `Γ₃ ≅ A₄` modular
   covariance: for every `M_D`, `M_ν = -(M_Dᵀ P₁ M_D)` is strictly symmetric (`M_νᵀ = M_ν`) and
   transforms covariantly with squared automorphy factor `λ²` under every `g` preserving `P₁`,
   instantiated directly on the pure-symmetric `Seesaw E2s` Dirac ansatz under both `S` and `T`;
3. Exact `ringZ72Inv6 = ℤ[ζ₇₂][1/6]` membership and upper-half-plane distinctness of the winning
   dual moduli `τ_ℓ = ω + i / 108` and `τ_ν = i + (1 + i) / (12 √2)`, together with exact
   `ℤ[1/6]` (and `ℤ[ζ₇₂][1/6]`) membership and `O(1)` bounds `[1/4, 4]` of the five
   zero-continuous-parameter rational couplings `(1, 7/12, 7/12, 7/3, 1/2)`.

Does not prove:
- Numerical Dedekind `η(τ)` `q`-series evaluation of weight-2/4 `Γ₃ ≅ A₄` modular forms, Takagi
  SVD diagonalization, the numerical 6-observable lepton fit (`2.26%` RMS, `χ²/DoF = 0.99`,
  `δ_CP = 206.4°`, `Σ m_ν = 61.3 meV`), or the `4.70%` RMS rational fit (computed in the
  companion TypeScript laboratory);
- A dynamical scalar-potential derivation stabilizing `τ_ℓ ≠ τ_ν`, discrete look-elsewhere
  penalties across scanned seesaw architectures, RGE evolution from `M_GUT` to `M_Z`, or
  quark-sector CKM extensions.
-/
theorem thm_wsbs_spin10_a4_p1_singlet_bilinear_and_rational_z6_seesaw_structure :
    -- (1) Exact A_4 singlet bilinears P_1, P_1'', P_1' and non-covariance of I_3
    (a4SingletP1ᵀ = a4SingletP1 ∧
     a4SingletP1 ^ 2 = 1 ∧
     a4SingletP1 * a4SingletP1 = 1 ∧
     rho3Sᵀ * a4SingletP1 * rho3S = a4SingletP1 ∧
     rho3Tᵀ * a4SingletP1 * rho3T = a4SingletP1 ∧
     rho3S * a4SingletP1 * rho3Sᵀ = a4SingletP1 ∧
     rho3T * a4SingletP1 * rho3Tᵀ = a4SingletP1 ∧
     rho3Tᵀ * (1 : Matrix (Fin 3) (Fin 3) ℂ) * rho3T ≠ 1 ∧
     a4SingletP1DoublePrimeᵀ = a4SingletP1DoublePrime ∧
     a4SingletP1DoublePrime ^ 2 = 1 ∧
     rho3Sᵀ * a4SingletP1DoublePrime * rho3S = a4SingletP1DoublePrime ∧
     rho3Tᵀ * a4SingletP1DoublePrime * rho3T = (omega3 ^ 2) • a4SingletP1DoublePrime ∧
     (∀ y : ℂ, rho3Tᵀ * ((omega3 * y) • a4SingletP1DoublePrime) * rho3T =
       y • a4SingletP1DoublePrime) ∧
     rho3Tᵀ * a4SingletP1Prime * rho3T = omega3 • a4SingletP1Prime) ∧
    -- (2) Exact Spin(10) 10_H + 126_H Type-I Seesaw symmetry preservation and Gamma_3 = A_4 covariance
    ((∀ mD : Matrix (Fin 3) (Fin 3) ℂ,
        (spin10TypeISeesawMat mD)ᵀ = spin10TypeISeesawMat mD) ∧
     (∀ mD : Matrix (Fin 3) (Fin 3) ℂ, mDᵀ = mD →
        spin10TypeISeesawMat mD = -(mD * a4SingletP1 * mD)) ∧
     (∀ g mD mD' : Matrix (Fin 3) (Fin 3) ℂ, ∀ lam : ℂ,
        g * a4SingletP1 * gᵀ = a4SingletP1 →
        gᵀ * mD' * g = lam • mD →
        gᵀ * spin10TypeISeesawMat mD' * g = (lam ^ 2) • spin10TypeISeesawMat mD) ∧
     (∀ (Y3 : Fin 3 → ℂ) (y1 y1p g1 g1p : ℂ),
        (seesawE2sDiracMat Y3 y1 y1p g1 g1p)ᵀ = seesawE2sDiracMat Y3 y1 y1p g1 g1p) ∧
     (∀ (Y3 : Fin 3 → ℂ) (y1 y1p g1 g1p lam : ℂ),
        rho3Sᵀ * seesawE2sDiracMat (lam • (rho3S *ᵥ Y3)) (lam * y1) (lam * y1p) g1 g1p * rho3S =
          lam • seesawE2sDiracMat Y3 y1 y1p g1 g1p ∧
        rho3Sᵀ * spin10TypeISeesawMat
            (seesawE2sDiracMat (lam • (rho3S *ᵥ Y3)) (lam * y1) (lam * y1p) g1 g1p) * rho3S =
          (lam ^ 2) • spin10TypeISeesawMat (seesawE2sDiracMat Y3 y1 y1p g1 g1p)) ∧
     (∀ (Y3 : Fin 3 → ℂ) (y1 y1p g1 g1p : ℂ),
        rho3Tᵀ * seesawE2sDiracMat (rho3T *ᵥ Y3) y1 (omega3 * y1p) g1 g1p * rho3T =
          seesawE2sDiracMat Y3 y1 y1p g1 g1p ∧
        rho3Tᵀ * spin10TypeISeesawMat
            (seesawE2sDiracMat (rho3T *ᵥ Y3) y1 (omega3 * y1p) g1 g1p) * rho3T =
          spin10TypeISeesawMat (seesawE2sDiracMat Y3 y1 y1p g1 g1p))) ∧
    -- (3) Exact Z[zeta_72][1/6] moduli and Z[1/6] O(1) rational coupling membership
    (tauLeptonWin ∈ ringZ72Inv6 ∧
     tauNeutrinoWin ∈ ringZ72Inv6 ∧
     0 < tauLeptonWin.im ∧
     0 < tauNeutrinoWin.im ∧
     tauLeptonWin ≠ tauNeutrinoWin ∧
     (∀ i : Fin 5, winningRationalCouplings i ∈ ringZInv6) ∧
     (∀ i : Fin 5, (winningRationalCouplings i : ℂ) ∈ ringZ72Inv6) ∧
     (∀ i : Fin 5, (1 : ℝ) / 4 ≤ winningRationalCouplings i ∧ winningRationalCouplings i ≤ 4)) :=
  ⟨a4_singlet_bilinears_and_identity_nogo,
    spin10_seesaw_symmetry_and_a4_covariance,
    winning_moduli_and_rationals_membership⟩

end WarpedSpectralActionBipartitePolarAndSeesawFlavor
end Vibe

end
