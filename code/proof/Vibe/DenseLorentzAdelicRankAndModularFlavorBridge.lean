module

public import Vibe.CuspGrowth
public import Vibe.TernaryHypercube24CellIsotropyAndSpectrum
public import Work.DenseSO3SO4LorentzCartanAndTernaryRoots
public import Work.AdelicCyclotomicBruhatTitsAndCongruenceRank
public import Work.NonEuclideanSchlafliDataProcessingAndTwoLoopRGE
public import Work.ModularFlavorGamma3Spin10TwoLoopCouplingsAndSelfDualD4

/-!
# Vibe Theory: Dense Lorentz/SO(4), Adelic Congruence Rank, Two-Loop Spin(10) RGE, and Modular Flavor Bridge

Scope: Five constructive headline theorems pairing `Work`'s dense rational/cyclotomic rotation and
Lorentz subgroups, ternary weight-2 root unification, adelic cyclotomic splitting, Hurwitz/Bruhat-Tits
orbits and `{3,4,3,4}` `ℚ_p`-rank dichotomy, two-loop `Spin(10)` Pati-Salam RGE and `M_96` Connes
order-one classification, `Γ_3 ≅ A_4` modular flavor hierarchy, `ℤ[ζ_72][1/6]` plaquette gap and
`18^{-D}` horizon lock, and commutative-monoid anagram / reversible valence decoupling alongside
`Vibe.TernaryHypercube24CellIsotropyAndSpectrum` and `Vibe.CuspGrowth`:

1. `thm_dlam_dense_so3_so4_lorentz_and_ternary_roots`: Exact `SO(3)` and `SO(4)` (`S^3 × S^3 ↠ SO(4)`)
   Hurwitz density, 6-parameter `SO^+(3,1)` density from four fixed matrices over `ℤ[√2, √3][1/5]`,
   and `A_3 ⊂ D_4 ⊂ D_5` / `A_4` / `16_L + 16_R` ternary weight-2 root unification paired with
   Vibe's 81-point ternary 4-cube shell decomposition and unique single-shell 4th-order `SO(4)`
   isotropy of `shell 2`.
2. `thm_dlam_adelic_cyclotomic_bruhat_tits_and_congruence_rank`: Finite-étale splitting of
   `ℤ[ζ_9][1/6]`, `ℤ[ζ_72][1/6]`, and `ℤ[ζ_360][1/30]` modulo `19, 73, 1801`, universal odd-prime
   quaternion splitting `ℍ(𝔽_p) ≃ₐ M_2(𝔽_p)` with `p + 1` Hurwitz left-`2T` orbits and Kesten-McKay
   Ramanujan gap `2√5 / 6 < 3/4`, the `{3,4,3,4}` Hasse-Witt `ℚ_2` rank-1 vs odd-`ℚ_p` rank-2
   dichotomy, and the mod-73 periodic unitary shadow filter paired with Vibe's three-orthoplex
   `27 = 3 + 24` decomposition and `(24, 72, 73, 96, 360)` cyclotomic invariants.
3. `thm_dlam_two_loop_spin10_rge_villain_self_dual_and_m96_order_one`: 1-loop and 2-loop
   `G_321 → G_422 → Spin(10)` Machacek-Vaughn RGE unification, 4D Villain self-duality separation
   (`α_sd⁻¹ = 2`, rescaled `24 < 35`) and PDG-box `Spin(10)` Pati-Salam RGE window with 1-loop QED
   running negative control, and 96-dimensional non-replicated `M_96` Connes order-one classification
   paired with Vibe's anti-numerology running-coupling scope boundary.
4. `thm_dlam_modular_flavor_z72_plaquette_horizon_and_valence_decoupling`: `Γ_3 ≅ A_4` modular
   flavor elliptic fixed points (`τ = i, ω`) and `1 : ε : ε²` hierarchy scaling, `ℤ[ζ_72][1/6]`
   discrete Wilson plaquette gap `> 1/300` and `{3,4,3,4}` `18^97 < 10^122 < 18^98` horizon lock,
   and universal commutative-monoid anagram equivalence plus reversible `vedanā`/`tṛṣṇā` valence
   decoupling paired with Vibe's unconditional `cuspShell (D + 1) ≥ 18 * cuspShell D` and
   `cuspShell D ≥ 18^D` cusp-shell growth.
5. `thm_dlam_master_scope_boundary`: Unified summary certificate of the Tier-A mathematical
   invariants paired with explicit Tier-C open-frontier markers.

Does not prove: A zero-free-parameter derivation of the Standard Model gauge couplings or `α⁻¹(0)`
from lattice combinatorics, dynamical lattice boost invariance of a discrete quantum cellular
automaton (as opposed to kinematic subgroup density in `SO^+(3,1)`), a zero-free-parameter dynamical
selection of the bulk depth `D_* ∈ {97, 98}` or resolution of the cosmological constant problem,
analytic Dedekind eta / Eisenstein modular forms or numerical PDG quark/lepton/PMNS fits, or
global Chebotarev / Ramanujan-Petersson Hecke bounds on finite Cayley quotients.
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace DenseLorentzAdelicRankAndModularFlavorBridge

open scoped BigOperators Matrix Matrix.Norms.Frobenius
open Work.ConnesOrderOneUnrestrictedAndLorentzBoostGroup
open Work.DenseSO3SO4LorentzCartanAndTernaryRoots
open Work.AdelicCyclotomicBruhatTitsAndCongruenceRank hiding zeta72
open Work.NonEuclideanSchlafliDataProcessingAndTwoLoopRGE
open Work.ModularFlavorGamma3Spin10TwoLoopCouplingsAndSelfDualD4
open Vibe.TernaryHypercube24CellIsotropyAndSpectrum

/-! ## Section 1: Dense `SO(3)`, `SO(4)`, `SO⁺(3, 1)` Subgroups & Ternary Weight-2 Root Unification -/

/-- **Headline Theorem 1 (Dense `SO(3)`, `SO(4)`, `SO⁺(3, 1)` & Ternary Weight-2 Root Unification):**
    Scope: Combines four geometric-algebraic pillars from `Work.DenseSO3SO4LorentzCartanAndTernaryRoots`
    with Vibe's ternary 4-cube shell and 24-cell isotropy theorems:
    1. Exact `Z-X-Z` Euler factorization of `SO(3, ℝ)` and full 3-factor topological density of the
       rational Hurwitz norm-5 subgroup `⟨hurwitzRz, hurwitzRx⟩ ⊂ SO(3, ℚ)`.
    2. Exact quaternion double cover `S³ × S³ ↠ SO(4, ℝ)` with `ℤ₂` kernel, `I-J-I` Euler
       factorization of `S³`, rationality of `{L_{q_i}, L_{q_j}, R_{q_i}, R_{q_j}} ⊂ SO(4, ℚ)`,
       and full 6-dimensional topological density of their 6-factor words in `SO(4, ℝ)`.
    3. Exact Cartan `K A K` decomposition of `SO⁺(3, 1)`, `ℤ`-linear independence of the
       `{3,4,3,4}` rapidity `η₁ = log(3 + 2√2)` and `ℤ[ζ₇₂]` rapidity `η₂ = log(2 + √3)`,
       general Kronecker 1D density, entry membership in `ℤ[√2, √3][1/5]`, and full 6D density
       of four fixed algebraic matrices in `SO⁺(3, 1)`.
    4. Exact weight-2 ternary root unification `A₃ ⊂ D₄ ⊂ D₅`, `A₃ ⊂ A₄ ⊂ D₅`, `D₄ ∩ A₄ = A₃`,
       `K₅` directed-edge bijection to `A₄`, 4-simplex exterior lattice `32 = 16_L + 16_R`, and
       `SO(10)`/`E₈` branching identities, paired alongside Vibe's `1 + 8 + 24 + 32 + 16 = 81`
       ternary 4-cube shell split and unique single-shell 4th-order `SO(4)` isotropy of `shell 2`.

    Does not prove: Dynamical Lorentz boost invariance of a lattice Hamiltonian or quantum cellular
    automaton, sixth-order `SO(4)` isotropy on `shell 2`, or dynamical selection of `Spin(10)` or
    `E₈` gauge interactions from root-lattice combinatorics. -/
theorem thm_dlam_dense_so3_so4_lorentz_and_ternary_roots :
    -- (1) Full `SO(3, ℝ)` Hurwitz density
    ((∀ R : Matrix.specialOrthogonalGroup (Fin 3) ℝ,
        ∃ φ θ ψ : ℝ, (R : Matrix (Fin 3) (Fin 3) ℝ) = rotZMat φ * rotXMat θ * rotZMat ψ) ∧
      (∀ φ ε : ℝ, 0 < ε → ∃ n : ℕ, ‖hurwitzRzMat ^ n - rotZMat φ‖ < ε) ∧
      (∀ θ ε : ℝ, 0 < ε → ∃ n : ℕ, ‖hurwitzRxMat ^ n - rotXMat θ‖ < ε) ∧
      (∀ (R : Matrix.specialOrthogonalGroup (Fin 3) ℝ) (ε : ℝ), 0 < ε →
        ∃ a b c : ℤ,
          let W : Matrix.specialOrthogonalGroup (Fin 3) ℝ :=
            hurwitzRz ^ a * hurwitzRx ^ b * hurwitzRz ^ c
          W ∈ Subgroup.closure
              ({hurwitzRz, hurwitzRx} : Set (Matrix.specialOrthogonalGroup (Fin 3) ℝ)) ∧
          (∃ Wq : Matrix.specialOrthogonalGroup (Fin 3) ℚ,
            (W : Matrix (Fin 3) (Fin 3) ℝ) = Wq.1.map ((↑) : ℚ → ℝ)) ∧
          ‖(W : Matrix (Fin 3) (Fin 3) ℝ) - (R : Matrix (Fin 3) (Fin 3) ℝ)‖ < ε ∧
          ∀ i j : Fin 3,
            |(W : Matrix (Fin 3) (Fin 3) ℝ) i j - (R : Matrix (Fin 3) (Fin 3) ℝ) i j| < ε)) ∧
    -- (2) Quaternion double cover `S³ × S³ ↠ SO(4, ℝ)` and 6D Hurwitz density
    ((∀ p q x : Quaternion ℝ, (quatToSO4 p q).mulVec (quatToVec x) = quatToVec (p * x * star q)) ∧
      (∀ p q : Quaternion ℝ, Quaternion.normSq p = 1 → Quaternion.normSq q = 1 →
        quatToSO4 p q ∈ Matrix.specialOrthogonalGroup (Fin 4) ℝ) ∧
      (∀ p₁ p₂ q₁ q₂ : Quaternion ℝ,
        quatToSO4 (p₁ * p₂) (q₁ * q₂) = quatToSO4 p₁ q₁ * quatToSO4 p₂ q₂) ∧
      (∀ p q : Quaternion ℝ, Quaternion.normSq p = 1 → Quaternion.normSq q = 1 →
        (quatToSO4 p q = 1 ↔ (p = 1 ∧ q = 1) ∨ (p = -1 ∧ q = -1))) ∧
      (∀ R : Matrix.specialOrthogonalGroup (Fin 4) ℝ,
        ∃ p q : Quaternion ℝ,
          Quaternion.normSq p = 1 ∧ Quaternion.normSq q = 1 ∧ quatToSO4 p q = R.1) ∧
      (∀ p : Quaternion ℝ, Quaternion.normSq p = 1 →
        ∃ α β γ : ℝ, p = quatExpI α * quatExpJ β * quatExpI γ) ∧
      ((∃ Q : Matrix.specialOrthogonalGroup (Fin 4) ℚ, hurwitzSO4Li.1 = Q.1.map ((↑) : ℚ → ℝ)) ∧
       (∃ Q : Matrix.specialOrthogonalGroup (Fin 4) ℚ, hurwitzSO4Lj.1 = Q.1.map ((↑) : ℚ → ℝ)) ∧
       (∃ Q : Matrix.specialOrthogonalGroup (Fin 4) ℚ, hurwitzSO4Ri.1 = Q.1.map ((↑) : ℚ → ℝ)) ∧
       (∃ Q : Matrix.specialOrthogonalGroup (Fin 4) ℚ, hurwitzSO4Rj.1 = Q.1.map ((↑) : ℚ → ℝ))) ∧
      (∀ (R : Matrix.specialOrthogonalGroup (Fin 4) ℝ) (ε : ℝ), 0 < ε →
        ∃ a₁ a₂ a₃ b₁ b₂ b₃ : ℤ,
          let W : Matrix.specialOrthogonalGroup (Fin 4) ℝ :=
            hurwitzSO4Li ^ a₁ * hurwitzSO4Lj ^ a₂ * hurwitzSO4Li ^ a₃ *
            hurwitzSO4Ri ^ b₁ * hurwitzSO4Rj ^ b₂ * hurwitzSO4Ri ^ b₃
          W ∈ Subgroup.closure
              ({hurwitzSO4Li, hurwitzSO4Lj, hurwitzSO4Ri, hurwitzSO4Rj} :
                Set (Matrix.specialOrthogonalGroup (Fin 4) ℝ)) ∧
          ‖W.1 - R.1‖ < ε ∧
          ∀ i j : Fin 4, |W.1 i j - R.1 i j| < ε)) ∧
    -- (3) Full 6-parameter `SO⁺(3, 1)` density from 4 fixed matrices over `ℤ[√2, √3][1/5]`
    ((∀ Λ : ProperOrthochronousLorentz31,
        ∃ (R₁ R₂ : Matrix.specialOrthogonalGroup (Fin 3) ℝ) (η : ℝ),
          Λ.val = embedSO3Mat R₁.1 * lorentzBoost31 η * embedSO3Mat R₂.1) ∧
      (Real.cosh eta3434 = 3 ∧ Real.sinh eta3434 = 2 * Real.sqrt 2) ∧
      (Real.cosh etaZ72 = 2 ∧ Real.sinh etaZ72 = Real.sqrt 3) ∧
      (∀ m n : ℤ, (m : ℝ) * eta3434 + (n : ℝ) * etaZ72 = 0 → m = 0 ∧ n = 0) ∧
      (∀ α β : ℝ, 0 < α → 0 < β →
        (∀ m n : ℤ, (m : ℝ) * α + (n : ℝ) * β = 0 → m = 0 ∧ n = 0) →
        ∀ x ε : ℝ, 0 < ε → ∃ m n : ℤ, |(m : ℝ) * α + (n : ℝ) * β - x| < ε) ∧
      (∀ g ∈ ({lorentzGenRz, lorentzGenRx, lorentzGenBoost3434, lorentzGenBoostZ72} :
          Set ProperOrthochronousLorentz31),
        ∀ i j : Fin 4, MemZSqrt2Sqrt3Div5 (g.val i j)) ∧
      (∀ (Λ : ProperOrthochronousLorentz31) (ε : ℝ), 0 < ε →
        ∃ a₁ b₁ c₁ m n a₂ b₂ c₂ : ℤ,
          let W : ProperOrthochronousLorentz31 :=
            lorentzGenRz ^ a₁ * lorentzGenRx ^ b₁ * lorentzGenRz ^ c₁ *
            lorentzGenBoost3434 ^ m * lorentzGenBoostZ72 ^ n *
            lorentzGenRz ^ a₂ * lorentzGenRx ^ b₂ * lorentzGenRz ^ c₂
          W ∈ Subgroup.closure
              ({lorentzGenRz, lorentzGenRx, lorentzGenBoost3434, lorentzGenBoostZ72} :
                Set ProperOrthochronousLorentz31) ∧
          (∀ i j : Fin 4, MemZSqrt2Sqrt3Div5 (W.val i j)) ∧
          ‖W.val - Λ.val‖ < ε ∧
          ∀ i j : Fin 4, |W.val i j - Λ.val i j| < ε)) ∧
    -- (4) Ternary weight-2 root unification `A₃ ⊂ D₄ ⊂ D₅`, `A₄`, `16_L + 16_R` & Vibe `shell 2`
    (((rootsA3.card = 12 ∧ rootsD4.card = 24 ∧ rootsA4.card = 20 ∧ rootsD5.card = 40) ∧
      ((∀ x ∈ rootsD4, ternaryNormSq 4 x = 2) ∧ (∀ x ∈ rootsD5, ternaryNormSq 5 x = 2)) ∧
      (Function.Injective zeroPad45 ∧
       rootsA3 ⊂ rootsD4 ∧
       rootsA3In5 ⊂ rootsD4In5 ∧
       rootsD4In5 ⊂ rootsD5 ∧
       rootsA3In5 ⊂ rootsA4 ∧
       rootsA4 ⊂ rootsD5 ∧
       rootsD4In5 ∩ rootsA4 = rootsA3In5) ∧
      (directedEdgesK5.image dirEdgeToA4 = rootsA4 ∧ directedEdgesK5.card = 20) ∧
      ((List.range 6).map (fun k => (exteriorGrade5 k).card) = [1, 5, 10, 10, 5, 1] ∧
       exteriorBasis5.card = 32 ∧
       exteriorEven5.card = 16 ∧
       exteriorOdd5.card = 16 ∧
       Disjoint exteriorEven5 exteriorOdd5 ∧
       exteriorEven5 ∪ exteriorOdd5 = exteriorBasis5) ∧
      (rootsD5.card + 5 = 45 ∧
       rootsD5.card + 5 =
         (rootsA4.card + 4) + (exteriorGrade5 2).card + (exteriorGrade5 3).card +
           (exteriorGrade5 0).card ∧
       2 * (rootsA4.card + 4) + 4 * ((exteriorGrade5 1).card * (exteriorGrade5 2).card) = 248 ∧
       (rootsD4.card + 4) + (rootsD4.card + 4) + 3 * (exteriorEven4.card * exteriorEven4.card) = 248)) ∧
     (Fintype.card Ternary4 = 81 ∧
      (shell 2).card = 24 ∧
      (shell 1 ∪ shell 2 ∪ shell 4).card = 48 ∧
      IsFourthOrderIsotropic (shell 2) ∧
      (∀ k : Fin 5, k.val ≠ 0 → (IsFourthOrderIsotropic (shell k.val) ↔ k.val = 2)))) := by
  have hS := thm_th24_ternary_4cube_shell_decomposition_and_f4_roots
  have hI := thm_th24_unique_single_shell_fourth_order_isotropy
  exact ⟨thm_hurwitz_s5_full_so3_euler_density,
    thm_hurwitz_quaternion_double_cover_so4_density,
    thm_finite_cyclotomic_matrices_dense_in_so31_lorentz,
    ⟨thm_ternary_weight2_root_unification_a3_d4_a4_d5_and_spin10_exterior,
     ⟨hS.1, hS.2.2.2.1, hS.2.2.2.2.2.2.2.2.2.2.2.2.2.1, hI.1, hI.2.2.2.2.2.2.2.2.2.2.2.2.1⟩⟩⟩

/-! ## Section 2: Adelic Cyclotomic Splitting, Hurwitz/Bruhat-Tits Orbits & `{3,4,3,4}` `ℚ_p` Rank -/

/-- **Headline Theorem 2 (Adelic Cyclotomic Splitting, Hurwitz/Bruhat-Tits Orbits & `{3,4,3,4}` Rank):**
    Scope: Combines all four arithmetic-geometric theorems of
    `Work.AdelicCyclotomicBruhatTitsAndCongruenceRank` with Vibe's cyclotomic-orthoplex invariants:
    1. Finite-étale splitting of `ℤ[ζ₉][1/6]`, `ℤ[ζ₇₂][1/6]`, and `ℤ[ζ₃₆₀][1/30]` modulo
       `19, 73, 1801` and universal separability of `Φ₇₂` (`p ∉ {2, 3}`) and `Φ₃₆₀` (`p ∉ {2, 3, 5}`).
    2. Exact `24`-unit Hurwitz `2T` orbit decomposition at primes `p ∈ {3, 5, 7}` (`4, 6, 8 = p + 1`
       disjoint orbits), universal odd-prime quaternion splitting `ℍ(𝔽ₚ) ≃ₐ M₂(𝔽ₚ)`, and the
       Kesten-McKay / LPS Ramanujan spectral bound `2√5 / 6 < 3/4` (`1 - 2√5 / 6 > 1/4`).
    3. Exact `{3,4,3,4}` Hasse-Witt `ℚ_p`-rank dichotomy: `ℚ₂`-Witt index `1` (anisotropic `⟨2,1,1⟩`,
       no totally isotropic 2-plane over `ℚ_[2]`) versus odd-`ℚ_p` Witt index `2` (explicit Hensel-lifted
       totally isotropic 2-plane over `ℚ_[p]` for every odd prime `p`), plus exact mod-`p` orthogonal
       action and braid orders `(3, 4, 3, 4)` of the five `{3,4,3,4}` Coxeter generators.
    4. Exact mod-73 periodic unitary shadow homomorphism and zero-loss transition-amplitude filter,
       paired alongside Vibe's three-orthoplex `27 = 3 + 24` decomposition and
       `φ(72) = 24, φ(360) = 96, 73` prime, `φ(360) - φ(72) + 1 = 73`.

    Does not prove: Global Chebotarev density of totally split primes, the Deligne / Eichler-Shimura
    Ramanujan-Petersson conjecture for general finite Cayley quotients, Strong Approximation onto
    `PGL₂(ℤ/qℤ)`, or lower bounds on the multiplicative shadow period `T` of specific automata. -/
theorem thm_dlam_adelic_cyclotomic_bruhat_tits_and_congruence_rank :
    -- (1) Finite-étale cyclotomic splitting mod `19, 73, 1801` & universal separability
    ((Nat.totient 9 = 6 ∧ Nat.totient 72 = 24 ∧ Nat.totient 360 = 96 ∧
      Nat.Prime 19 ∧ Nat.Prime 37 ∧ Nat.Prime 73 ∧ Nat.Prime 1801 ∧
      19 % 9 = 1 ∧ 37 % 36 = 1 ∧ 73 % 72 = 1 ∧ 1801 % 360 = 1) ∧
     (IsPrimitiveRoot (4 : ZMod 19) 9 ∧
      (4 : ZMod 19) ^ 9 = 1 ∧ (4 : ZMod 19) ^ 3 ≠ 1 ∧
      (Finset.univ.filter (fun x : ZMod 19 => x ^ 6 + x ^ 3 + 1 = 0)).card = 6 ∧
      (Polynomial.X ^ 6 + Polynomial.X ^ 3 + 1 : Polynomial (ZMod 19)) =
        ∏ r ∈ Finset.univ.filter (fun x : ZMod 19 => x ^ 6 + x ^ 3 + 1 = 0),
          (Polynomial.X - Polynomial.C r) ∧
      evalZ9Mod19 (Polynomial.cyclotomic 9 ℤ) = 0) ∧
     (IsPrimitiveRoot (5 : ZMod 73) 72 ∧
      (5 : ZMod 73) ^ 72 = 1 ∧ (5 : ZMod 73) ^ 36 = -1 ∧ (5 : ZMod 73) ^ 24 ≠ 1 ∧
      (Finset.univ.filter (fun x : ZMod 73 => x ^ 24 - x ^ 12 + 1 = 0)).card = 24 ∧
      (Polynomial.X ^ 24 - Polynomial.X ^ 12 + 1 : Polynomial (ZMod 73)) =
        ∏ r ∈ Finset.univ.filter (fun x : ZMod 73 => x ^ 24 - x ^ 12 + 1 = 0),
          (Polynomial.X - Polynomial.C r) ∧
      evalZ72Mod73 (Polynomial.cyclotomic 72 ℤ) = 0 ∧
      (IsUnit (6 : ZMod 73) ∧ (6 : ZMod 73) * 61 = 1) ∧
      (IsPrimitiveRoot ((5 : ZMod 73) ^ 8) 9 ∧
        ((5 : ZMod 73) ^ 18) ^ 2 = -1 ∧
        (5 : ZMod 73) ^ 9 * (5 : ZMod 73) ^ 63 = 1 ∧
        ((5 : ZMod 73) ^ 9 + (5 : ZMod 73) ^ 63) ^ 2 = 2)) ∧
     (IsPrimitiveRoot (762 : ZMod 1801) 360 ∧
      (762 : ZMod 1801) ^ 360 = 1 ∧ (762 : ZMod 1801) ^ 180 = -1 ∧
      (762 : ZMod 1801) ^ 120 ≠ 1 ∧ (762 : ZMod 1801) ^ 72 ≠ 1 ∧
      (Finset.univ.filter
        (fun x : ZMod 1801 => x ^ 360 = 1 ∧ x ^ 180 ≠ 1 ∧ x ^ 120 ≠ 1 ∧ x ^ 72 ≠ 1)).card = 96 ∧
      Polynomial.cyclotomic 360 (ZMod 1801) =
        ∏ r ∈ Finset.univ.filter
            (fun x : ZMod 1801 => x ^ 360 = 1 ∧ x ^ 180 ≠ 1 ∧ x ^ 120 ≠ 1 ∧ x ^ 72 ≠ 1),
          (Polynomial.X - Polynomial.C r) ∧
      evalZ360Mod1801 (Polynomial.cyclotomic 360 ℤ) = 0 ∧
      (IsUnit (30 : ZMod 1801) ∧ (30 : ZMod 1801) * 1741 = 1) ∧
      (((762 : ZMod 1801) ^ 90) ^ 2 = -1 ∧
        ((762 : ZMod 1801) ^ 45 + (762 : ZMod 1801) ^ 315) ^ 2 = 2 ∧
        ((762 : ZMod 1801) ^ 30 + (762 : ZMod 1801) ^ 330) ^ 2 = 3 ∧
        (1 + 2 * ((762 : ZMod 1801) ^ 72 + (762 : ZMod 1801) ^ 288)) ^ 2 = 5)) ∧
     ((∀ p : ℕ, p.Prime → p ∣ 72 → p = 2 ∨ p = 3) ∧
      (∀ p : ℕ, p.Prime → p ∣ 360 → p = 2 ∨ p = 3 ∨ p = 5) ∧
      (∀ (p n : ℕ) [Fact p.Prime], ¬ p ∣ n →
        Polynomial.Separable (Polynomial.X ^ n - 1 : Polynomial (ZMod p)) ∧
        Polynomial.Separable (Polynomial.cyclotomic n (ZMod p))) ∧
      (∀ (p : ℕ) [Fact p.Prime], p ≠ 2 → p ≠ 3 →
        Polynomial.Separable (Polynomial.X ^ 72 - 1 : Polynomial (ZMod p)) ∧
        Polynomial.Separable (Polynomial.cyclotomic 72 (ZMod p))) ∧
      (∀ (p : ℕ) [Fact p.Prime], p ≠ 2 → p ≠ 3 → p ≠ 5 →
        Polynomial.Separable (Polynomial.X ^ 360 - 1 : Polynomial (ZMod p)) ∧
        Polynomial.Separable (Polynomial.cyclotomic 360 (ZMod p))))) ∧
    -- (2) Hurwitz `2T` prime orbits, `ℍ(𝔽ₚ) ≃ₐ M₂(𝔽ₚ)` & Kesten-McKay Ramanujan gap
    (((∀ a b c d : ℤ, hNorm (mkEven a b c d) = lipNorm (a, b, c, d)) ∧
      (∀ x y : Hurwitz2, hNorm (hMul x y) = hNorm x * hNorm y) ∧
      units2T.card = 24 ∧
      (∀ u : Hurwitz2, u ∈ units2T ↔ hNorm u = 1) ∧
      (∀ u ∈ units2T, ∀ v ∈ units2T, hMul u v ∈ units2T) ∧
      (∀ u ∈ units2T, hConj u ∈ units2T) ∧
      (∀ u₁ ∈ units2T, ∀ u₂ ∈ units2T, ∀ x : Hurwitz2, x ≠ hZero →
        hMul u₁ x = hMul u₂ x → u₁ = u₂)) ∧
     (((∀ x : Hurwitz2, x ∈ hurwitzOrbits reps3 ↔ hNorm x = 3) ∧
        (hurwitzOrbits reps3).card = 96 ∧ reps3.card = 4 ∧
        (reps3 : Set Hurwitz2).PairwiseDisjoint (fun r => units2T.image (fun u => hMul u r))) ∧
      ((∀ x : Hurwitz2, x ∈ hurwitzOrbits reps5 ↔ hNorm x = 5) ∧
        (hurwitzOrbits reps5).card = 144 ∧ reps5.card = 6 ∧
        (reps5 : Set Hurwitz2).PairwiseDisjoint (fun r => units2T.image (fun u => hMul u r))) ∧
      ((∀ x : Hurwitz2, x ∈ hurwitzOrbits reps7 ↔ hNorm x = 7) ∧
        (hurwitzOrbits reps7).card = 192 ∧ reps7.card = 8 ∧
        (reps7 : Set Hurwitz2).PairwiseDisjoint (fun r => units2T.image (fun u => hMul u r)))) ∧
     ((∀ (p : ℕ) [Fact p.Prime], p ≠ 2 →
        (∃ a b : ZMod p, a ^ 2 + b ^ 2 + 1 = 0) ∧
        Nonempty (Quaternion (ZMod p) ≃ₐ[ZMod p] Matrix (Fin 2) (Fin 2) (ZMod p))) ∧
      ((1 : ZMod 3) ^ 2 + 1 ^ 2 + 1 = 0 ∧
        (2 : ZMod 5) ^ 2 + 0 ^ 2 + 1 = 0 ∧
        (2 : ZMod 7) ^ 2 + 3 ^ 2 + 1 = 0 ∧
        (3 : ZMod 19) ^ 2 + 3 ^ 2 + 1 = 0 ∧
        (27 : ZMod 73) ^ 2 + 0 ^ 2 + 1 = 0)) ∧
     ((∀ p : ℝ, 0 < p →
        1 - (2 * Real.sqrt p / (p + 1)) ^ 2 = ((p - 1) / (p + 1)) ^ 2 ∧
        (p ≠ 1 → 2 * Real.sqrt p / (p + 1) < 1)) ∧
      ((2 * Real.sqrt 5 / (5 + 1)) ^ 2 = 5 / 9 ∧
        2 * Real.sqrt 5 / (5 + 1) < 3 / 4 ∧
        (1 : ℝ) / 4 < 1 - 2 * Real.sqrt 5 / (5 + 1)))) ∧
    -- (3) `{3,4,3,4}` Hasse-Witt `ℚ₂` rank-1 vs odd-`ℚₚ` rank-2 dichotomy & mod-`p` Coxeter action
    ((∀ (K : Type*) [Field K], (2 : K) ≠ 0 → ∀ y : Fin 5 → K,
        Q3434 (ePlus : Fin 5 → K) = 0 ∧
        Q3434 (eMinus : Fin 5 → K) = 0 ∧
        B3434 (ePlus : Fin 5 → K) eMinus = -4 ∧
        (∀ c d e : K, Q3434 (perpEmbed c d e) = 2 * c ^ 2 + d ^ 2 + e ^ 2) ∧
        Q3434 y = -8 * ((2 * y 0 + y 1 + y 2) / 4) * ((2 * y 0 - y 1 - y 2) / 4) +
          (2 * ((y 1 - y 2) / 2) ^ 2 + y 3 ^ 2 + y 4 ^ 2)) ∧
     ((∀ c d e : ℤ, (2 * c ^ 2 + d ^ 2 + e ^ 2) % 8 = 0 → 2 ∣ c ∧ 2 ∣ d ∧ 2 ∣ e) ∧
      (∀ c d e : ℤ, 2 * c ^ 2 + d ^ 2 + e ^ 2 = 0 → c = 0 ∧ d = 0 ∧ e = 0) ∧
      (∀ c d e : ℚ_[2], 2 * c ^ 2 + d ^ 2 + e ^ 2 = 0 → c = 0 ∧ d = 0 ∧ e = 0) ∧
      (Q3434 (ePlus : Fin 5 → ℚ_[2]) = 0 ∧ (ePlus : Fin 5 → ℚ_[2]) ≠ 0) ∧
      ¬ ∃ u v : Fin 5 → ℚ_[2], IsTotallyIsotropic2Plane u v) ∧
     (∀ (p : ℕ) [Fact p.Prime], p ≠ 2 →
      (∃ d e : ZMod p, 2 + d ^ 2 + e ^ 2 = 0 ∧ (4 : ZMod p) ≠ 0 ∧
        IsTotallyIsotropic2Plane (ePlus : Fin 5 → ZMod p) (perpEmbed 1 d e)) ∧
      (∃ u v : Fin 5 → ℚ_[p], IsTotallyIsotropic2Plane u v)) ∧
     (∀ (p : ℕ) [Fact p.Prime], p ≠ 2 →
      let half : ZMod p := (2 : ZMod p)⁻¹
      let g0 := coxGen0 (ZMod p)
      let g1 := coxGen1 (ZMod p)
      let g2 := coxGen2 (ZMod p)
      let g3 := coxGen3 half
      let g4 := coxGen4 (ZMod p)
      (PreservesQ3434 g0 ∧ PreservesQ3434 g1 ∧ PreservesQ3434 g2 ∧
        PreservesQ3434 g3 ∧ PreservesQ3434 g4) ∧
      (∀ y : Fin 5 → ZMod p,
        Q3434 (g0.mulVec y) = Q3434 y ∧ Q3434 (g1.mulVec y) = Q3434 y ∧
        Q3434 (g2.mulVec y) = Q3434 y ∧ Q3434 (g3.mulVec y) = Q3434 y ∧
        Q3434 (g4.mulVec y) = Q3434 y) ∧
      (g0 * g0 = 1 ∧ g1 * g1 = 1 ∧ g2 * g2 = 1 ∧ g3 * g3 = 1 ∧ g4 * g4 = 1) ∧
      ((g0 * g1) ^ 3 = 1 ∧ (g1 * g2) ^ 4 = 1 ∧ (g2 * g3) ^ 3 = 1 ∧ (g3 * g4) ^ 4 = 1 ∧
        (g0 * g2) ^ 2 = 1 ∧ (g0 * g3) ^ 2 = 1 ∧ (g0 * g4) ^ 2 = 1 ∧
        (g1 * g3) ^ 2 = 1 ∧ (g1 * g4) ^ 2 = 1 ∧ (g2 * g4) ^ 2 = 1) ∧
      (g0 * g1 ≠ g1 * g0 ∧ g1 * g2 ≠ g2 * g1 ∧ g2 * g3 ≠ g3 * g2 ∧ g3 * g4 ≠ g4 * g3 ∧
        orderOf (g0 * g1) = 3 ∧ orderOf (g1 * g2) = 4 ∧
        orderOf (g2 * g3) = 3 ∧ orderOf (g3 * g4) = 4))) ∧
    -- (4) Mod-73 periodic unitary shadow filter & Vibe orthoplex/cyclotomic invariants
    (((evalZ72Mod73 (Polynomial.cyclotomic 72 ℤ) = 0 ∧
       evalZ72Mod73 (Polynomial.C 6) = (6 : ZMod 73) ∧
       IsUnit (6 : ZMod 73) ∧ (6 : ZMod 73) * 61 = 1 ∧
       (5 : ZMod 73) * 44 = 1 ∧
       (∀ P : Polynomial ℤ, evalZ72Mod73 (conjPoly72 P) = evalZ72ConjMod73 P)) ∧
      (∀ (N : ℕ) (U V : Matrix (Fin N) (Fin N) (Polynomial ℤ)) (t : ℕ),
        mapMatrixZ72Mod73 (U * V) = mapMatrixZ72Mod73 U * mapMatrixZ72Mod73 V ∧
        mapMatrixZ72Mod73 (U ^ t) = (mapMatrixZ72Mod73 U) ^ t ∧
        mapMatrixZ72Mod73 (conjTranspose72 U) = (mapMatrixZ72ConjMod73 U)ᵀ) ∧
      (∀ (N : ℕ) (M : Matrix (Fin N) (Fin N) (Polynomial ℤ)) (k : ℕ),
        (∀ i j : Fin N, Polynomial.cyclotomic 72 ℤ ∣
          (conjTranspose72 M * M -
            Polynomial.C ((6 : ℤ) ^ (2 * k)) • (1 : Matrix (Fin N) (Fin N) (Polynomial ℤ))) i j) →
        IsUnit (shadowMat73 M k)) ∧
      (∀ (N : ℕ) (R : Type*) [CommRing R] [Fintype R] (U : Matrix (Fin N) (Fin N) R),
        (∃ t₀ T : ℕ, 0 < T ∧ ∀ t : ℕ, t₀ ≤ t → U ^ (t + T) = U ^ t) ∧
        (IsUnit U → ∃ T : ℕ, 0 < T ∧ U ^ T = 1 ∧
          (∀ t : ℕ, U ^ (t + T) = U ^ t) ∧
          (∀ (ψf ψi : Fin N → R) (t : ℕ),
            transitionAmp U ψf ψi (t + T) = transitionAmp U ψf ψi t ∧
            (transitionAmp U ψf ψi t = 0 ↔ transitionAmp U ψf ψi (t % T) = 0)))) ∧
      (∀ (N : ℕ) (M : Matrix (Fin N) (Fin N) (Polynomial ℤ)) (k : ℕ)
          (ψf ψi : Fin N → Polynomial ℤ),
        (∀ t : ℕ,
          transitionAmp
            (RingHom.mapMatrix
              (Polynomial.aeval Work.AdelicCyclotomicBruhatTitsAndCongruenceRank.zeta72).toRingHom M)
            (fun i =>
              Polynomial.aeval Work.AdelicCyclotomicBruhatTitsAndCongruenceRank.zeta72 (ψf i))
            (fun j =>
              Polynomial.aeval Work.AdelicCyclotomicBruhatTitsAndCongruenceRank.zeta72 (ψi j)) t = 0 →
          transitionAmp (shadowMat73 M k)
            (fun i => evalZ72Mod73 (ψf i))
            (fun j => evalZ72Mod73 (ψi j)) t = 0) ∧
        (IsUnit (shadowMat73 M k) →
          ∃ T : ℕ, 0 < T ∧
            ∀ t : ℕ,
              transitionAmp
                (RingHom.mapMatrix
                  (Polynomial.aeval Work.AdelicCyclotomicBruhatTitsAndCongruenceRank.zeta72).toRingHom M)
                (fun i =>
                  Polynomial.aeval Work.AdelicCyclotomicBruhatTitsAndCongruenceRank.zeta72 (ψf i))
                (fun j =>
                  Polynomial.aeval Work.AdelicCyclotomicBruhatTitsAndCongruenceRank.zeta72 (ψi j)) t = 0 →
              transitionAmp (shadowMat73 M k)
                (fun i => evalZ72Mod73 (ψf i))
                (fun j => evalZ72Mod73 (ψi j)) (t % T) = 0))) ∧
     ((∀ b : Fin 3, (Finset.univ.filter (fun v : Fin 24 => orthoplexBank v = b)).card = 8) ∧
      Fintype.card Ternary27 = 3 ^ 27 ∧
      Nat.totient 360 - Nat.totient 72 + 1 = 73)) := by
  have hO := thm_th24_three_orthoplex_banks_and_ternary_27_decomposition
  exact ⟨thm_cyclotomic_72_360_finite_etale_splitting_and_mod_p_embeddings,
    thm_hurwitz_2t_prime_blocking_classes_and_lps_ramanujan_gap,
    thm_coxeter3434_hasse_witt_qp_rank_dichotomy_and_mod_p_orthogonal_action,
    ⟨thm_cyclotomic_mod_p_shadow_homomorphism_and_matrix_recurrence_periodicity,
     ⟨hO.1, hO.2.2.2.1, hO.2.2.2.2.2.2.2.2.2.2.2⟩⟩⟩

/-! ## Section 3: Two-Loop `Spin(10)` RGE, 4D Villain Self-Duality & `M₉₆` Connes Order-One -/

/-- **Headline Theorem 3 (Two-Loop `Spin(10)` RGE, 4D Villain Self-Duality & `M₉₆` Order-One):**
    Scope: Unifies three gauge-unification and noncommutative-geometry results with Vibe's
    anti-numerology running-coupling boundary:
    1. 1-loop minimal `SU(5)` non-unification (`115/218 < 7/10`), 2-loop Machacek-Vaughn Casimir
       symmetry and asymptotic-freedom signs, exact two-scale `G_321 → G_422 → Spin(10)` Pati-Salam
       unification closed forms and iff positivity cone `(115/218, 35/16)`, and Connes-Chamseddine
       spectral-action `a₄` running (`sin² θ_W(M_GUT) = 3/8`).
    2. 4D Villain self-duality exact involution (`α_sd⁻¹ = 2`, `D₄` rescaled `24 < 35`, strictly
       separated from the GUT band), uniform PDG-box `Spin(10)` Pati-Salam RGE window
       (`32 < t_GUT < 38`, `e^{t_GUT} > 7 × 10¹³`, `40 < α_GUT⁻¹ < 46`), 2-loop rate bound
       `|δ_2loop(i)| < 1/20`, and 1-loop QED running negative control (`α_em⁻¹(0) - α_em⁻¹(M_Z) > 9`).
    3. 96-dimensional non-replicated `M₉₆` Connes order-one classification with non-commuting CKM
       and PMNS mixing: automatic locking of `a.m4` to `I₃ ⊗ (ℂ ⊕ M₃(ℂ))`, sharp left-handed weak
       decoupling obstruction, and exact CKM flavor-commutant closure to `I₃ ⊗ (ℂ ⊕ ℍ_L ⊕ M₃(ℂ))`.
    4. Vibe's anti-numerology running-coupling scope boundary (`137 * 73 = 10001 ≠ 11111`,
       strict logarithmic running non-constancy, and `TierCAntiNumerologyBoundary`).

    Does not prove: A zero-free-parameter derivation of `α_GUT⁻¹` or the PDG electroweak inputs from
    a microscopic lattice action, numerical integration of coupled nonlinear 2-loop RGE ODEs, or
    infrared QED threshold freezing below `m_e`. -/
theorem thm_dlam_two_loop_spin10_rge_villain_self_dual_and_m96_order_one :
    -- (1) 1-loop/2-loop `G_321 → G_422 → Spin(10)` Machacek-Vaughn RGE & spectral-action `a₄`
    (((smBeta1 1 - smBeta1 2) / (smBeta1 0 - smBeta1 1) = (115 : ℚ) / 218 ∧
      (115 : ℚ) / 218 < 7 / 10) ∧
     (∀ α₁ α₂ α₃ : ℝ, α₁ ≠ α₂ →
      ((∃ t : ℝ,
        α₁ - (smBeta1 0 : ℝ) / (2 * Real.pi) * t = α₂ - (smBeta1 1 : ℝ) / (2 * Real.pi) * t ∧
        α₂ - (smBeta1 1 : ℝ) / (2 * Real.pi) * t = α₃ - (smBeta1 2 : ℝ) / (2 * Real.pi) * t) ↔
        (α₂ - α₃) / (α₁ - α₂) = 115 / 218) ∧
      (7 / 10 < (α₂ - α₃) / (α₁ - α₂) →
        ¬ ∃ t : ℝ,
          α₁ - (smBeta1 0 : ℝ) / (2 * Real.pi) * t = α₂ - (smBeta1 1 : ℝ) / (2 * Real.pi) * t ∧
          α₂ - (smBeta1 1 : ℝ) / (2 * Real.pi) * t = α₃ - (smBeta1 2 : ℝ) / (2 * Real.pi) * t)) ∧
     ((∀ i j : Fin 3, smGaugeDim i * smBeta2 i j = smGaugeDim j * smBeta2 j i) ∧
      smBeta2 2 2 < 0 ∧ 0 < smBeta2 0 0 ∧ 0 < smBeta2 1 1) ∧
     (∀ α₁ α₂ α₃ : ℝ,
      SatisfiesPatiSalamUnification α₁ α₂ α₃ (psScaleLog α₁ α₂ α₃) (psUpperLog α₁ α₂ α₃)
        (psUnifiedInvCoupling α₁ α₂ α₃) ∧
      (∀ tPS tGUT αGUT : ℝ, SatisfiesPatiSalamUnification α₁ α₂ α₃ tPS tGUT αGUT →
        tPS = psScaleLog α₁ α₂ α₃ ∧ tGUT = psUpperLog α₁ α₂ α₃ ∧
          αGUT = psUnifiedInvCoupling α₁ α₂ α₃) ∧
      (α₂ < α₁ →
        ((0 < psScaleLog α₁ α₂ α₃ ∧ 0 < psUpperLog α₁ α₂ α₃) ↔
          (115 / 218 < (α₂ - α₃) / (α₁ - α₂) ∧ (α₂ - α₃) / (α₁ - α₂) < 35 / 16)))) ∧
     (0 < psScaleLog (5901 / 100) (2957 / 100) (848 / 100) ∧
      0 < psUpperLog (5901 / 100) (2957 / 100) (848 / 100) ∧
      45 < psUnifiedInvCoupling (5901 / 100) (2957 / 100) (848 / 100) ∧
      psUnifiedInvCoupling (5901 / 100) (2957 / 100) (848 / 100) < 46) ∧
     ((∀ αGUT : ℝ, 0 < αGUT → sinSqWeinberg αGUT αGUT = 3 / 8) ∧
      (∀ αGUT t : ℝ,
        emInvCoupling (αGUT + (smBeta1 0 : ℝ) / (2 * Real.pi) * t)
          (αGUT + (smBeta1 1 : ℝ) / (2 * Real.pi) * t) =
          (8 / 3 : ℝ) * αGUT + (11 / 3 : ℝ) / (2 * Real.pi) * t) ∧
      (∀ α₁ α₂ α₃ : ℝ,
        emInvCoupling α₁ α₂ =
          (8 / 3 : ℝ) * psUnifiedInvCoupling α₁ α₂ α₃ +
            (11 / 3 : ℝ) / (2 * Real.pi) * psScaleLog α₁ α₂ α₃ -
            (40 / 9 : ℝ) / (2 * Real.pi) * psUpperLog α₁ α₂ α₃) ∧
      (∀ (a₁ a₂ : ℝ → ℝ) (α₁ α₂ α₃ t₀ : ℝ),
        HasDerivAt a₁ (-(smBeta1 0 : ℝ) / (2 * Real.pi) -
          ((smBeta2 0 0 : ℝ) * α₁ + (smBeta2 0 1 : ℝ) * α₂ + (smBeta2 0 2 : ℝ) * α₃) /
            (8 * Real.pi ^ 2)) t₀ →
        HasDerivAt a₂ (-(smBeta1 1 : ℝ) / (2 * Real.pi) -
          ((smBeta2 1 0 : ℝ) * α₁ + (smBeta2 1 1 : ℝ) * α₂ + (smBeta2 1 2 : ℝ) * α₃) /
            (8 * Real.pi ^ 2)) t₀ →
        HasDerivAt (fun t => emInvCoupling (a₁ t) (a₂ t))
          (-(11 / 3 : ℝ) / (2 * Real.pi) -
            ((113 / 15 : ℝ) * α₁ + (31 / 3 : ℝ) * α₂ + (80 / 3 : ℝ) * α₃) /
              (8 * Real.pi ^ 2)) t₀))) ∧
    -- (2) 4D Villain self-duality separation, PDG-box `Spin(10)` window & QED running control
    (((∀ β : ℝ, β ≠ 0 → villainDual (villainDual β) = β) ∧
      (∀ c β : ℝ, c ≠ 0 → β ≠ 0 → villainDualRescaled c (villainDualRescaled c β) = β) ∧
      (∀ β : ℝ, 0 < β → (villainDual β = β ↔ β = betaSelfDual)) ∧
      (∀ c β : ℝ, 0 < c → 0 < β → (villainDualRescaled c β = β ↔ β = c * betaSelfDual)) ∧
      (∀ α : ℝ, α ≠ 0 → emCouplingDual (emCouplingDual α) = α) ∧
      (∀ α : ℝ, 0 < α → (emCouplingDual α = α ↔ α = 1 / 2)) ∧
      (∀ β : ℝ, β ≠ 0 → invCouplingOfBeta (villainDual β) = 4 / invCouplingOfBeta β) ∧
      invCouplingOfBeta betaSelfDual = 2 ∧
      invCouplingOfBeta ((24 / 2 : ℝ) * betaSelfDual) = 24 ∧
      invCouplingOfBeta betaSelfDual < 35 ∧
      invCouplingOfBeta ((24 / 2 : ℝ) * betaSelfDual) < 35) ∧
     (∀ aEmInv sinSqW alphaS : ℝ,
      (1279 : ℝ) / 10 ≤ aEmInv → aEmInv ≤ 128 →
      (2310 : ℝ) / 10000 ≤ sinSqW → sinSqW ≤ (2315 : ℝ) / 10000 →
      (117 : ℝ) / 1000 ≤ alphaS → alphaS ≤ (119 : ℝ) / 1000 →
      let α₁ := smAlpha1Inv aEmInv sinSqW
      let α₂ := smAlpha2Inv aEmInv sinSqW
      let α₃ := smAlpha3Inv alphaS
      emInvCoupling α₁ α₂ = aEmInv ∧
      sinSqWeinberg α₁ α₂ = sinSqW ∧
      SatisfiesPatiSalamUnification α₁ α₂ α₃
        (psScaleLog α₁ α₂ α₃) (psUpperLog α₁ α₂ α₃) (psUnifiedInvCoupling α₁ α₂ α₃) ∧
      0 < psScaleLog α₁ α₂ α₃ ∧
      psScaleLog α₁ α₂ α₃ < psTotalGutLog α₁ α₂ α₃ ∧
      32 < psTotalGutLog α₁ α₂ α₃ ∧
      psTotalGutLog α₁ α₂ α₃ < 38 ∧
      (7 : ℝ) * 10 ^ 13 < Real.exp (psTotalGutLog α₁ α₂ α₃) ∧
      40 < psUnifiedInvCoupling α₁ α₂ α₃ ∧
      psUnifiedInvCoupling α₁ α₂ α₃ < 46) ∧
     (∀ a1 a2 a3 : ℝ,
      0 ≤ a1 → a1 ≤ 1 / 40 →
      0 ≤ a2 → a2 ≤ 1 / 25 →
      0 ≤ a3 → a3 ≤ 1 / 8 →
      ∀ i : Fin 3, |smTwoLoopRate i a1 a2 a3| < 1 / 20) ∧
     (qedFiveFlavorChargeSqSum = 20 / 3 ∧
      (∀ rE rMu rTau : ℝ,
        Real.exp 12 ≤ rE → Real.exp (67 / 10) ≤ rMu → Real.exp (39 / 10) ≤ rTau →
        (42 : ℝ) / 10 <
          qedOneLoopShift (Real.log rE + Real.log rMu + Real.log rTau - 5 / 2)) ∧
      (∀ logSum : ℝ, (43 : ℝ) ≤ logSum → 9 < qedOneLoopShift logSum) ∧
      (∀ aEmMZ aEm0 : ℝ,
        (1279 : ℝ) / 10 ≤ aEmMZ → aEmMZ ≤ 128 →
        (13703 : ℝ) / 100 ≤ aEm0 → aEm0 ≤ (13704 : ℝ) / 100 →
        9 < aEm0 - aEmMZ ∧ (3 : ℝ) / 100 ≤ aEm0 - 137))) ∧
    -- (3) 96D non-replicated `M₉₆` Connes order-one classification & CKM closure
    ((Fintype.card (HFIdx 3) = 96 ∧
      diracWitness96ᴴ = diracWitness96 ∧
      oppAction diracWitness96 = diracWitness96 ∧
      IsStandardModelElem leftProjElem ∧
      majMatᵀ = majMat ∧ majMat.det ≠ 0 ∧ HasConnectedSupport majMat ∧
      HasConnectedSupport ydMat ∧ HasConnectedSupport yνMat ∧
      HasConnectedSupport (ydMatᴴ * ydMat) ∧
      (yuMatᴴ * yuMat) * (ydMatᴴ * ydMat) ≠ (ydMatᴴ * ydMat) * (yuMatᴴ * yuMat)) ∧
     (∀ a : UnrestrictedPS3,
      matComm (matComm diracWitness96 (piPSGen (fun _ => leftProjElem)))
        (oppAction (piPSUnrest3 a)) = 0 →
      ∃ (lam : ℂ) (m3 : Matrix (Fin 3) (Fin 3) ℂ),
        ∀ g₁ g₂ : Fin 3, a.m4 g₁ g₂ = if g₁ = g₂ then smColorBlock lam m3 else 0) ∧
     (∀ a : Fin 3 → PatiSalamElem,
      matComm (matComm diracWitness96 (piPSGen a)) (oppAction (piPSGen a)) = 0 →
      matComm (matComm diracWitness96 (piPSGen (fun _ => leftProjElem)))
        (oppAction (piPSGen a)) = 0 →
      (∀ g : Fin 3, IsStandardModelElem (a g)) ∧
      ((a 0).qR = (a 1).qR ∧ (a 1).qR = (a 2).qR) ∧
      ((a 0).m4 = (a 1).m4 ∧ (a 1).m4 = (a 2).m4)) ∧
     ((∀ (lam₁ lam₂ : ℂ) (m3₁ m3₂ : Matrix (Fin 3) (Fin 3) ℂ)
        (qL₁ qL₂ : Fin 3 → Fin 3 → QuatElem),
      matComm (piPSUnrest3 (weakSectorUnrest lam₁ m3₁ qL₁))
        (oppAction (piPSUnrest3 (weakSectorUnrest lam₂ m3₂ qL₂))) = 0 ∧
      matComm (matComm diracWitness96 (piPSUnrest3 (weakSectorUnrest lam₁ m3₁ qL₁)))
        (oppAction (piPSUnrest3 (weakSectorUnrest lam₂ m3₂ qL₂))) = 0) ∧
      offDiagWeakMix 0 1 ≠ ⟨0, 0⟩) ∧
     ((∀ Q : Fin 3 → Fin 3 → QuatElem,
      CommutesWithCKM Q ↔
        ∃ q : QuatElem, ∀ g₁ g₂ : Fin 3, Q g₁ g₂ = if g₁ = g₂ then q else ⟨0, 0⟩) ∧
      (∀ a : UnrestrictedPS3,
        matComm (matComm diracWitness96 (piPSUnrest3 a)) (oppAction (piPSUnrest3 a)) = 0 →
        matComm (matComm diracWitness96 (piPSGen (fun _ => leftProjElem)))
          (oppAction (piPSUnrest3 a)) = 0 →
        CommutesWithCKM a.qR → CommutesWithCKM a.qL →
        ∃ s : PatiSalamElem, IsStandardModelElem s ∧ piPSUnrest3 a = piPSGen (fun _ => s)) ∧
      (∀ a : Fin 3 → PatiSalamElem,
        matComm (matComm diracWitness96 (piPSGen a)) (oppAction (piPSGen a)) = 0 →
        matComm (matComm diracWitness96 (piPSGen (fun _ => leftProjElem)))
          (oppAction (piPSGen a)) = 0 →
        CommutesWithCKM (diagPS3 a).qL →
        (∀ g : Fin 3, IsStandardModelElem (a g)) ∧ a 0 = a 1 ∧ a 1 = a 2))) ∧
    -- (4) Vibe anti-numerology running-coupling scope boundary
    (137 * 73 = 10001 ∧
      137 * 73 ≠ 11111 ∧
      TierCAntiNumerologyBoundary) := by
  have hAN := thm_th24_anti_numerology_scope_and_running_alpha_boundary
  exact ⟨thm_two_loop_sm_pati_salam_rge_unification_and_spectral_action_a4,
    thm_d4_self_dual_villain_coupling_and_spin10_pati_salam_rge_window,
    thm_non_replicated_m96_connes_order_one_and_generation_mixing,
    ⟨hAN.1, hAN.2.1, hAN.2.2.2.2.2⟩⟩

/-! ## Section 4: `Γ₃ ≅ A₄` Modular Flavor, `ℤ[ζ₇₂][1/6]` Plaquette Gap, Horizon Lock & Valence -/

/-- **Headline Theorem 4 (`Γ₃ ≅ A₄` Modular Flavor, `ℤ[ζ₇₂][1/6]` Plaquette Gap, Horizon Lock & Valence):**
    Scope: Combines the remaining three theorems of
    `Work.ModularFlavorGamma3Spin10TwoLoopCouplingsAndSelfDualD4` with Vibe's unconditional
    `{3,4,3,4}` cusp-shell growth:
    1. `Γ₃ ≅ A₄` unitary triplet representation `(ρ_3(S), ρ_3(T))`, embedding of the elliptic fixed
       points `i, ω ∈ ℤ[ζ₇₂][1/6]`, Feruglio fixed-point eigenvectors, `A₄`-covariant Yukawa
       determinant and cusp splitting, and exact two-sided `1 : ε : ε²` eigenvalue hierarchy for
       `ε ∈ (0, 1/10]`.
    2. Countable `sde_6`-filtration and trace-real-part closure of `ℤ[ζ₇₂][1/6]`, discrete Wilson
       plaquette action gap `1/300 < 1 - cos(π/36) < 1/250`, and exact `{3,4,3,4}` horizon lock
       `10^121 < 18^97 < 10^122 < 18^98 < 10^124` (`D ∈ {97, 98}` unique inside `(10^121, 10^124)`),
       paired directly with `Vibe.CuspGrowth`'s unconditional `cuspShell 0 = 1`,
       `cuspShell (D + 1) ≥ 18 * cuspShell D`, and `cuspShell D ≥ 18 ^ D`.
    3. Universal commutative-monoid anagram equivalence (`∀ w : α → M, sum = sum ↔ u.Perm v`) and
       reversible `C`-equivariant `vedanā`/`tṛṣṇā` valence decoupling on `Fin 3 × ZMod n` (`n ≥ 2`).

    Does not prove: Analytic construction of Dedekind eta / Eisenstein weight-2 modular forms or
    numerical PDG flavor fits, a dynamical cosmological mechanism selecting bulk depth `D_* ∈ {97, 98}`,
    or biological/neuroscientific models of craving beyond finite-state reversible kinematics. -/
theorem thm_dlam_modular_flavor_z72_plaquette_horizon_and_valence_decoupling :
    -- (1) `Γ₃ ≅ A₄` modular flavor elliptic fixed points & `1 : ε : ε²` hierarchy scaling
    ((rho3Sᴴ * rho3S = 1 ∧ rho3Tᴴ * rho3T = 1 ∧
      rho3S ^ 2 = 1 ∧ rho3T ^ 3 = 1 ∧ (rho3S * rho3T) ^ 3 = 1 ∧
      rho3S * rho3T ≠ rho3T * rho3S) ∧
     (Complex.I ∈ ringZ72Inv6 ∧ omega3 ∈ ringZ72Inv6 ∧ zeta72 ^ 24 = omega3) ∧
     ((rho3S * rho3T) *ᵥ fixedVecOmegaOne = fixedVecOmegaOne ∧
      (rho3S * rho3T) *ᵥ fixedVecOmegaTwo = omega3 • fixedVecOmegaTwo ∧
      (rho3S * rho3T) *ᵥ feruglioTripletOmega = (omega3 ^ 2) • feruglioTripletOmega ∧
      rho3S *ᵥ fixedVecSPlus = fixedVecSPlus ∧
      (∀ v : Fin 3 → ℂ, rho3S *ᵥ v = -v ↔ v 0 + v 1 + v 2 = 0) ∧
      (feruglioTripletI 0 + feruglioTripletI 1 + feruglioTripletI 2 = 0 ∧
        rho3S *ᵥ feruglioTripletI = -feruglioTripletI)) ∧
     ((∀ Y : Fin 3 → ℂ, (a4YukawaMat Y)ᵀ = a4YukawaMat Y) ∧
      (∀ Y : Fin 3 → ℂ, rho3Sᵀ * a4YukawaMat (rho3S *ᵥ Y) * rho3S = a4YukawaMat Y) ∧
      (∀ Y : Fin 3 → ℂ, rho3Tᵀ * a4YukawaMat (rho3T *ᵥ Y) * rho3T = a4YukawaMat Y) ∧
      (∀ c : ℂ, ∀ Y : Fin 3 → ℂ,
        rho3Sᵀ * a4CombinedYukawaMat c (rho3S *ᵥ Y) * rho3S = a4CombinedYukawaMat c Y ∧
        rho3Tᵀ * a4CombinedYukawaMat c (rho3T *ᵥ Y) * rho3T = a4CombinedYukawaMat c Y) ∧
      (∀ Y : Fin 3 → ℂ,
        (a4YukawaMat Y).det = -2 * (Y 0 ^ 3 + Y 1 ^ 3 + Y 2 ^ 3 - 3 * Y 0 * Y 1 * Y 2)) ∧
      (∀ Y : Fin 3 → ℂ,
        a4YukawaMat Y *ᵥ ![Y 1 - Y 2, Y 2 - Y 0, Y 0 - Y 1] =
          (Y 0 + Y 1 + Y 2) • ![Y 1 - Y 2, Y 2 - Y 0, Y 0 - Y 1]) ∧
      (a4YukawaMat feruglioTripletI).det = 0 ∧
      (a4YukawaMat ![(1 : ℂ), 0, 0] *ᵥ ![1, 0, 0] = (2 : ℂ) • ![1, 0, 0] ∧
        a4YukawaMat ![(1 : ℂ), 0, 0] *ᵥ ![0, 1, 1] = (-1 : ℂ) • ![0, 1, 1] ∧
        a4YukawaMat ![(1 : ℂ), 0, 0] *ᵥ ![0, 1, -1] = (1 : ℂ) • ![0, 1, -1])) ∧
     (∀ ε : ℝ, 0 < ε → ε ≤ 1 / 10 →
      (a4HierRealMat ε)ᵀ = a4HierRealMat ε ∧
      (a4HierRealMat ε).det = 2 * ε ^ 3 * (5 - ε ^ 3) ∧
      a4HierRealMat ε 0 2 = -ε ∧
      a4HierRealMat ε 0 2 ≠ 0 ∧
      ∃ μ₁ μ₂ μ₃ : ℝ,
        (μ₁ • (1 : Matrix (Fin 3) (Fin 3) ℝ) - a4HierRealMat ε).det = 0 ∧
        (μ₂ • (1 : Matrix (Fin 3) (Fin 3) ℝ) - a4HierRealMat ε).det = 0 ∧
        (μ₃ • (1 : Matrix (Fin 3) (Fin 3) ℝ) - a4HierRealMat ε).det = 0 ∧
        ε ^ 2 < μ₁ ∧ μ₁ < 2 * ε ^ 2 ∧
        ε < μ₂ ∧ μ₂ < 3 * ε ∧
        3 < μ₃ ∧ μ₃ < 4 ∧
        μ₁ < μ₂ ∧ μ₂ < μ₃ ∧
        ε / 4 < μ₂ / μ₃ ∧ μ₂ / μ₃ < ε ∧
        ε ^ 2 / 4 < μ₁ / μ₃ ∧ μ₁ / μ₃ < 2 / 3 * ε ^ 2 ∧
        ε / 3 < μ₁ / μ₂ ∧ μ₁ / μ₂ < 2 * ε)) ∧
    -- (2) `ℤ[ζ₇₂][1/6]` plaquette gap `> 1/300`, `18^97 < 10^122 < 18^98` lock & `Vibe.CuspGrowth`
    ((((ringZ72Inv6 : Set ℂ) = ⋃ k : ℕ, ringZ72BoundedSde k ∧
        Set.Countable (ringZ72Inv6 : Set ℂ) ∧
        (∀ z ∈ ringZ72Inv6, star z ∈ ringZ72Inv6) ∧
        (∀ z ∈ ringZ72Inv6, ((z.re : ℝ) : ℂ) ∈ ringZ72Inv6) ∧
        (∀ (d : ℕ) (U : Matrix (Fin d) (Fin d) ℂ),
          (∀ i j : Fin d, U i j ∈ ringZ72Inv6) →
          Matrix.trace U ∈ ringZ72Inv6 ∧ (((Matrix.trace U).re : ℝ) : ℂ) ∈ ringZ72Inv6)) ∧
      ((∀ m : Fin 72,
          wilsonAction72 m = 1 - (zeta72 ^ m.val).re ∧
          0 ≤ wilsonAction72 m ∧ wilsonAction72 m ≤ 2) ∧
        (∀ m : Fin 72, wilsonAction72 m = 0 ↔ m = 0) ∧
        (∀ m : Fin 72, m ≠ 0 → 1 - Real.cos (Real.pi / 36) ≤ wilsonAction72 m) ∧
        wilsonAction72 ⟨1, by decide⟩ = 1 - Real.cos (Real.pi / 36) ∧
        (1 : ℝ) / 300 < 1 - Real.cos (Real.pi / 36) ∧
        1 - Real.cos (Real.pi / 36) < 1 / 250 ∧
        (∀ m : Fin 72, wilsonAction72 m ∉ Set.Ioc (0 : ℝ) (1 / 300))) ∧
      (10 ^ 121 < 18 ^ 97 ∧
        18 ^ 97 < 10 ^ 122 ∧
        10 ^ 122 < 18 ^ 98 ∧
        18 ^ 98 < 10 ^ 124 ∧
        (∀ D : ℕ, 10 ^ 121 < 18 ^ D ∧ 18 ^ D < 10 ^ 124 ↔ D = 97 ∨ D = 98) ∧
        ((10 : ℝ) ^ (-122 : ℤ) < ((18 : ℝ)⁻¹) ^ 97 ∧ ((18 : ℝ)⁻¹) ^ 97 < (10 : ℝ) ^ (-121 : ℤ)) ∧
        ((10 : ℝ) ^ (-124 : ℤ) < ((18 : ℝ)⁻¹) ^ 98 ∧ ((18 : ℝ)⁻¹) ^ 98 < (10 : ℝ) ^ (-122 : ℤ)))) ∧
     (cuspShell 0 = 1 ∧
      (∀ D : ℕ, cuspShell (D + 1) ≥ 18 * cuspShell D) ∧
      (∀ D : ℕ, cuspShell D ≥ 18 ^ D) ∧
      10 ^ 122 < cuspShell 98)) ∧
    -- (3) Commutative-monoid anagram equivalence & reversible `vedanā`/`tṛṣṇā` decoupling
    ((∀ {α : Type} [DecidableEq α] (u v : List α),
      ((∀ (M : Type) [AddCommMonoid M] (w : α → M), (u.map w).sum = (v.map w).sum) ↔ u.Perm v) ∧
      ((∀ (w : α → ℕ), (u.map w).sum = (v.map w).sum) ↔ u.Perm v) ∧
      (¬ u.Perm v → ∃ w : α → ℕ, (u.map w).sum ≠ (v.map w).sum)) ∧
     (∀ n : ℕ, 2 ≤ n →
      (∀ c : Fin 3, contactConj (contactConj c) = c) ∧
      (∀ c : Fin 3, vedana c = -1 ∨ vedana c = 0 ∨ vedana c = 1) ∧
      (∀ c : Fin 3, vedana (contactConj c) = -vedana c) ∧
      Function.Bijective (reactiveController n) ∧
      Function.Bijective (equanimousController n) ∧
      (∀ s : Fin 3 × ZMod n,
        (reactiveController n s).1 = s.1 ∧
        (equanimousController n s).1 = s.1 ∧
        vedana (reactiveController n s).1 = vedana s.1 ∧
        vedana (equanimousController n s).1 = vedana s.1 ∧
        reactiveController n (stateConj n s) = stateConj n (reactiveController n s) ∧
        equanimousController n (stateConj n s) = stateConj n (equanimousController n s) ∧
        (equanimousController n s).2 = s.2 ∧
        (vedana s.1 ≠ 0 →
          (reactiveController n s).2 ≠ s.2 ∧
          (reactiveController n s).2 ≠ (equanimousController n s).2) ∧
        (vedana s.1 = 0 →
          (reactiveController n s).2 = s.2 ∧
          (reactiveController n s).2 = (equanimousController n s).2)))) := by
  have hH := thm_cyclotomic_z72_discrete_plaquette_coupling_rigidity_and_horizon_scaling
  have hCusp98 : 10 ^ 122 < cuspShell 98 :=
    lt_of_lt_of_le hH.2.2.2.2.1 (thm_unconditional_cusp_shell_exp 98)
  exact ⟨thm_gamma3_a4_modular_flavor_fixed_points_and_hierarchy_scaling,
    ⟨hH, ⟨thm_cusp_growth_ge_18.1, thm_cusp_growth_ge_18.2,
      thm_unconditional_cusp_shell_exp, hCusp98⟩⟩,
    thm_commutative_monoid_anagram_invariance_and_reversible_valence_decoupling⟩

/-! ## Section 5: Master Scope Boundary Certificate -/

/-- Certified Tier-A invariant bundle and explicit Tier-C open-frontier markers for the
    dense Lorentz/SO(4), adelic congruence-rank, two-loop `Spin(10)` RGE, and modular flavor
    bridge. -/
structure ScopeBoundary where
  /-- Tier-A: Dense `SO(3)`, `SO(4)`, `SO⁺(3, 1)` subgroups and `A₃ ⊂ D₄ ⊂ D₅` / `16_L + 16_R` roots. -/
  denseLorentzAndTernaryRootsProved : Prop
  /-- Tier-A: Adelic cyclotomic splitting, Hurwitz/Bruhat-Tits orbits, `{3,4,3,4}` `ℚ_p` rank & mod-73 filter. -/
  adelicCyclotomicAndCongruenceRankProved : Prop
  /-- Tier-A: 2-loop `Spin(10)` Pati-Salam RGE, 4D Villain self-duality separation & `M₉₆` order-one. -/
  twoLoopSpin10RgeAndM96OrderOneProved : Prop
  /-- Tier-A: `Γ₃ ≅ A₄` modular flavor hierarchy, `ℤ[ζ₇₂][1/6]` plaquette gap, `18^97 < 10^122 < 18^98` & valence decoupling. -/
  modularFlavorHorizonAndValenceProved : Prop
  /-- Tier-C (open): Zero-free-parameter derivation of gauge couplings or `α⁻¹(0)` from lattice combinatorics. -/
  zeroFreeParamCouplingDerivationOpen : Bool
  /-- Tier-C (open): Dynamical lattice boost symmetry of a discrete automaton beyond kinematic `SO⁺(3, 1)` density. -/
  dynamicalLatticeBoostSymmetryOpen : Bool
  /-- Tier-C (open): Zero-free-parameter dynamical selection of `D_* ∈ {97, 98}` or cosmological constant derivation. -/
  zeroFreeParamCosmologicalConstantOpen : Bool

/-- Concrete scope boundary record pairing the four Tier-A proof obligations with explicit Tier-C
    open-frontier flags. -/
def certifiedScopeBoundary : ScopeBoundary where
  denseLorentzAndTernaryRootsProved :=
    (∀ (Λ : ProperOrthochronousLorentz31) (ε : ℝ), 0 < ε →
      ∃ a₁ b₁ c₁ m n a₂ b₂ c₂ : ℤ,
        let W : ProperOrthochronousLorentz31 :=
          lorentzGenRz ^ a₁ * lorentzGenRx ^ b₁ * lorentzGenRz ^ c₁ *
          lorentzGenBoost3434 ^ m * lorentzGenBoostZ72 ^ n *
          lorentzGenRz ^ a₂ * lorentzGenRx ^ b₂ * lorentzGenRz ^ c₂
        W ∈ Subgroup.closure
            ({lorentzGenRz, lorentzGenRx, lorentzGenBoost3434, lorentzGenBoostZ72} :
              Set ProperOrthochronousLorentz31) ∧
        ‖W.val - Λ.val‖ < ε) ∧
    (rootsA3In5 ⊂ rootsD4In5 ∧ rootsD4In5 ⊂ rootsD5 ∧
      exteriorEven5.card = 16 ∧ exteriorOdd5.card = 16)
  adelicCyclotomicAndCongruenceRankProved :=
    (IsPrimitiveRoot (5 : ZMod 73) 72 ∧
      IsPrimitiveRoot (762 : ZMod 1801) 360 ∧
      2 * Real.sqrt 5 / (5 + 1) < 3 / 4) ∧
    ((¬ ∃ u v : Fin 5 → ℚ_[2], IsTotallyIsotropic2Plane u v) ∧
      ∀ (p : ℕ) [Fact p.Prime], p ≠ 2 →
        ∃ u v : Fin 5 → ℚ_[p], IsTotallyIsotropic2Plane u v)
  twoLoopSpin10RgeAndM96OrderOneProved :=
    (invCouplingOfBeta betaSelfDual = 2 ∧
      invCouplingOfBeta ((24 / 2 : ℝ) * betaSelfDual) < 35 ∧
      (∀ aEmInv sinSqW alphaS : ℝ,
        (1279 : ℝ) / 10 ≤ aEmInv → aEmInv ≤ 128 →
        (2310 : ℝ) / 10000 ≤ sinSqW → sinSqW ≤ (2315 : ℝ) / 10000 →
        (117 : ℝ) / 1000 ≤ alphaS → alphaS ≤ (119 : ℝ) / 1000 →
        let α₁ := smAlpha1Inv aEmInv sinSqW
        let α₂ := smAlpha2Inv aEmInv sinSqW
        let α₃ := smAlpha3Inv alphaS
        32 < psTotalGutLog α₁ α₂ α₃ ∧
        40 < psUnifiedInvCoupling α₁ α₂ α₃ ∧
        psUnifiedInvCoupling α₁ α₂ α₃ < 46)) ∧
    (Fintype.card (HFIdx 3) = 96 ∧
      ∀ a : UnrestrictedPS3,
        matComm (matComm diracWitness96 (piPSUnrest3 a)) (oppAction (piPSUnrest3 a)) = 0 →
        matComm (matComm diracWitness96 (piPSGen (fun _ => leftProjElem)))
          (oppAction (piPSUnrest3 a)) = 0 →
        CommutesWithCKM a.qR → CommutesWithCKM a.qL →
        ∃ s : PatiSalamElem, IsStandardModelElem s ∧ piPSUnrest3 a = piPSGen (fun _ => s))
  modularFlavorHorizonAndValenceProved :=
    (∀ ε : ℝ, 0 < ε → ε ≤ 1 / 10 →
      ∃ μ₁ μ₂ μ₃ : ℝ,
        (μ₁ • (1 : Matrix (Fin 3) (Fin 3) ℝ) - a4HierRealMat ε).det = 0 ∧
        (μ₂ • (1 : Matrix (Fin 3) (Fin 3) ℝ) - a4HierRealMat ε).det = 0 ∧
        (μ₃ • (1 : Matrix (Fin 3) (Fin 3) ℝ) - a4HierRealMat ε).det = 0 ∧
        ε ^ 2 < μ₁ ∧ μ₁ < 2 * ε ^ 2 ∧
        ε < μ₂ ∧ μ₂ < 3 * ε ∧
        3 < μ₃ ∧ μ₃ < 4) ∧
    ((1 : ℝ) / 300 < 1 - Real.cos (Real.pi / 36) ∧
      18 ^ 97 < 10 ^ 122 ∧ 10 ^ 122 < 18 ^ 98 ∧
      ∀ n : ℕ, 2 ≤ n →
        Function.Bijective (reactiveController n) ∧
        Function.Bijective (equanimousController n))
  zeroFreeParamCouplingDerivationOpen := true
  dynamicalLatticeBoostSymmetryOpen := true
  zeroFreeParamCosmologicalConstantOpen := true

/-- **Headline Theorem 5 (Unified Master Summary & Candid Tier-C Scope Boundary):**
    Scope: Certifies all four Tier-A invariant bundles (dense `SO(3)`/`SO(4)`/`SO⁺(3,1)` and
    ternary roots, adelic cyclotomic splitting / Bruhat-Tits orbits / `{3,4,3,4}` `ℚ_p`-rank
    dichotomy, two-loop `Spin(10)` Pati-Salam RGE / Villain self-duality / `M₉₆` order-one, and
    `Γ₃ ≅ A₄` modular flavor / `ℤ[ζ₇₂][1/6]` plaquette gap / `18^97 < 10^122 < 18^98` horizon lock
    / reversible valence decoupling), paired alongside Vibe's unique single-shell 4th-order `SO(4)`
    isotropy of `shell 2` and unconditional `cuspShell (D + 1) ≥ 18 * cuspShell D`, while
    explicitly flagging the three Tier-C open-frontier boundaries.

    Does not prove:
    - A zero-free-parameter derivation of Standard Model gauge couplings or `α⁻¹(0)` from lattice
      combinatorics (`zeroFreeParamCouplingDerivationOpen = true`).
    - Dynamical lattice boost invariance of a discrete quantum cellular automaton beyond kinematic
      subgroup density in `SO⁺(3, 1)` (`dynamicalLatticeBoostSymmetryOpen = true`).
    - A zero-free-parameter dynamical derivation of bulk depth `D_* ∈ {97, 98}` or the cosmological
      constant (`zeroFreeParamCosmologicalConstantOpen = true`). -/
theorem thm_dlam_master_scope_boundary :
    -- Tier-A: Certified dense Lorentz/roots, adelic rank, 2-loop RGE/M96 & modular flavor/horizon
    (certifiedScopeBoundary.denseLorentzAndTernaryRootsProved ∧
      certifiedScopeBoundary.adelicCyclotomicAndCongruenceRankProved ∧
      certifiedScopeBoundary.twoLoopSpin10RgeAndM96OrderOneProved ∧
      certifiedScopeBoundary.modularFlavorHorizonAndValenceProved) ∧
    -- Tier-A: Vibe 24-cell single-shell 4th-order isotropy & unconditional `18^D` cusp growth
    (IsFourthOrderIsotropic (shell 2) ∧
      (∀ k : Fin 5, k.val ≠ 0 → (IsFourthOrderIsotropic (shell k.val) ↔ k.val = 2)) ∧
      (∀ D : ℕ, cuspShell (D + 1) ≥ 18 * cuspShell D) ∧
      (∀ D : ℕ, cuspShell D ≥ 18 ^ D)) ∧
    -- Tier-C: Candid open-frontier markers
    (certifiedScopeBoundary.zeroFreeParamCouplingDerivationOpen = true ∧
      certifiedScopeBoundary.dynamicalLatticeBoostSymmetryOpen = true ∧
      certifiedScopeBoundary.zeroFreeParamCosmologicalConstantOpen = true) := by
  have h1 := thm_dlam_dense_so3_so4_lorentz_and_ternary_roots
  have h2 := thm_dlam_adelic_cyclotomic_bruhat_tits_and_congruence_rank.{0, 0}
  have h3 := thm_dlam_two_loop_spin10_rge_villain_self_dual_and_m96_order_one
  have h4 := thm_dlam_modular_flavor_z72_plaquette_horizon_and_valence_decoupling
  refine ⟨⟨?_, ?_, ?_, ?_⟩,
    ⟨h1.2.2.2.2.2.2.2.1, h1.2.2.2.2.2.2.2.2,
     thm_cusp_growth_ge_18.2, thm_unconditional_cusp_shell_exp⟩,
    ⟨rfl, rfl, rfl⟩⟩
  · dsimp only [certifiedScopeBoundary]
    refine ⟨?_, h1.2.2.2.1.2.2.1.2.2.1, h1.2.2.2.1.2.2.1.2.2.2.1,
      h1.2.2.2.1.2.2.2.2.1.2.2.1, h1.2.2.2.1.2.2.2.2.1.2.2.2.1⟩
    intro Λ ε hε
    obtain ⟨a₁, b₁, c₁, m, n, a₂, b₂, c₂, hmem, _, hdist, _⟩ := h1.2.2.1.2.2.2.2.2.2 Λ ε hε
    exact ⟨a₁, b₁, c₁, m, n, a₂, b₂, c₂, hmem, hdist⟩
  · dsimp only [certifiedScopeBoundary]
    exact ⟨⟨h2.1.2.2.1.1, h2.1.2.2.2.1.1, h2.2.1.2.2.2.2.2.1⟩,
      ⟨h2.2.2.1.2.1.2.2.2.2, fun p _ hp2 => (h2.2.2.1.2.2.1 p hp2).2⟩⟩
  · dsimp only [certifiedScopeBoundary]
    refine ⟨⟨h3.2.1.1.2.2.2.2.2.2.2.1, h3.2.1.1.2.2.2.2.2.2.2.2.2.2, ?_⟩,
      ⟨h3.2.2.1.1.1, h3.2.2.1.2.2.2.2.2.1⟩⟩
    intro aEmInv sinSqW alphaS ha1 ha2 hs1 hs2 has1 has2
    have hW := h3.2.1.2.1 aEmInv sinSqW alphaS ha1 ha2 hs1 hs2 has1 has2
    exact ⟨hW.2.2.2.2.2.1, hW.2.2.2.2.2.2.2.2.1, hW.2.2.2.2.2.2.2.2.2⟩
  · dsimp only [certifiedScopeBoundary]
    refine ⟨?_, h4.2.1.1.2.1.2.2.2.2.1, h4.2.1.1.2.2.2.1, h4.2.1.1.2.2.2.2.1, ?_⟩
    · intro ε hε0 hε1
      obtain ⟨_, _, _, _, μ₁, μ₂, μ₃, hdet1, hdet2, hdet3, hμ1l, hμ1u, hμ2l, hμ2u, hμ3l, hμ3u, _⟩ :=
        h4.1.2.2.2.2 ε hε0 hε1
      exact ⟨μ₁, μ₂, μ₃, hdet1, hdet2, hdet3, hμ1l, hμ1u, hμ2l, hμ2u, hμ3l, hμ3u⟩
    · intro n hn
      have hV := h4.2.2.2 n hn
      exact ⟨hV.2.2.2.1, hV.2.2.2.2.1⟩

end DenseLorentzAdelicRankAndModularFlavorBridge
end Vibe

end
