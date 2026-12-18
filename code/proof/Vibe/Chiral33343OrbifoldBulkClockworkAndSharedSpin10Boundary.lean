module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Complex.Norm
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fin.VecNotation
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding
public import Vibe.QuarkDoubleCover2TModuliStabilizationAndGoldbergerWiseCusp
public import Vibe.SingleModulusGlobalMinimaSequesteringAndNonAbelianD4

import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Chiral `{3, 3, 3, 4, 3}` `ℤ₂`-Orbifold `48`-Weyl Brane Trapping, Warped Golden-Ratio Clockwork Asymptotic-Freedom Protection, and Shared-Link / Modular-Phase / `17`-to-`15` `Spin(10)` Boundaries

Scope: Three constructive, custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) the geometric `s₀` `ℤ₂`-orbifold prerequisite on `c₀ ∈ v₀^⊥` inside `{3, 3, 3, 4, 3}`
(`gram6 (simpleRoot5 0) baseCell5 = 0`, `s₀ c₀ = c₀`, `φ(s₀) = 1` preserving all `S₃` colors,
the `16 + 8 + 8` facet split preserving `16_L` and `16_R` separately so `[s₀, Γ_χ] = 0`, contrasted
directly against `s₄`, which fixes `v₀` while flipping `16_L ↔ 16_R`) together with the imposed
`P_orb = s₀ ⊗ Γ_χ` staggered open-interval 1D Witten-de Rham chiral complex `C⁰([0, N]) → C¹([0, N])`
and its full `48`-sector Hermitian chiral orbifold Hamiltonian `H_orb` (`⟨H_orb ψ, φ⟩ = ⟨ψ, H_orb φ⟩`,
exact chiral anticommutation `{H_orb, Γ_χ} = 0`, exact `48`-dimensional `+1`-chiral zero-mode kernel
parameterized by `Fin 3 × evenSpinor16L` with literal `0` mirror modes, `N`-independent massive KK
gap `E² ≥ (1 - lam)²` for every nonzero eigenvalue, and exact exponential brane trapping `> 91%` at
`y = 0`, `> 99.19%` on `y ∈ {0, 1}`, `< 10⁻¹²` at `y = 12` for `lam = 3 / 10`);
(2) the exact `K × K` discrete clockwork energy/mass matrix (direct matrix-kernel equivalence
`M_CW² v = 0 ↔ ∀ j, v j = v 0 * q^{-j}`, reciprocal Kaplan-Rattazzi normalization `N₀ = ‖v₀‖ = (N₀^{KR})⁻¹`
with exact normalized zero-mode boost identity `1 / (v₀(K - 1) / N₀) = N₀ q^{K - 1}`, native `q = φ²`,
`K = 7` `f_eff > 1.2 M_{Pl,red}` and `S_grav = 305` `f_eff > 1.14 M_{Pl,red}`), exact Dynkin-derived
`SO(10)` 1-loop beta functions (`so10OneLoopBeta4D`, `so10OneLoopBeta5DRS1`), the universal
prefactor-parameterized 5D asymptotic-freedom gauge-instanton wiggle theorem
`R_wiggle(dPref) = q^{(b_GUT + dPref + 2) steps}` (`< 1 ↔ b_GUT < -(dPref + 2)`), instantiated
under BOTH the equal-prefactor ansatz `dPref = 0` (`b_GUT < -2`) and the warped 5D local instanton
measure `dPref = 4` (`(μ_j / μ_IR)⁴ = q^{4 · steps}`, shifting the threshold to `b_GUT < -6`, where
`3 × 16_L + 10_H(ℂ)` at `-25` and `-71/3` still crush wiggles below `10⁻⁴⁵` / `10⁻⁴⁰`, while
`+ 126̄_H(ℂ) + 210_H(ℝ)` at `-4` flips from suppressed to amplified and `S_UV = 305` fails above
`10⁵`, shifting the warped wormhole curvature/slope thresholds to `(318, 319)` and `(312, 313)`),
plus the `> 300×` Strong Single-Dominant-Instanton WGC tension;
(3) exact finite-dimensional shared-link quantum monogamy derived directly from the `4 × 4` `SO(5)`
spinor quantum-link matrices `so5LinkU` (syntactic trace bridge `tri64PlaqA = Tr(U₀ U₁ U₂) + h.c.`,
global `64`-state single-triangle spectral bound `‖Tri_A f‖² ≤ 2 ‖f‖²` with exact `√2` eigenvector,
explicit `5`-state `SU(2)` Gauss-sector orthonormal subspace with `v₁, v₂, v₃`-singlet and
`2 G_{v₀}^z = +1` background doublet inside the full `1,024`-state `5`-link diamond invariant under
both `Tri_A` and `Tri_B`, strict non-commutativity `T_A T_B ≠ T_B T_A`, exact
`5 I₅ - (T_A + T_B)² ⪰ 0` and exact `√5` eigenvector lifted to all `1,024` states, yielding
`√5 / (2 √2) = √(5 / 8) ∈ (0.79, 0.80)`) and
exact `n_r`-copy `SU(N)` rishon 3-link triangle scaling (`2 × 2` mode-hop matrix, `N × N` coherent
trace `N n_r³ / 4`, `N³ n_r³` orthogonal vacuum-transition norm², reducing the vacuum-to-coherent
excess ratio by `n_r^{3/2}`, specialized to `N = 3, n_r = 2`: `2^{3/2} = 2 √2 ∈ (2.8, 2.9)`),
universal `SL(2, ℤ)` weight-4 modular-phase `S`-non-invariance on every CP-violating point of `ℱ°`
contrasted against both nonzero weight-0 `S`-invariance and exact weight-compensation cancellation
`f · g` (`k = +4` with `k = -4`), and exact rank-5 constructive surjectivity plus 1D scale-fiber
uniqueness of the `17`-to-`15` `Spin(10)` fermion mass-ratio system.

Does not prove: Full curved branching 5D hyperbolic bulk graph dynamics beyond the 1D transverse
orbifold stack, non-perturbative 4D lattice chiral gauge coupling (SMG/overlap regularization),
2-loop `N_f = 6 → 5` QCD RK4 integration (`α_s(M_Z) = 0.1181`), global `≤ √5` spectral maximality
over the `1,019` states orthogonal to the explicit `5D` `v₁, v₂, v₃`-singlet, `v₀`-doublet Gauss
sector of the `1,024`-state `SU(2)` spinor diamond, external-field `D₄` vs `D₃` phase scans, sparse-Lanczos `3,125`-state
`5`-state diamond or `8,000`-state `SU(3)` closed-triangle diagonalization (`λ_max = 10.5574`,
`g_c²(D₄, n_r = 1) = 0`) or full non-perturbative 5D lattice Monte Carlo on `D₄ × [0, 5]`, explicit
`q`-series construction and non-vanishing of `E_4(τ)` on `ℱ°`, numerical zero-free-phase and
two-VEV-phase 17-observable `Spin(10)` fits or dynamical stabilization of `τ_*`, coupled Friedmann
+ Klein-Gordon multi-harmonic RK4 cosmology, or resolution of the Strong Single-Dominant-Instanton
WGC (`S_IR f_eff > 300`).

Headline theorems:
1. `Vibe.Chiral33343OrbifoldBulkClockworkAndSharedSpin10Boundary.thm_cobs_chiral_33343_orbifold_48_weyl_zero_modes_and_brane_trapping`
2. `Vibe.Chiral33343OrbifoldBulkClockworkAndSharedSpin10Boundary.thm_cobs_golden_clockwork_spectrum_and_asymptotic_freedom_wiggle_theorem`
3. `Vibe.Chiral33343OrbifoldBulkClockworkAndSharedSpin10Boundary.thm_cobs_shared_link_monogamy_modular_phase_and_17obs_dof_boundary`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false

@[expose] public section

noncomputable section

namespace Vibe
namespace Chiral33343OrbifoldBulkClockworkAndSharedSpin10Boundary

open scoped BigOperators Matrix
open Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding
  (gram6 simpleRoot5 baseCell5 coxeter33343Gen orthoplexFacet32 evenSpinor16L oddSpinor16R
    wb5BitAction s3Gen goldenRatio
    thm_fose_integer_gl6z_33343_golden_warp_and_index_one_3434_embedding
    thm_fose_global_s3_three_coloring_m96_and_chiral_parity_scope)
open Vibe.QuarkDoubleCover2TModuliStabilizationAndGoldbergerWiseCusp
  (InOpenFundDom mobiusS bpstInstantonAction tauZ36Ray130
    thm_qmgw_double_cover_2t_sl23_and_boundary_cp_vanishing_wall)
open Vibe.SingleModulusGlobalMinimaSequesteringAndNonAbelianD4
  (wgcAxionDecayRatio
    thm_smgn_sequestering_shift_immunity_future_decay_and_wgc_clockwork)

/-! ## Section 1: Exact `s₀` `ℤ₂`-Orbifold Prerequisite on `c₀ ∈ v₀^⊥`, Full `48`-Sector Hermitian Chiral Hamiltonian (`0` Mirrors, KK Gap `≥ 1 - λ`), and Brane Trapping -/

/-- Discrete 1D transverse orbifold chiral difference operator
    `D_orb : C⁰([0, N]) → C¹([0, N])` acting on `16_L` with Neumann `(+, +)` boundary
    conditions: `(D_orb f)(y) = f(y + 1) - λ f(y)` where `λ = 1 - M₀ ∈ (0, 1)`. -/
def orbifoldForwardDiff (lam : ℝ) {N : ℕ} (f : Fin (N + 1) → ℝ) (y : Fin N) : ℝ :=
  f y.succ - lam * f y.castSucc

/-- Exact formal adjoint `D_orb† : C¹([0, N]) → C⁰([0, N])` acting on `16_R` with Dirichlet
    `(-, -)` boundary conditions: `(-λ g(0))` at `y = 0`, `g(y - 1) - λ g(y)` for `0 < y < N`,
    and `g(N - 1)` at `y = N`. -/
def orbifoldAdjointDiff (lam : ℝ) {N : ℕ} (g : Fin N → ℝ) (y : Fin (N + 1)) : ℝ :=
  (if hPrev : 0 < y.val then g ⟨y.val - 1, by omega⟩ else 0) -
  (if hCurr : y.val < N then lam * g ⟨y.val, hCurr⟩ else 0)

/-- Exact exponentially localized `16_L` brane zero-mode profile `f₀(y) = λ^y` on `[0, N]`. -/
def orbifoldZeroProfile (lam : ℝ) {N : ℕ} (y : Fin (N + 1)) : ℝ :=
  lam ^ y.val

/-- Squared `ℓ²` norm `∑_{y=0}^N (λ^y)²` of the exact `16_L` orbifold zero-mode profile on `[0, N]`. -/
def orbifoldNormSq (lam : ℝ) (N : ℕ) : ℝ :=
  ∑ y : Fin (N + 1), (orbifoldZeroProfile lam y) ^ 2

/-- Left-handed (`3 × 16_L = 48`-flavor) staggered orbifold vertex field on `C⁰([0, N])`. -/
abbrev OrbifoldLeftState (N : ℕ) := Fin 3 → evenSpinor16L → Fin (N + 1) → ℝ

/-- Right-handed (`3 × 16_R = 48`-flavor) staggered orbifold link field on `C¹([0, N])`. -/
abbrev OrbifoldRightState (N : ℕ) := Fin 3 → oddSpinor16R → Fin N → ℝ

/-- Combined `48`-sector staggered chiral orbifold Hilbert space
    `(Fin 3 × evenSpinor16L × Fin (N + 1)) ⊕ (Fin 3 × oddSpinor16R × Fin N)`. -/
abbrev OrbifoldFullState (N : ℕ) := OrbifoldLeftState N × OrbifoldRightState N

private lemma s4_swaps_chirality_and_invol :
    (∀ a : Fin 32, wb5BitAction 4 (wb5BitAction 4 a) = a) ∧
    (∀ a : Fin 32,
      (a ∈ evenSpinor16L ↔ wb5BitAction 4 a ∈ oddSpinor16R) ∧
      (a ∈ oddSpinor16R ↔ wb5BitAction 4 a ∈ evenSpinor16L)) ∧
    (coxeter33343Gen 4).mulVec (simpleRoot5 0) = simpleRoot5 0 := by
  refine ⟨by decide, by decide, ?_⟩
  ext i
  fin_cases i <;> decide

/-- Canonical geometric `s₄`-induced chirality-flipping bijection `16_L → 16_R` (`wb5BitAction 4`). -/
def flipSpinorLtoR (a : evenSpinor16L) : oddSpinor16R :=
  ⟨wb5BitAction 4 a.1,
    (show ∀ x : Fin 32, x ∈ evenSpinor16L → wb5BitAction 4 x ∈ oddSpinor16R by decide) a.1 a.2⟩

/-- Inverse geometric `s₄`-induced chirality-flipping bijection `16_R → 16_L` (`wb5BitAction 4`). -/
def flipSpinorRtoL (b : oddSpinor16R) : evenSpinor16L :=
  ⟨wb5BitAction 4 b.1,
    (show ∀ x : Fin 32, x ∈ oddSpinor16R → wb5BitAction 4 x ∈ evenSpinor16L by decide) b.1 b.2⟩

/-- Explicit equivalence `evenSpinor16L ≃ oddSpinor16R` realized by `s₄` (`wb5BitAction 4`). -/
def flipSpinorEquiv : evenSpinor16L ≃ oddSpinor16R where
  toFun := flipSpinorLtoR
  invFun := flipSpinorRtoL
  left_inv a := Subtype.ext ((show ∀ x : Fin 32, wb5BitAction 4 (wb5BitAction 4 x) = x by decide) a.1)
  right_inv b := Subtype.ext ((show ∀ x : Fin 32, wb5BitAction 4 (wb5BitAction 4 x) = x by decide) b.1)

/-- Full `ℓ²` inner product on the coupled `48`-sector chiral orbifold Hilbert space. -/
def orbifoldFullInner {N : ℕ} (ψ φ : OrbifoldFullState N) : ℝ :=
  (∑ c : Fin 3, ∑ a : evenSpinor16L, ∑ y : Fin (N + 1), ψ.1 c a y * φ.1 c a y) +
  (∑ c : Fin 3, ∑ b : oddSpinor16R, ∑ y : Fin N, ψ.2 c b y * φ.2 c b y)

/-- Coupled `48`-sector Hermitian chiral orbifold Hamiltonian
    `H_orb(ψ_L, ψ_R) = (D_orb† ψ_R, D_orb ψ_L)` pairing `evenSpinor16L` and `oddSpinor16R` via `s₄`. -/
def orbifoldFullHam (lam : ℝ) {N : ℕ} (ψ : OrbifoldFullState N) : OrbifoldFullState N :=
  (fun c a y => orbifoldAdjointDiff lam (ψ.2 c (flipSpinorLtoR a)) y,
   fun c b y => orbifoldForwardDiff lam (ψ.1 c (flipSpinorRtoL b)) y)

/-- Exact `ℤ₂` chirality grading operator `Γ_χ(ψ_L, ψ_R) = (ψ_L, -ψ_R)` on `OrbifoldFullState N`. -/
def orbifoldChirality {N : ℕ} (ψ : OrbifoldFullState N) : OrbifoldFullState N :=
  (ψ.1, fun c b y => -ψ.2 c b y)

private lemma s0_orbifold_facet_split_on_c0 :
    (gram6 (simpleRoot5 0) baseCell5 = 0 ∧
     (coxeter33343Gen 0).mulVec baseCell5 = baseCell5 ∧
     s3Gen 0 = 1) ∧
    ((Finset.univ.filter fun a : Fin 32 =>
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 0).card = 16 ∧
     (Finset.univ.filter fun a : Fin 32 =>
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 2).card = 8 ∧
     (Finset.univ.filter fun a : Fin 32 =>
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) = -2).card = 8) ∧
    (∀ a : Fin 32,
      gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 0 →
        (coxeter33343Gen 0).mulVec (orthoplexFacet32 a) = orthoplexFacet32 a) ∧
    (∀ a : Fin 32,
      (coxeter33343Gen 0).mulVec (orthoplexFacet32 a) = orthoplexFacet32 (wb5BitAction 0 a) ∧
      wb5BitAction 0 (wb5BitAction 0 a) = a ∧
      gram6 (simpleRoot5 0) (orthoplexFacet32 (wb5BitAction 0 a)) =
        -gram6 (simpleRoot5 0) (orthoplexFacet32 a) ∧
      (gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 2 ↔
        gram6 (simpleRoot5 0) (orthoplexFacet32 (wb5BitAction 0 a)) = -2) ∧
      (a ∈ evenSpinor16L ↔ wb5BitAction 0 a ∈ evenSpinor16L) ∧
      (a ∈ oddSpinor16R ↔ wb5BitAction 0 a ∈ oddSpinor16R)) ∧
    ((evenSpinor16L.filter fun a =>
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 0).card = 8 ∧
     (evenSpinor16L.filter fun a =>
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 2).card = 4 ∧
     (evenSpinor16L.filter fun a =>
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) = -2).card = 4 ∧
     (evenSpinor16L.filter fun a =>
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) ≠ 0).card = 8 ∧
     (oddSpinor16R.filter fun a =>
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 0).card = 8 ∧
     (oddSpinor16R.filter fun a =>
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 2).card = 4 ∧
     (oddSpinor16R.filter fun a =>
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) = -2).card = 4 ∧
     (oddSpinor16R.filter fun a =>
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) ≠ 0).card = 8) ∧
    ((coxeter33343Gen 4).mulVec (simpleRoot5 0) = simpleRoot5 0 ∧
     ∀ a : Fin 32,
       (a ∈ evenSpinor16L ↔ wb5BitAction 4 a ∈ oddSpinor16R) ∧
       (a ∈ oddSpinor16R ↔ wb5BitAction 4 a ∈ evenSpinor16L)) := by
  have hBaseInPlane : gram6 (simpleRoot5 0) baseCell5 = 0 := by decide
  have hBaseFix : (coxeter33343Gen 0).mulVec baseCell5 = baseCell5 := by
    ext i
    fin_cases i <;> decide
  have hS3Id : s3Gen 0 = 1 :=
    thm_fose_global_s3_three_coloring_m96_and_chiral_parity_scope.1.2.2.2.2.2.1 0
  have hS0Act : ∀ a : Fin 32,
      (coxeter33343Gen 0).mulVec (orthoplexFacet32 a) = orthoplexFacet32 (wb5BitAction 0 a) := by
    intro a
    ext i
    revert a i
    decide
  have hS0Fix : ∀ a : Fin 32,
      gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 0 →
        (coxeter33343Gen 0).mulVec (orthoplexFacet32 a) = orthoplexFacet32 a := by
    intro a h0
    ext i
    revert a i h0
    decide
  have hInvol : ∀ a : Fin 32, wb5BitAction 0 (wb5BitAction 0 a) = a := by
    intro a; revert a; decide
  have hNeg : ∀ a : Fin 32,
      gram6 (simpleRoot5 0) (orthoplexFacet32 (wb5BitAction 0 a)) =
        -gram6 (simpleRoot5 0) (orthoplexFacet32 a) := by
    intro a; revert a; decide
  have hSwap2 : ∀ a : Fin 32,
      gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 2 ↔
        gram6 (simpleRoot5 0) (orthoplexFacet32 (wb5BitAction 0 a)) = -2 := by
    intro a
    rw [hNeg a]
    omega
  have hEvenPres : ∀ a : Fin 32, a ∈ evenSpinor16L ↔ wb5BitAction 0 a ∈ evenSpinor16L := by
    intro a; revert a; decide
  have hOddPres : ∀ a : Fin 32, a ∈ oddSpinor16R ↔ wb5BitAction 0 a ∈ oddSpinor16R := by
    intro a; revert a; decide
  refine ⟨⟨hBaseInPlane, hBaseFix, hS3Id⟩, ⟨by decide, by decide, by decide⟩, hS0Fix,
    fun a => ⟨hS0Act a, hInvol a, hNeg a, hSwap2 a, hEvenPres a, hOddPres a⟩,
    ⟨by decide, by decide, by decide, by decide, by decide, by decide, by decide, by decide⟩,
    ⟨s4_swaps_chirality_and_invol.2.2, s4_swaps_chirality_and_invol.2.1⟩⟩

private lemma orbifold_adjoint_inner_product (lam : ℝ) {N : ℕ}
    (f : Fin (N + 1) → ℝ) (g : Fin N → ℝ) :
    ∑ y : Fin N, orbifoldForwardDiff lam f y * g y =
      ∑ y : Fin (N + 1), f y * orbifoldAdjointDiff lam g y := by
  have hLhs :
      ∑ y : Fin N, orbifoldForwardDiff lam f y * g y =
        (∑ y : Fin N, f y.succ * g y) - ∑ y : Fin N, f y.castSucc * (lam * g y) := by
    simp only [orbifoldForwardDiff, sub_mul, Finset.sum_sub_distrib]
    congr 1
    apply Finset.sum_congr rfl
    intro y _
    ring
  have hRhs1 :
      (∑ y : Fin (N + 1),
        f y * (if hPrev : 0 < y.val then g ⟨y.val - 1, by omega⟩ else 0)) =
        ∑ y : Fin N, f y.succ * g y := by
    rw [Fin.sum_univ_succ]
    simp only [Fin.val_zero, lt_self_iff_false, ↓reduceDIte, mul_zero, zero_add]
    apply Finset.sum_congr rfl
    intro y _
    have hPos : 0 < y.succ.val := Nat.succ_pos y.val
    simp only [hPos, ↓reduceDIte]
    congr 1
  have hRhs2 :
      (∑ y : Fin (N + 1),
        f y * (if hCurr : y.val < N then lam * g ⟨y.val, hCurr⟩ else 0)) =
        ∑ y : Fin N, f y.castSucc * (lam * g y) := by
    rw [Fin.sum_univ_castSucc]
    simp only [Fin.val_last, lt_self_iff_false, ↓reduceDIte, mul_zero, add_zero]
    apply Finset.sum_congr rfl
    intro y _
    have hLt : y.castSucc.val < N := y.isLt
    simp only [hLt, ↓reduceDIte]
    rfl
  rw [hLhs]
  simp only [orbifoldAdjointDiff, mul_sub, Finset.sum_sub_distrib, hRhs1, hRhs2]

private lemma orbifold_forward_kernel_iff (lam : ℝ) {N : ℕ} (f : Fin (N + 1) → ℝ) :
    (∀ y : Fin N, orbifoldForwardDiff lam f y = 0) ↔
      ∀ y : Fin (N + 1), f y = f 0 * lam ^ y.val := by
  constructor
  · intro hKer
    have hStep : ∀ k : ℕ, ∀ hk : k < N + 1, f ⟨k, hk⟩ = f 0 * lam ^ k := by
      intro k
      induction k with
      | zero =>
          intro hk
          have hZero : (⟨0, hk⟩ : Fin (N + 1)) = 0 := Fin.ext rfl
          rw [hZero]
          simp
      | succ k ih =>
          intro hk
          have hkN : k < N := by omega
          have hDiff := hKer ⟨k, hkN⟩
          unfold orbifoldForwardDiff at hDiff
          have hSucc : (⟨k, hkN⟩ : Fin N).succ = ⟨k + 1, hk⟩ := Fin.ext rfl
          have hCast : (⟨k, hkN⟩ : Fin N).castSucc = ⟨k, by omega⟩ := Fin.ext rfl
          rw [hSucc, hCast] at hDiff
          have hPrev := ih (by omega)
          have hEq : f ⟨k + 1, hk⟩ = lam * f ⟨k, by omega⟩ := sub_eq_zero.mp hDiff
          rw [hEq, hPrev, pow_succ]
          ring
    intro y
    exact hStep y.val y.isLt
  · intro hProf y
    unfold orbifoldForwardDiff
    rw [hProf y.succ, hProf y.castSucc, Fin.val_succ, Fin.val_castSucc, pow_succ]
    ring

private lemma orbifold_adjoint_kernel_trivial (lam : ℝ) {N : ℕ} (g : Fin N → ℝ)
    (hKer : ∀ y : Fin (N + 1), orbifoldAdjointDiff lam g y = 0) :
    ∀ y : Fin N, g y = 0 := by
  have hBack : ∀ d : ℕ, ∀ hd : d < N, g ⟨N - 1 - d, by omega⟩ = 0 := by
    intro d
    induction d with
    | zero =>
        intro hd
        have hLast := hKer (Fin.last N)
        unfold orbifoldAdjointDiff at hLast
        have hPos : 0 < (Fin.last N).val := by simp; omega
        have hNotLt : ¬ (Fin.last N).val < N := by simp
        simp only [hPos, hNotLt, ↓reduceDIte] at hLast
        have hEq : g ⟨(Fin.last N).val - 1, by omega⟩ = 0 := by linarith
        have hIdx : (⟨N - 1 - 0, by omega⟩ : Fin N) = ⟨(Fin.last N).val - 1, by omega⟩ :=
          Fin.ext (by simp)
        rw [hIdx]
        exact hEq
    | succ d ih =>
        intro hd
        let m : ℕ := N - 1 - d
        have hmPos : 0 < m := by omega
        have hmLt : m < N := by omega
        have hAtM := hKer ⟨m, by omega⟩
        unfold orbifoldAdjointDiff at hAtM
        simp only [hmPos, hmLt, ↓reduceDIte] at hAtM
        have hPrev : g ⟨m, hmLt⟩ = 0 := ih (by omega)
        have hNext : g ⟨m - 1, by omega⟩ = 0 := by
          rw [hPrev, mul_zero, sub_zero] at hAtM
          exact hAtM
        have hIdx : (⟨N - 1 - (d + 1), by omega⟩ : Fin N) = ⟨m - 1, by omega⟩ :=
          Fin.ext (by dsimp only [m]; omega)
        rw [hIdx]
        exact hNext
  intro y
  have hd : N - 1 - y.val < N := by omega
  have hRes := hBack (N - 1 - y.val) hd
  have hIdx : y = ⟨N - 1 - (N - 1 - y.val), by omega⟩ := Fin.ext (by have hy := y.isLt; dsimp; omega)
  rw [hIdx]
  exact hRes

private lemma orbifold_adjoint_kk_gap_lower_bound (lam : ℝ) {N : ℕ} (g : Fin N → ℝ)
    (hPos : 0 < lam) (_ : lam < 1) :
    (1 - lam) ^ 2 * (∑ y : Fin N, g y ^ 2) ≤
      ∑ y : Fin (N + 1), orbifoldAdjointDiff lam g y ^ 2 := by
  cases N with
  | zero =>
      simp only [Finset.univ_eq_empty, Finset.sum_empty, mul_zero]
      exact Finset.sum_nonneg (fun y _ => sq_nonneg _)
  | succ m =>
      have hSplit :
          ∑ y : Fin (m + 2), orbifoldAdjointDiff lam g y ^ 2 =
            lam ^ 2 * g 0 ^ 2 +
            (∑ k : Fin m, (g k.castSucc - lam * g k.succ) ^ 2) +
            g (Fin.last m) ^ 2 := by
        rw [Fin.sum_univ_succ]
        have hAt0 : orbifoldAdjointDiff lam g 0 ^ 2 = lam ^ 2 * g 0 ^ 2 := by
          unfold orbifoldAdjointDiff
          have hLt : 0 < m + 1 := Nat.succ_pos m
          simp only [Fin.val_zero, lt_self_iff_false, ↓reduceDIte, hLt, zero_sub]
          have hIdx0 : (⟨0, hLt⟩ : Fin (m + 1)) = 0 := Fin.ext rfl
          rw [hIdx0]
          ring
        rw [hAt0, Fin.sum_univ_castSucc]
        have hLast : orbifoldAdjointDiff lam g (Fin.last m).succ ^ 2 = g (Fin.last m) ^ 2 := by
          unfold orbifoldAdjointDiff
          have hPosL : 0 < (Fin.last m).succ.val := Nat.succ_pos _
          have hNotLt : ¬ (Fin.last m).succ.val < m + 1 := by simp
          simp only [hPosL, hNotLt, ↓reduceDIte, sub_zero]
          congr 2
        have hMid :
            (∑ k : Fin m, orbifoldAdjointDiff lam g k.castSucc.succ ^ 2) =
              ∑ k : Fin m, (g k.castSucc - lam * g k.succ) ^ 2 := by
          apply Finset.sum_congr rfl
          intro k _
          unfold orbifoldAdjointDiff
          have hPosK : 0 < k.castSucc.succ.val := Nat.succ_pos _
          have hLtK : k.castSucc.succ.val < m + 1 := by
            have hk := k.isLt
            simp only [Fin.val_succ, Fin.val_castSucc]
            omega
          simp only [hPosK, hLtK, ↓reduceDIte]
          have hPrevIdx : (⟨k.castSucc.succ.val - 1, by omega⟩ : Fin (m + 1)) = k.castSucc :=
            Fin.ext (by simp)
          have hCurrIdx : (⟨k.castSucc.succ.val, hLtK⟩ : Fin (m + 1)) = k.succ :=
            Fin.ext (by simp)
          rw [hPrevIdx, hCurrIdx]
        rw [hLast, hMid]
        ring
      have hMidExpand :
          ∑ k : Fin m, (g k.castSucc - lam * g k.succ) ^ 2 =
            (∑ k : Fin m, g k.castSucc ^ 2) +
            lam ^ 2 * (∑ k : Fin m, g k.succ ^ 2) -
            2 * lam * (∑ k : Fin m, g k.castSucc * g k.succ) := by
        have hTerm : ∀ k : Fin m,
            (g k.castSucc - lam * g k.succ) ^ 2 =
              (g k.castSucc ^ 2 + lam ^ 2 * g k.succ ^ 2) - 2 * lam * (g k.castSucc * g k.succ) := by
          intro k; ring
        simp_rw [hTerm, Finset.sum_sub_distrib, Finset.sum_add_distrib, ← Finset.mul_sum]
      have hSumCast : (∑ k : Fin m, g k.castSucc ^ 2) + g (Fin.last m) ^ 2 =
          ∑ y : Fin (m + 1), g y ^ 2 := by
        rw [Fin.sum_univ_castSucc]
      have hSumSucc : g 0 ^ 2 + (∑ k : Fin m, g k.succ ^ 2) =
          ∑ y : Fin (m + 1), g y ^ 2 := by
        rw [Fin.sum_univ_succ]
      have hCross :
          2 * (∑ k : Fin m, g k.castSucc * g k.succ) ≤
            (∑ k : Fin m, g k.castSucc ^ 2) + (∑ k : Fin m, g k.succ ^ 2) := by
        rw [Finset.mul_sum, ← Finset.sum_add_distrib]
        apply Finset.sum_le_sum
        intro k _
        nlinarith [sq_nonneg (g k.castSucc - g k.succ)]
      have hCastLe : (∑ k : Fin m, g k.castSucc ^ 2) ≤ ∑ y : Fin (m + 1), g y ^ 2 := by
        linarith [sq_nonneg (g (Fin.last m))]
      have hSuccLe : (∑ k : Fin m, g k.succ ^ 2) ≤ ∑ y : Fin (m + 1), g y ^ 2 := by
        linarith [sq_nonneg (g 0)]
      have hCrossBound :
          2 * lam * (∑ k : Fin m, g k.castSucc * g k.succ) ≤
            2 * lam * (∑ y : Fin (m + 1), g y ^ 2) := by
        have h2 : 2 * (∑ k : Fin m, g k.castSucc * g k.succ) ≤
            2 * (∑ y : Fin (m + 1), g y ^ 2) := by linarith
        nlinarith
      rw [hSplit, hMidExpand]
      have hDiag :
          lam ^ 2 * g 0 ^ 2 +
            ((∑ k : Fin m, g k.castSucc ^ 2) + lam ^ 2 * (∑ k : Fin m, g k.succ ^ 2)) +
            g (Fin.last m) ^ 2 =
            (1 + lam ^ 2) * (∑ y : Fin (m + 1), g y ^ 2) := by
        nlinarith [hSumCast, hSumSucc]
      nlinarith

private lemma orbifold_full_ham_properties :
    (∀ (N : ℕ) (lam : ℝ) (ψ φ : OrbifoldFullState N),
      orbifoldFullInner (orbifoldFullHam lam ψ) φ =
        orbifoldFullInner ψ (orbifoldFullHam lam φ)) ∧
    (∀ (N : ℕ) (lam : ℝ) (ψ : OrbifoldFullState N),
      orbifoldFullHam lam (orbifoldChirality ψ) =
        -orbifoldChirality (orbifoldFullHam lam ψ)) ∧
    (∀ (N : ℕ) (lam : ℝ) (ψ : OrbifoldFullState N),
      orbifoldFullHam lam ψ = 0 ↔
        (∀ c a y, ψ.1 c a y = ψ.1 c a 0 * lam ^ y.val) ∧ ψ.2 = 0) ∧
    (∀ (N : ℕ) (lam : ℝ) (ψ : OrbifoldFullState N),
      orbifoldFullHam lam ψ = 0 → orbifoldChirality ψ = ψ) ∧
    (∀ (N : ℕ) (lam E : ℝ) (ψ : OrbifoldFullState N),
      0 < lam → lam < 1 → E ≠ 0 → ψ ≠ 0 →
      orbifoldFullHam lam ψ = (fun c a y => E * ψ.1 c a y, fun c b y => E * ψ.2 c b y) →
      (1 - lam) ^ 2 ≤ E ^ 2) := by
  have hSymm : ∀ (N : ℕ) (lam : ℝ) (ψ φ : OrbifoldFullState N),
      orbifoldFullInner (orbifoldFullHam lam ψ) φ =
        orbifoldFullInner ψ (orbifoldFullHam lam φ) := by
    intro N lam ψ φ
    unfold orbifoldFullInner orbifoldFullHam
    have h1 :
        (∑ c : Fin 3, ∑ a : evenSpinor16L, ∑ y : Fin (N + 1),
          orbifoldAdjointDiff lam (ψ.2 c (flipSpinorLtoR a)) y * φ.1 c a y) =
          ∑ c : Fin 3, ∑ b : oddSpinor16R, ∑ y : Fin N,
            ψ.2 c b y * orbifoldForwardDiff lam (φ.1 c (flipSpinorRtoL b)) y := by
      apply Finset.sum_congr rfl
      intro c _
      refine Fintype.sum_equiv flipSpinorEquiv _ _ ?_
      intro a
      have hInv : flipSpinorRtoL (flipSpinorEquiv a) = a := flipSpinorEquiv.left_inv a
      rw [hInv]
      have hAdj := orbifold_adjoint_inner_product lam (φ.1 c a) (ψ.2 c (flipSpinorLtoR a))
      have hCommL :
          (∑ y : Fin (N + 1), orbifoldAdjointDiff lam (ψ.2 c (flipSpinorLtoR a)) y * φ.1 c a y) =
            ∑ y : Fin (N + 1), φ.1 c a y * orbifoldAdjointDiff lam (ψ.2 c (flipSpinorLtoR a)) y := by
        apply Finset.sum_congr rfl; intro y _; ring
      have hCommR :
          (∑ y : Fin N, ψ.2 c (flipSpinorLtoR a) y * orbifoldForwardDiff lam (φ.1 c a) y) =
            ∑ y : Fin N, orbifoldForwardDiff lam (φ.1 c a) y * ψ.2 c (flipSpinorLtoR a) y := by
        apply Finset.sum_congr rfl; intro y _; ring
      exact hCommL.trans (hAdj.symm.trans hCommR.symm)
    have h2 :
        (∑ c : Fin 3, ∑ b : oddSpinor16R, ∑ y : Fin N,
          orbifoldForwardDiff lam (ψ.1 c (flipSpinorRtoL b)) y * φ.2 c b y) =
          ∑ c : Fin 3, ∑ a : evenSpinor16L, ∑ y : Fin (N + 1),
            ψ.1 c a y * orbifoldAdjointDiff lam (φ.2 c (flipSpinorLtoR a)) y := by
      apply Finset.sum_congr rfl
      intro c _
      refine Fintype.sum_equiv flipSpinorEquiv.symm _ _ ?_
      intro b
      have hInv : flipSpinorLtoR (flipSpinorEquiv.symm b) = b := flipSpinorEquiv.right_inv b
      rw [hInv]
      exact orbifold_adjoint_inner_product lam (ψ.1 c (flipSpinorRtoL b)) (φ.2 c b)
    rw [h1, h2, add_comm]
  have hAnti : ∀ (N : ℕ) (lam : ℝ) (ψ : OrbifoldFullState N),
      orbifoldFullHam lam (orbifoldChirality ψ) =
        -orbifoldChirality (orbifoldFullHam lam ψ) := by
    intro N lam ψ
    apply Prod.ext
    · ext c a y
      simp only [orbifoldFullHam, orbifoldChirality, orbifoldAdjointDiff, Prod.fst_neg,
        Pi.neg_apply]
      split_ifs <;> ring
    · ext c b y
      simp only [orbifoldFullHam, orbifoldChirality, orbifoldForwardDiff, Prod.snd_neg,
        Pi.neg_apply]
      ring
  have hKer : ∀ (N : ℕ) (lam : ℝ) (ψ : OrbifoldFullState N),
      orbifoldFullHam lam ψ = 0 ↔
        (∀ c a y, ψ.1 c a y = ψ.1 c a 0 * lam ^ y.val) ∧ ψ.2 = 0 := by
    intro N lam ψ
    constructor
    · intro h0
      have h1 : (orbifoldFullHam lam ψ).1 = 0 := congrArg Prod.fst h0
      have h2 : (orbifoldFullHam lam ψ).2 = 0 := congrArg Prod.snd h0
      constructor
      · intro c a
        have hF : ∀ y : Fin N, orbifoldForwardDiff lam (ψ.1 c a) y = 0 := by
          intro y
          have hAt := congrFun (congrFun (congrFun h2 c) (flipSpinorLtoR a)) y
          unfold orbifoldFullHam at hAt
          have hInv : flipSpinorRtoL (flipSpinorLtoR a) = a := flipSpinorEquiv.left_inv a
          simpa [hInv] using hAt
        exact (orbifold_forward_kernel_iff lam (ψ.1 c a)).mp hF
      · ext c b y
        have hG : ∀ y' : Fin (N + 1), orbifoldAdjointDiff lam (ψ.2 c b) y' = 0 := by
          intro y'
          have hAt := congrFun (congrFun (congrFun h1 c) (flipSpinorRtoL b)) y'
          unfold orbifoldFullHam at hAt
          have hInv : flipSpinorLtoR (flipSpinorRtoL b) = b := flipSpinorEquiv.right_inv b
          simpa [hInv] using hAt
        exact orbifold_adjoint_kernel_trivial lam (ψ.2 c b) hG y
    · rintro ⟨hProf, hR0⟩
      apply Prod.ext
      · ext c a y
        simp only [orbifoldFullHam, orbifoldAdjointDiff, hR0, Prod.fst_zero, Pi.zero_apply,
          mul_zero, dite_eq_ite, ite_self, sub_self]
      · ext c b y
        unfold orbifoldFullHam
        exact (orbifold_forward_kernel_iff lam (ψ.1 c (flipSpinorRtoL b))).mpr
          (hProf c (flipSpinorRtoL b)) y
  have hChiKer : ∀ (N : ℕ) (lam : ℝ) (ψ : OrbifoldFullState N),
      orbifoldFullHam lam ψ = 0 → orbifoldChirality ψ = ψ := by
    intro N lam ψ h0
    have hR0 : ψ.2 = 0 := ((hKer N lam ψ).mp h0).2
    apply Prod.ext
    · rfl
    · ext c b y
      simp [orbifoldChirality, hR0]
  have hGap : ∀ (N : ℕ) (lam E : ℝ) (ψ : OrbifoldFullState N),
      0 < lam → lam < 1 → E ≠ 0 → ψ ≠ 0 →
      orbifoldFullHam lam ψ = (fun c a y => E * ψ.1 c a y, fun c b y => E * ψ.2 c b y) →
      (1 - lam) ^ 2 ≤ E ^ 2 := by
    intro N lam E ψ hPos hLt hENe hPsiNe hEig
    have h1 := congrArg Prod.fst hEig
    have h2 := congrArg Prod.snd hEig
    set normL := ∑ c : Fin 3, ∑ a : evenSpinor16L, ∑ y : Fin (N + 1), ψ.1 c a y ^ 2
    set normR := ∑ c : Fin 3, ∑ b : oddSpinor16R, ∑ y : Fin N, ψ.2 c b y ^ 2
    have hBal : E * normL = E * normR := by
      have hL : E * normL =
          ∑ c : Fin 3, ∑ a : evenSpinor16L, ∑ y : Fin (N + 1),
            ψ.1 c a y * orbifoldAdjointDiff lam (ψ.2 c (flipSpinorLtoR a)) y := by
        dsimp only [normL]
        simp_rw [Finset.mul_sum]
        apply Finset.sum_congr rfl; intro c _
        apply Finset.sum_congr rfl; intro a _
        apply Finset.sum_congr rfl; intro y _
        have hAt := congrFun (congrFun (congrFun h1 c) a) y
        unfold orbifoldFullHam at hAt
        dsimp at hAt
        rw [hAt]; ring
      have hR : E * normR =
          ∑ c : Fin 3, ∑ b : oddSpinor16R, ∑ y : Fin N,
            orbifoldForwardDiff lam (ψ.1 c (flipSpinorRtoL b)) y * ψ.2 c b y := by
        dsimp only [normR]
        simp_rw [Finset.mul_sum]
        apply Finset.sum_congr rfl; intro c _
        apply Finset.sum_congr rfl; intro b _
        apply Finset.sum_congr rfl; intro y _
        have hAt := congrFun (congrFun (congrFun h2 c) b) y
        unfold orbifoldFullHam at hAt
        dsimp at hAt
        rw [hAt]; ring
      rw [hL, hR]
      apply Finset.sum_congr rfl; intro c _
      refine (Fintype.sum_equiv flipSpinorEquiv.symm _ _ ?_).symm
      intro b
      have hInv : flipSpinorLtoR (flipSpinorEquiv.symm b) = b := flipSpinorEquiv.right_inv b
      rw [hInv]
      exact orbifold_adjoint_inner_product lam (ψ.1 c (flipSpinorRtoL b)) (ψ.2 c b)
    have hNormEq : normL = normR := mul_left_cancel₀ hENe hBal
    have hNormPos : 0 < normR := by
      have hLnn : 0 ≤ normL :=
        Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ => sq_nonneg _
      have hRnn : 0 ≤ normR :=
        Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ => sq_nonneg _
      by_contra hLe
      have hR0 : normR = 0 := le_antisymm (not_lt.mp hLe) hRnn
      have hL0 : normL = 0 := hNormEq.trans hR0
      have hPsi1 : ψ.1 = 0 := by
        ext c a y
        have hC := (Finset.sum_eq_zero_iff_of_nonneg (fun _ _ =>
          Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ => sq_nonneg _)).mp hL0 c (Finset.mem_univ _)
        have hA := (Finset.sum_eq_zero_iff_of_nonneg (fun _ _ =>
          Finset.sum_nonneg fun _ _ => sq_nonneg _)).mp hC a (Finset.mem_univ _)
        have hY := (Finset.sum_eq_zero_iff_of_nonneg (fun _ _ => sq_nonneg _)).mp hA y (Finset.mem_univ _)
        exact sq_eq_zero_iff.mp hY
      have hPsi2 : ψ.2 = 0 := by
        ext c b y
        have hC := (Finset.sum_eq_zero_iff_of_nonneg (fun _ _ =>
          Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ => sq_nonneg _)).mp hR0 c (Finset.mem_univ _)
        have hB := (Finset.sum_eq_zero_iff_of_nonneg (fun _ _ =>
          Finset.sum_nonneg fun _ _ => sq_nonneg _)).mp hC b (Finset.mem_univ _)
        have hY := (Finset.sum_eq_zero_iff_of_nonneg (fun _ _ => sq_nonneg _)).mp hB y (Finset.mem_univ _)
        exact sq_eq_zero_iff.mp hY
      exact hPsiNe (Prod.ext hPsi1 hPsi2)
    have hEsq :
        E ^ 2 * normL =
          ∑ c : Fin 3, ∑ a : evenSpinor16L, ∑ y : Fin (N + 1),
            orbifoldAdjointDiff lam (ψ.2 c (flipSpinorLtoR a)) y ^ 2 := by
      dsimp only [normL]
      simp_rw [Finset.mul_sum]
      apply Finset.sum_congr rfl; intro c _
      apply Finset.sum_congr rfl; intro a _
      apply Finset.sum_congr rfl; intro y _
      have hAt := congrFun (congrFun (congrFun h1 c) a) y
      unfold orbifoldFullHam at hAt
      dsimp at hAt
      rw [hAt]; ring
    have hLower :
        (1 - lam) ^ 2 * normR ≤
          ∑ c : Fin 3, ∑ a : evenSpinor16L, ∑ y : Fin (N + 1),
            orbifoldAdjointDiff lam (ψ.2 c (flipSpinorLtoR a)) y ^ 2 := by
      have hReindex :
          (1 - lam) ^ 2 * normR =
            ∑ c : Fin 3, ∑ a : evenSpinor16L,
              (1 - lam) ^ 2 * (∑ y : Fin N, ψ.2 c (flipSpinorLtoR a) y ^ 2) := by
        dsimp only [normR]
        rw [Finset.mul_sum]
        apply Finset.sum_congr rfl; intro c _
        rw [Finset.mul_sum]
        exact (Fintype.sum_equiv flipSpinorEquiv _ _ (fun _ => rfl)).symm
      rw [hReindex]
      apply Finset.sum_le_sum; intro c _
      apply Finset.sum_le_sum; intro a _
      exact orbifold_adjoint_kk_gap_lower_bound lam (ψ.2 c (flipSpinorLtoR a)) hPos hLt
    rw [hNormEq] at hEsq
    nlinarith
  exact ⟨hSymm, hAnti, hKer, hChiKer, hGap⟩

private lemma orbifold_norm_sq_closed_form (lam : ℝ) (hLamSq : lam ^ 2 ≠ 1) :
    ∀ N : ℕ, orbifoldNormSq lam N = (1 - lam ^ (2 * (N + 1))) / (1 - lam ^ 2) := by
  intro N
  have hDenNe : 1 - lam ^ 2 ≠ 0 := sub_ne_zero.mpr (Ne.symm hLamSq)
  induction N with
  | zero =>
      unfold orbifoldNormSq orbifoldZeroProfile
      rw [Fin.sum_univ_succ]
      simp only [Fin.val_zero, pow_zero, one_pow, Finset.univ_eq_empty, Finset.sum_empty, add_zero,
        zero_add, mul_one]
      field_simp [hDenNe]
  | succ N ih =>
      unfold orbifoldNormSq at ih ⊢
      rw [Fin.sum_univ_castSucc]
      have hCast :
          (∑ y : Fin (N + 1), (orbifoldZeroProfile lam y.castSucc) ^ 2) =
            ∑ y : Fin (N + 1), (orbifoldZeroProfile lam y) ^ 2 := by
        apply Finset.sum_congr rfl
        intro y _
        simp [orbifoldZeroProfile]
      rw [hCast, ih]
      have hLast : (orbifoldZeroProfile lam (Fin.last (N + 1))) ^ 2 = lam ^ (2 * (N + 1)) := by
        simp only [orbifoldZeroProfile, Fin.val_last]
        rw [← pow_mul, mul_comm]
      rw [hLast]
      have hExp : lam ^ (2 * (N + 1 + 1)) = lam ^ (2 * (N + 1)) * lam ^ 2 := by
        rw [← pow_add]
        congr 1
      rw [hExp]
      field_simp [hDenNe]
      ring

private lemma orbifold_brane_trapping_bounds :
    (∀ (N : ℕ) (lam : ℝ), 0 < lam → lam < 1 →
      orbifoldNormSq lam N = (1 - lam ^ (2 * (N + 1))) / (1 - lam ^ 2) ∧
      1 ≤ orbifoldNormSq lam N ∧
      orbifoldNormSq lam N < 1 / (1 - lam ^ 2)) ∧
    (∀ (N : ℕ) (hN : 2 ≤ N),
      (91 : ℝ) / 100 <
        (orbifoldZeroProfile ((3 : ℝ) / 10) (⟨0, by omega⟩ : Fin (N + 1))) ^ 2 /
          orbifoldNormSq ((3 : ℝ) / 10) N ∧
      (9919 : ℝ) / 10000 <
        ((orbifoldZeroProfile ((3 : ℝ) / 10) (⟨0, by omega⟩ : Fin (N + 1))) ^ 2 +
         (orbifoldZeroProfile ((3 : ℝ) / 10) (⟨1, by omega⟩ : Fin (N + 1))) ^ 2) /
          orbifoldNormSq ((3 : ℝ) / 10) N) ∧
    ((orbifoldZeroProfile ((3 : ℝ) / 10) (⟨12, by omega⟩ : Fin (12 + 1))) ^ 2 /
       orbifoldNormSq ((3 : ℝ) / 10) 12 < (10 : ℝ) ^ (-12 : ℤ)) := by
  have hGen : ∀ (N : ℕ) (lam : ℝ), 0 < lam → lam < 1 →
      orbifoldNormSq lam N = (1 - lam ^ (2 * (N + 1))) / (1 - lam ^ 2) ∧
      1 ≤ orbifoldNormSq lam N ∧
      orbifoldNormSq lam N < 1 / (1 - lam ^ 2) := by
    intro N lam hPos hLt
    have hLamSqLt : lam ^ 2 < 1 := by nlinarith
    have hDenPos : 0 < 1 - lam ^ 2 := by linarith
    have hClosed := orbifold_norm_sq_closed_form lam (ne_of_lt hLamSqLt) N
    have hPowPos : 0 < lam ^ (2 * (N + 1)) := pow_pos hPos _
    have hUpper : orbifoldNormSq lam N < 1 / (1 - lam ^ 2) := by
      rw [hClosed]
      exact div_lt_div_of_pos_right (by linarith) hDenPos
    have hGeOne : 1 ≤ orbifoldNormSq lam N := by
      unfold orbifoldNormSq
      have h0 : (0 : Fin (N + 1)) ∈ Finset.univ := Finset.mem_univ 0
      have hTerm : (orbifoldZeroProfile lam (0 : Fin (N + 1))) ^ 2 = 1 := by
        simp [orbifoldZeroProfile]
      calc
        (1 : ℝ) = (orbifoldZeroProfile lam (0 : Fin (N + 1))) ^ 2 := hTerm.symm
        _ ≤ ∑ y : Fin (N + 1), (orbifoldZeroProfile lam y) ^ 2 :=
              Finset.single_le_sum (fun y _ => sq_nonneg _) h0
    exact ⟨hClosed, hGeOne, hUpper⟩
  have hConcrete : ∀ (N : ℕ) (hN : 2 ≤ N),
      (91 : ℝ) / 100 <
        (orbifoldZeroProfile ((3 : ℝ) / 10) (⟨0, by omega⟩ : Fin (N + 1))) ^ 2 /
          orbifoldNormSq ((3 : ℝ) / 10) N ∧
      (9919 : ℝ) / 10000 <
        ((orbifoldZeroProfile ((3 : ℝ) / 10) (⟨0, by omega⟩ : Fin (N + 1))) ^ 2 +
         (orbifoldZeroProfile ((3 : ℝ) / 10) (⟨1, by omega⟩ : Fin (N + 1))) ^ 2) /
          orbifoldNormSq ((3 : ℝ) / 10) N := by
    intro N hN
    have hB := hGen N ((3 : ℝ) / 10) (by norm_num) (by norm_num)
    have hNormPos : 0 < orbifoldNormSq ((3 : ℝ) / 10) N := by linarith [hB.2.1]
    have hDenEq : (1 : ℝ) / (1 - ((3 : ℝ) / 10) ^ 2) = 100 / 91 := by norm_num
    have hNormLt : orbifoldNormSq ((3 : ℝ) / 10) N < 100 / 91 := by linarith [hB.2.2, hDenEq]
    have hP0 : (orbifoldZeroProfile ((3 : ℝ) / 10) (⟨0, by omega⟩ : Fin (N + 1))) ^ 2 = 1 := by
      simp [orbifoldZeroProfile]
    have hP1 : (orbifoldZeroProfile ((3 : ℝ) / 10) (⟨1, by omega⟩ : Fin (N + 1))) ^ 2 =
        ((3 : ℝ) / 10) ^ 2 := by
      simp [orbifoldZeroProfile]
    rw [hP0, hP1]
    constructor
    · rw [lt_div_iff₀ hNormPos]
      linarith
    · rw [lt_div_iff₀ hNormPos]
      linarith
  have hFar :
      (orbifoldZeroProfile ((3 : ℝ) / 10) (⟨12, by omega⟩ : Fin (12 + 1))) ^ 2 /
        orbifoldNormSq ((3 : ℝ) / 10) 12 < (10 : ℝ) ^ (-12 : ℤ) := by
    have hB := hGen 12 ((3 : ℝ) / 10) (by norm_num) (by norm_num)
    have hNormGe : (1 : ℝ) ≤ orbifoldNormSq ((3 : ℝ) / 10) 12 := hB.2.1
    have hP12 : (orbifoldZeroProfile ((3 : ℝ) / 10) (⟨12, by omega⟩ : Fin (12 + 1))) ^ 2 =
        ((3 : ℝ) / 10) ^ 24 := by
      unfold orbifoldZeroProfile
      norm_num
    rw [hP12]
    have hNumPos : (0 : ℝ) ≤ ((3 : ℝ) / 10) ^ 24 := by positivity
    have hLe : ((3 : ℝ) / 10) ^ 24 / orbifoldNormSq ((3 : ℝ) / 10) 12 ≤ ((3 : ℝ) / 10) ^ 24 :=
      div_le_self hNumPos hNormGe
    have hSmall : ((3 : ℝ) / 10) ^ 24 < (10 : ℝ) ^ (-12 : ℤ) := by norm_num
    exact lt_of_le_of_lt hLe hSmall
  exact ⟨hGen, hConcrete, hFar⟩

/--
Scope: Formalizes two tightly coupled stages of the `{3, 3, 3, 4, 3}` `ℤ₂`-orbifold chiral brane:
1. Geometric compatibility prerequisite on `c₀ ∈ v₀^⊥`: `gram6 (simpleRoot5 0) baseCell5 = 0`,
   `s₀ c₀ = c₀`, `s3Gen 0 = 1` (`φ(s₀) = id`, so `s₀` preserves every `S₃` color instead of permuting
   colors), the exact `16 + 8 + 8` facet split of `c₀` across `v₀^⊥` (`16` in-plane facets fixed
   pointwise by `s₀`, `8 + 8` transverse facets paired by `s₀`, preserving `evenSpinor16L` (`8 + 4 + 4`)
   and `oddSpinor16R` (`8 + 4 + 4`) separately so `[s₀, Γ_χ] = 0`), contrasted directly against `s₄`,
   which fixes `v₀` while swapping `evenSpinor16L ↔ oddSpinor16R`;
2. Imposed `P_orb = s₀ ⊗ Γ_χ` staggered open-interval 1D Witten-de Rham complex
   `C⁰([0, N]) → C¹([0, N])` (`χ = +1`) and its full `48`-sector Hermitian chiral orbifold
   Hamiltonian `H_orb = orbifoldFullHam lam` paired with chirality `Γ_χ = orbifoldChirality`:
   exact adjointness `⟨D_orb f, g⟩ = ⟨f, D_orb† g⟩`, exact symmetry `⟨H_orb ψ, φ⟩ = ⟨ψ, H_orb φ⟩`,
   exact anticommutation `{H_orb, Γ_χ} = 0`, exact kernel characterization
   `H_orb (ψ_L, ψ_R) = 0 ↔ (∀ c a y, ψ_L c a y = ψ_L c a 0 * lam ^ y) ∧ ψ_R = 0` (`48`-dimensional
   pure `+1`-chiral zero-mode subspace parameterized by `Fin 3 × evenSpinor16L` with literal `0`
   `-1`-chiral mirror modes), exact `N`-independent massive KK gap lower bound
   `‖D_orb† g‖² ≥ (1 - lam)² ‖g‖²` and `E² ≥ (1 - lam)²` for every nonzero eigenvalue of `H_orb`,
   and exact syntactic `orbifoldZeroProfile` exponential brane-trapping bounds (`> 91%` at `y = 0`,
   `> 99.19%` on `y ∈ {0, 1}` for all `N ≥ 2`, and `< 10⁻¹²` at `y = 12` for `lam = 3 / 10`).

Does not prove: Full curved branching 5D hyperbolic bulk-graph dynamics outside `v₀^⊥` beyond the
1D transverse orbifold layer stack, unitary split-step walk `U_orb` / periodic Kaplan `U_DW`
numerical diagonalization, non-perturbative 4D lattice chiral gauge coupling (SMG/overlap
regularization), or breaking of the `S₃` 3-generation mass degeneracy.
-/
theorem thm_cobs_chiral_33343_orbifold_48_weyl_zero_modes_and_brane_trapping :
    -- (1) Geometric compatibility prerequisite on c₀ ∈ v₀^⊥: [s₀, Γ_χ] = 0, φ(s₀) = 1, vs s₄ flip
    ((gram6 (simpleRoot5 0) baseCell5 = 0 ∧
      (coxeter33343Gen 0).mulVec baseCell5 = baseCell5 ∧
      s3Gen 0 = 1) ∧
     ((Finset.univ.filter fun a : Fin 32 =>
         gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 0).card = 16 ∧
      (Finset.univ.filter fun a : Fin 32 =>
         gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 2).card = 8 ∧
      (Finset.univ.filter fun a : Fin 32 =>
         gram6 (simpleRoot5 0) (orthoplexFacet32 a) = -2).card = 8) ∧
     (∀ a : Fin 32,
       gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 0 →
         (coxeter33343Gen 0).mulVec (orthoplexFacet32 a) = orthoplexFacet32 a) ∧
     (∀ a : Fin 32,
       (coxeter33343Gen 0).mulVec (orthoplexFacet32 a) = orthoplexFacet32 (wb5BitAction 0 a) ∧
       wb5BitAction 0 (wb5BitAction 0 a) = a ∧
       gram6 (simpleRoot5 0) (orthoplexFacet32 (wb5BitAction 0 a)) =
         -gram6 (simpleRoot5 0) (orthoplexFacet32 a) ∧
       (gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 2 ↔
         gram6 (simpleRoot5 0) (orthoplexFacet32 (wb5BitAction 0 a)) = -2) ∧
       (a ∈ evenSpinor16L ↔ wb5BitAction 0 a ∈ evenSpinor16L) ∧
       (a ∈ oddSpinor16R ↔ wb5BitAction 0 a ∈ oddSpinor16R)) ∧
     ((evenSpinor16L.filter fun a =>
         gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 0).card = 8 ∧
      (evenSpinor16L.filter fun a =>
         gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 2).card = 4 ∧
      (evenSpinor16L.filter fun a =>
         gram6 (simpleRoot5 0) (orthoplexFacet32 a) = -2).card = 4 ∧
      (evenSpinor16L.filter fun a =>
         gram6 (simpleRoot5 0) (orthoplexFacet32 a) ≠ 0).card = 8 ∧
      (oddSpinor16R.filter fun a =>
         gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 0).card = 8 ∧
      (oddSpinor16R.filter fun a =>
         gram6 (simpleRoot5 0) (orthoplexFacet32 a) = 2).card = 4 ∧
      (oddSpinor16R.filter fun a =>
         gram6 (simpleRoot5 0) (orthoplexFacet32 a) = -2).card = 4 ∧
      (oddSpinor16R.filter fun a =>
         gram6 (simpleRoot5 0) (orthoplexFacet32 a) ≠ 0).card = 8) ∧
     ((coxeter33343Gen 4).mulVec (simpleRoot5 0) = simpleRoot5 0 ∧
      ∀ a : Fin 32,
        (a ∈ evenSpinor16L ↔ wb5BitAction 4 a ∈ oddSpinor16R) ∧
        (a ∈ oddSpinor16R ↔ wb5BitAction 4 a ∈ evenSpinor16L))) ∧
    -- (2) Imposed P_orb = s₀ ⊗ Γ_χ staggered 48-sector Hermitian H_orb, 0 mirrors, KK gap, & trapping
    ((∀ (N : ℕ) (lam : ℝ) (f : Fin (N + 1) → ℝ) (g : Fin N → ℝ),
       ∑ y : Fin N, orbifoldForwardDiff lam f y * g y =
         ∑ y : Fin (N + 1), f y * orbifoldAdjointDiff lam g y) ∧
     (∀ (N : ℕ) (lam : ℝ) (ψ φ : OrbifoldFullState N),
       orbifoldFullInner (orbifoldFullHam lam ψ) φ =
         orbifoldFullInner ψ (orbifoldFullHam lam φ)) ∧
     (∀ (N : ℕ) (lam : ℝ) (ψ : OrbifoldFullState N),
       orbifoldFullHam lam (orbifoldChirality ψ) =
         -orbifoldChirality (orbifoldFullHam lam ψ)) ∧
     (∀ (N : ℕ) (lam : ℝ) (ψ : OrbifoldFullState N),
       orbifoldFullHam lam ψ = 0 ↔
         (∀ c a y, ψ.1 c a y = ψ.1 c a 0 * lam ^ y.val) ∧ ψ.2 = 0) ∧
     (∀ (N : ℕ) (lam : ℝ) (ψ : OrbifoldFullState N),
       orbifoldFullHam lam ψ = 0 → orbifoldChirality ψ = ψ) ∧
     (∀ (N : ℕ) (lam : ℝ),
       1 ≤ N → 0 < lam → lam < 1 →
       (∀ y : Fin N, orbifoldForwardDiff lam (orbifoldZeroProfile lam) y = 0) ∧
       (∀ y : Fin (N + 1), 0 < orbifoldZeroProfile lam y) ∧
       orbifoldZeroProfile (N := N) lam ≠ 0 ∧
       (∀ f : Fin (N + 1) → ℝ,
         (∀ y : Fin N, orbifoldForwardDiff lam f y = 0) ↔
           ∀ y : Fin (N + 1), f y = f 0 * lam ^ y.val)) ∧
     (evenSpinor16L.card = 16 ∧
      oddSpinor16R.card = 16 ∧
      Fintype.card (Fin 3 × evenSpinor16L) = 48) ∧
     (∀ (N : ℕ) (lam : ℝ) (g : Fin N → ℝ),
       (∀ y : Fin (N + 1), orbifoldAdjointDiff lam g y = 0) →
         ∀ y : Fin N, g y = 0) ∧
     (∀ (N : ℕ) (lam : ℝ) (g : Fin N → ℝ),
       0 < lam → lam < 1 →
       (1 - lam) ^ 2 * (∑ y : Fin N, g y ^ 2) ≤
         ∑ y : Fin (N + 1), orbifoldAdjointDiff lam g y ^ 2) ∧
     (∀ (N : ℕ) (lam E : ℝ) (ψ : OrbifoldFullState N),
       0 < lam → lam < 1 → E ≠ 0 → ψ ≠ 0 →
       orbifoldFullHam lam ψ = (fun c a y => E * ψ.1 c a y, fun c b y => E * ψ.2 c b y) →
       (1 - lam) ^ 2 ≤ E ^ 2) ∧
     (∀ (N : ℕ) (lam : ℝ), 0 < lam → lam < 1 →
       orbifoldNormSq lam N = (1 - lam ^ (2 * (N + 1))) / (1 - lam ^ 2) ∧
       1 ≤ orbifoldNormSq lam N ∧
       orbifoldNormSq lam N < 1 / (1 - lam ^ 2)) ∧
     (∀ (N : ℕ) (hN : 2 ≤ N),
       (91 : ℝ) / 100 <
         (orbifoldZeroProfile ((3 : ℝ) / 10) (⟨0, by omega⟩ : Fin (N + 1))) ^ 2 /
           orbifoldNormSq ((3 : ℝ) / 10) N ∧
       (9919 : ℝ) / 10000 <
         ((orbifoldZeroProfile ((3 : ℝ) / 10) (⟨0, by omega⟩ : Fin (N + 1))) ^ 2 +
          (orbifoldZeroProfile ((3 : ℝ) / 10) (⟨1, by omega⟩ : Fin (N + 1))) ^ 2) /
           orbifoldNormSq ((3 : ℝ) / 10) N) ∧
     ((orbifoldZeroProfile ((3 : ℝ) / 10) (⟨12, by omega⟩ : Fin (12 + 1))) ^ 2 /
        orbifoldNormSq ((3 : ℝ) / 10) 12 < (10 : ℝ) ^ (-12 : ℤ))) := by
  have hCard16L : evenSpinor16L.card = 16 := by decide
  have hCard16R : oddSpinor16R.card = 16 := by decide
  have hCard48 : Fintype.card (Fin 3 × evenSpinor16L) = 48 := by
    rw [Fintype.card_prod, Fintype.card_fin, Fintype.card_coe, hCard16L]
  refine ⟨s0_orbifold_facet_split_on_c0,
    ⟨fun N lam f g => orbifold_adjoint_inner_product lam f g,
      orbifold_full_ham_properties.1,
      orbifold_full_ham_properties.2.1,
      orbifold_full_ham_properties.2.2.1,
      orbifold_full_ham_properties.2.2.2.1,
      ?_,
      ⟨hCard16L, hCard16R, hCard48⟩,
      fun N lam g hKer => orbifold_adjoint_kernel_trivial lam g hKer,
      fun N lam g hPos hLt => orbifold_adjoint_kk_gap_lower_bound lam g hPos hLt,
      orbifold_full_ham_properties.2.2.2.2,
      orbifold_brane_trapping_bounds.1,
      orbifold_brane_trapping_bounds.2.1,
      orbifold_brane_trapping_bounds.2.2⟩⟩
  intro N lam _ hPos _
  have hProfZero : ∀ y : Fin N, orbifoldForwardDiff lam (orbifoldZeroProfile lam) y = 0 := by
    rw [orbifold_forward_kernel_iff]
    intro y
    simp [orbifoldZeroProfile]
  have hProfPos : ∀ y : Fin (N + 1), 0 < orbifoldZeroProfile lam y := fun y =>
    pow_pos hPos y.val
  have hProfNe : orbifoldZeroProfile (N := N) lam ≠ 0 := by
    intro h0
    have hVal : orbifoldZeroProfile (N := N) lam (0 : Fin (N + 1)) = 0 := congrFun h0 0
    simp [orbifoldZeroProfile] at hVal
  exact ⟨hProfZero, hProfPos, hProfNe, fun f => orbifold_forward_kernel_iff lam f⟩

/-! ## Section 2: Exact `K × K` Golden-Ratio Clockwork Spectrum, Dynkin `SO(10)` Betas, and Warped Prefactor Asymptotic-Freedom Wiggle Theorem -/

/-- Discrete clockwork quadratic potential `∑_{j=0}^{K-2} (v_j - q v_{j+1})²` across `K` shells. -/
def clockworkEnergy (q : ℝ) {K : ℕ} (v : Fin K → ℝ) : ℝ :=
  ∑ j : Fin (K - 1), (v ⟨j.val, by omega⟩ - q * v ⟨j.val + 1, by omega⟩) ^ 2

/-- Single nearest-neighbor clockwork difference covector `e_j - q e_{j+1}` on `ℝ^K`. -/
def clockworkStepVec (q : ℝ) {K : ℕ} (j : Fin (K - 1)) : Fin K → ℝ :=
  fun i => if i.val = j.val then 1 else if i.val = j.val + 1 then -q else 0

/-- Exact symmetric `K × K` clockwork mass-squared matrix `M_CW² = ∑_{j=0}^{K-2} w_j w_jᵀ`
    satisfying `vᵀ M_CW² v = clockworkEnergy q v`. -/
def clockworkMassMat (q : ℝ) (K : ℕ) : Matrix (Fin K) (Fin K) ℝ :=
  Matrix.of fun r c =>
    ∑ j : Fin (K - 1), clockworkStepVec q j r * clockworkStepVec q j c

/-- Unnormalized discrete clockwork zero mode `v₀(j) = q^{-j}` on `Fin K`. -/
def clockworkZeroMode (q : ℝ) (K : ℕ) (j : Fin K) : ℝ :=
  q ^ (-(j.val : ℤ))

/-- Squared zero-mode norm `N₀² = ‖v₀‖² = ∑_{j=0}^{K-1} (q^{-j})²`.
    Convention note: `N₀ := ‖v₀‖ = √(clockworkNormSq q K) = (N₀^{KR})⁻¹` is the reciprocal of the
    normalized Kaplan-Rattazzi prefactor `N₀^{KR} = 1 / ‖v₀‖`, so the effective IR decay constant
    boost is `f_eff / f_UV = 1 / (v₀(K - 1) / N₀) = N₀ * q^{K - 1} = q^{K - 1} / N₀^{KR}`. -/
def clockworkNormSq (q : ℝ) (K : ℕ) : ℝ :=
  ∑ j : Fin K, (q ^ (-(j.val : ℤ))) ^ 2

/-- Exact 4D 1-loop `SO(10)` gauge beta coefficient derived from Dynkin indices
    `C₂(45) = 8`, `T(16) = 2`, `T(10) = 1`, `T(126) = 35`, `T(210) = 56`:
    `b₄ = -(11/3) C₂(45) + (2/3) n_gen T(16) + (1/3) n_{10ℂ} T(10) + (1/3) n_{126ℂ} T(126)
          + (1/6) n_{210ℝ} T(210) + (1/3) n_{210ℂ} T(210)`. -/
def so10OneLoopBeta4D (nGen n10C n126C n210R n210C : ℕ) : ℚ :=
  -(11 : ℚ) / 3 * 8 + (2 : ℚ) / 3 * (nGen : ℚ) * 2 +
    (1 : ℚ) / 3 * (n10C : ℚ) * 1 + (1 : ℚ) / 3 * (n126C : ℚ) * 35 +
    (1 : ℚ) / 6 * (n210R : ℚ) * 56 + (1 : ℚ) / 3 * (n210C : ℚ) * 56

/-- Exact 5D RS1 1-loop `SO(10)` gauge beta coefficient (replacing the 4D gauge loop factor `-11/3`
    with the 5D orbifold vector-plus-`A₅` coefficient `-7/2` while retaining the same Dynkin
    indices `C₂(45) = 8`, `T(16) = 2`, `T(10) = 1`, `T(126) = 35`, `T(210) = 56`). -/
def so10OneLoopBeta5DRS1 (nGen n10C n126C n210R n210C : ℕ) : ℚ :=
  -(7 : ℚ) / 2 * 8 + (2 : ℚ) / 3 * (nGen : ℚ) * 2 +
    (1 : ℚ) / 3 * (n10C : ℚ) * 1 + (1 : ℚ) / 3 * (n126C : ℚ) * 35 +
    (1 : ℚ) / 6 * (n210R : ℚ) * 56 + (1 : ℚ) / 3 * (n210C : ℚ) * 56

/-- 1-loop 5D warped-bulk running BPST gauge-instanton action
    `S_UV(steps) = S_IR - b_GUT * steps * ln q` (`steps = K - 1 - j`). -/
def bulkRunningInstantonAction (sIR bGUT q : ℝ) (steps : ℕ) : ℝ :=
  sIR - bGUT * (steps : ℝ) * Real.log q

/-- Clockwork harmonic curvature-to-IR wiggle ratio with explicit dimensional prefactor scaling
    `Λ_j⁴ / Λ_IR⁴ = q^{dPref · steps} e^{-(S_UV - S_IR)}`:
    `R_wiggle(dPref) = e^{-(S_UV - S_IR)} q^{(dPref + 2) steps}`
    (`dPref = 0` for the equal-prefactor ansatz `Λ_j⁴ = Λ_IR⁴`, `dPref = 4` for the warped 5D local
    instanton measure `(μ_j / μ_IR)⁴ = q^{4 · steps}`). -/
def clockworkWiggleRatio (dPref sUV sIR q : ℝ) (steps : ℕ) : ℝ :=
  Real.exp (-(sUV - sIR)) * q ^ ((dPref + 2) * (steps : ℝ))

private lemma clockworkStepVec_dot (q : ℝ) {K : ℕ} (j : Fin (K - 1)) (v : Fin K → ℝ) :
    ∑ i : Fin K, clockworkStepVec q j i * v i =
      v ⟨j.val, by omega⟩ - q * v ⟨j.val + 1, by omega⟩ := by
  let i0 : Fin K := ⟨j.val, by omega⟩
  let i1 : Fin K := ⟨j.val + 1, by omega⟩
  have hNe : i0 ≠ i1 := by
    intro h
    have hVal := congrArg Fin.val h
    dsimp only [i0, i1] at hVal
    omega
  have hSplit :
      ∑ i : Fin K, clockworkStepVec q j i * v i =
        (∑ i : Fin K, if i = i0 then v i else 0) +
        (∑ i : Fin K, if i = i1 then (-q) * v i else 0) := by
    rw [← Finset.sum_add_distrib]
    apply Finset.sum_congr rfl
    intro i _
    unfold clockworkStepVec
    by_cases h0 : i = i0
    · subst h0
      have hV0 : i0.val = j.val := rfl
      simp only [hV0, ↓reduceIte, one_mul, hNe, add_zero]
    · have hV0 : i.val ≠ j.val := fun h => h0 (Fin.ext h)
      by_cases h1 : i = i1
      · subst h1
        have hV1 : i1.val = j.val + 1 := rfl
        have hNeVal : j.val + 1 ≠ j.val := by omega
        simp only [hV1, hNeVal, ↓reduceIte, h0, zero_add]
      · have hV1 : i.val ≠ j.val + 1 := fun h => h1 (Fin.ext h)
        simp only [hV0, hV1, ↓reduceIte, h0, h1, zero_mul, add_zero]
  rw [hSplit, Finset.sum_ite_eq', Finset.sum_ite_eq']
  simp only [Finset.mem_univ, ↓reduceIte, i0, i1]
  ring

private lemma clockwork_quadratic_form_and_kernel :
    (∀ (K : ℕ) (q : ℝ),
      (clockworkMassMat q K)ᵀ = clockworkMassMat q K ∧
      (∀ v : Fin K → ℝ, v ⬝ᵥ (clockworkMassMat q K).mulVec v = clockworkEnergy q v) ∧
      (∀ v : Fin K → ℝ, 0 ≤ clockworkEnergy q v)) ∧
    (∀ (K : ℕ) (q : ℝ) (hK : 2 ≤ K), 1 < q →
      (clockworkMassMat q K).mulVec (clockworkZeroMode q K) = 0 ∧
      clockworkZeroMode q K ≠ 0 ∧
      (∀ v : Fin K → ℝ,
        clockworkEnergy q v = 0 ↔
          ∀ j : Fin K, v j = v ⟨0, by omega⟩ * q ^ (-(j.val : ℤ))) ∧
      (∀ v : Fin K → ℝ,
        (clockworkMassMat q K).mulVec v = 0 ↔
          ∀ j : Fin K, v j = v ⟨0, by omega⟩ * q ^ (-(j.val : ℤ)))) := by
  have hQuad : ∀ (K : ℕ) (q : ℝ),
      (clockworkMassMat q K)ᵀ = clockworkMassMat q K ∧
      (∀ v : Fin K → ℝ, v ⬝ᵥ (clockworkMassMat q K).mulVec v = clockworkEnergy q v) ∧
      (∀ v : Fin K → ℝ, 0 ≤ clockworkEnergy q v) := by
    intro K q
    refine ⟨?_, ?_, fun v => Finset.sum_nonneg (fun j _ => sq_nonneg _)⟩
    · ext r c
      simp only [Matrix.transpose_apply, clockworkMassMat, Matrix.of_apply]
      apply Finset.sum_congr rfl
      intro j _
      ring
    · intro v
      calc
        v ⬝ᵥ (clockworkMassMat q K).mulVec v
            = ∑ r : Fin K, ∑ c : Fin K, ∑ j : Fin (K - 1),
                (clockworkStepVec q j r * v r) * (clockworkStepVec q j c * v c) := by
              simp only [dotProduct, Matrix.mulVec, clockworkMassMat, Matrix.of_apply,
                Finset.mul_sum, Finset.sum_mul]
              apply Finset.sum_congr rfl
              intro r _
              apply Finset.sum_congr rfl
              intro c _
              apply Finset.sum_congr rfl
              intro j _
              ring
        _ = ∑ j : Fin (K - 1),
              (∑ r : Fin K, clockworkStepVec q j r * v r) *
              (∑ c : Fin K, clockworkStepVec q j c * v c) := by
              rw [Finset.sum_comm]
              conv_lhs =>
                arg 2; ext c
                rw [Finset.sum_comm]
              rw [Finset.sum_comm]
              apply Finset.sum_congr rfl
              intro j _
              rw [Finset.sum_mul]
              apply Finset.sum_congr rfl
              intro r _
              rw [Finset.mul_sum]
              apply Finset.sum_congr rfl
              intro c _
              ring
        _ = clockworkEnergy q v := by
              unfold clockworkEnergy
              apply Finset.sum_congr rfl
              intro j _
              rw [clockworkStepVec_dot q j v, sq]
  refine ⟨hQuad, ?_⟩
  intro K q hK hq
  have hqNe : q ≠ 0 := ne_of_gt (by linarith)
  have hStepZero : ∀ j : Fin (K - 1),
      ∑ c : Fin K, clockworkStepVec q j c * clockworkZeroMode q K c = 0 := by
    intro j
    rw [clockworkStepVec_dot q j (clockworkZeroMode q K)]
    unfold clockworkZeroMode
    have hZ : -(((j.val + 1 : ℕ) : ℤ)) = -(j.val : ℤ) + (-1 : ℤ) := by omega
    rw [hZ, zpow_add₀ hqNe, zpow_neg_one]
    field_simp [hqNe]
    ring
  have hMulZero : (clockworkMassMat q K).mulVec (clockworkZeroMode q K) = 0 := by
    ext r
    simp only [Matrix.mulVec, dotProduct, clockworkMassMat, Matrix.of_apply, Pi.zero_apply,
      Finset.sum_mul]
    rw [Finset.sum_comm]
    apply Finset.sum_eq_zero
    intro j _
    calc
      ∑ c : Fin K, clockworkStepVec q j r * clockworkStepVec q j c * clockworkZeroMode q K c
          = clockworkStepVec q j r *
              ∑ c : Fin K, clockworkStepVec q j c * clockworkZeroMode q K c := by
            rw [Finset.mul_sum]
            apply Finset.sum_congr rfl
            intro c _
            ring
      _ = 0 := by rw [hStepZero j, mul_zero]
  have hZeroNe : clockworkZeroMode q K ≠ 0 := by
    intro h0
    have hAt0 : clockworkZeroMode q K ⟨0, by omega⟩ = 0 := congrFun h0 ⟨0, by omega⟩
    simp [clockworkZeroMode] at hAt0
  have hKerIff : ∀ v : Fin K → ℝ,
      clockworkEnergy q v = 0 ↔
        ∀ j : Fin K, v j = v ⟨0, by omega⟩ * q ^ (-(j.val : ℤ)) := by
    intro v
    constructor
    · intro hE
      unfold clockworkEnergy at hE
      rw [Finset.sum_eq_zero_iff_of_nonneg (fun j _ => sq_nonneg _)] at hE
      have hRec : ∀ m : ℕ, ∀ hm : m < K,
          v ⟨m, hm⟩ = v ⟨0, by omega⟩ * q ^ (-(m : ℤ)) := by
        intro m
        induction m with
        | zero =>
            intro hm
            simp
        | succ m ih =>
            intro hm
            have hm1 : m < K - 1 := by omega
            have hSq := hE ⟨m, hm1⟩ (Finset.mem_univ _)
            have hSub : v ⟨m, by omega⟩ - q * v ⟨m + 1, hm⟩ = 0 := sq_eq_zero_iff.mp hSq
            have hPrev := ih (by omega)
            have hEq : q * v ⟨m + 1, hm⟩ = v ⟨0, by omega⟩ * q ^ (-(m : ℤ)) := by
              linarith
            have hZ : -(((m + 1 : ℕ) : ℤ)) = -(m : ℤ) + (-1 : ℤ) := by omega
            rw [hZ, zpow_add₀ hqNe, zpow_neg_one]
            apply mul_left_cancel₀ hqNe
            rw [hEq]
            field_simp [hqNe]
      intro j
      exact hRec j.val j.isLt
    · intro hV
      unfold clockworkEnergy
      apply Finset.sum_eq_zero
      intro j _
      rw [hV ⟨j.val, by omega⟩, hV ⟨j.val + 1, by omega⟩]
      have hZ : -(((j.val + 1 : ℕ) : ℤ)) = -(j.val : ℤ) + (-1 : ℤ) := by omega
      rw [hZ, zpow_add₀ hqNe, zpow_neg_one]
      have hDiff :
          v ⟨0, by omega⟩ * q ^ (-(j.val : ℤ)) -
            q * (v ⟨0, by omega⟩ * (q ^ (-(j.val : ℤ)) * q⁻¹)) = 0 := by
        field_simp [hqNe]
        ring
      rw [hDiff]
      ring
  have hMatKerIff : ∀ v : Fin K → ℝ,
      (clockworkMassMat q K).mulVec v = 0 ↔
        ∀ j : Fin K, v j = v ⟨0, by omega⟩ * q ^ (-(j.val : ℤ)) := by
    intro v
    constructor
    · intro hMv
      have hE : clockworkEnergy q v = 0 := by
        rw [← (hQuad K q).2.1 v, hMv, dotProduct_zero]
      exact (hKerIff v).mp hE
    · intro hProf
      have hEqSmul : v = v ⟨0, by omega⟩ • clockworkZeroMode q K := by
        ext j
        exact hProf j
      rw [hEqSmul, Matrix.mulVec_smul, hMulZero, smul_zero]
  exact ⟨hMulZero, hZeroNe, hKerIff, hMatKerIff⟩

private lemma clockwork_kaplan_rattazzi_norm_sq :
    (∀ (K : ℕ) (q : ℝ) (hK : 1 ≤ K), 1 < q →
      clockworkNormSq q K = (q ^ 2 - q ^ (-(2 * ((K - 1 : ℕ) : ℤ)))) / (q ^ 2 - 1) ∧
      clockworkNormSq q K < q ^ 2 / (q ^ 2 - 1) ∧
      1 / (clockworkZeroMode q K ⟨K - 1, by omega⟩ / Real.sqrt (clockworkNormSq q K)) =
        Real.sqrt (clockworkNormSq q K) * q ^ (K - 1)) ∧
    (∀ (K : ℕ) (q : ℝ), 2 ≤ K → 1 < q →
      1 < clockworkNormSq q K) := by
  have hClosed : ∀ (K : ℕ) (q : ℝ), 1 ≤ K → 1 < q →
      clockworkNormSq q K = (q ^ 2 - q ^ (-(2 * ((K - 1 : ℕ) : ℤ)))) / (q ^ 2 - 1) := by
    intro K q hK hq
    have hqPos : 0 < q := by linarith
    have hqNe : q ≠ 0 := ne_of_gt hqPos
    have hDenPos : 0 < q ^ 2 - 1 := by nlinarith
    have hDenNe : q ^ 2 - 1 ≠ 0 := ne_of_gt hDenPos
    obtain ⟨m, rfl⟩ := Nat.exists_eq_add_of_le' hK
    clear hK
    induction m with
    | zero =>
        unfold clockworkNormSq
        rw [Fin.sum_univ_succ]
        simp only [zero_add, Fin.val_zero, Nat.cast_zero, neg_zero, zpow_zero, one_pow,
          Finset.univ_eq_empty, Finset.sum_empty, add_zero, Nat.sub_self, mul_zero]
        field_simp [hDenNe]
    | succ m ih =>
        have hStep : m + 1 + 1 - 1 = m + 1 := by omega
        unfold clockworkNormSq at ih ⊢
        rw [Fin.sum_univ_castSucc]
        have hCast :
            (∑ j : Fin (m + 1), (q ^ (-(j.castSucc.val : ℤ))) ^ 2) =
              ∑ j : Fin (m + 1), (q ^ (-(j.val : ℤ))) ^ 2 := by
          apply Finset.sum_congr rfl
          intro j _
          rfl
        rw [hCast, ih]
        have hLastSq : (q ^ (-((Fin.last (m + 1)).val : ℤ))) ^ 2 =
            q ^ (-(2 * ((m + 1 : ℕ) : ℤ))) := by
          simp only [Fin.val_last]
          rw [sq, ← zpow_add₀ hqNe]
          congr 1
          omega
        have hShift :
            q ^ (-(2 * ((m + 1 - 1 : ℕ) : ℤ))) =
              q ^ 2 * q ^ (-(2 * ((m + 1 : ℕ) : ℤ))) := by
          rw [← zpow_natCast q 2, ← zpow_add₀ hqNe]
          congr 1
          omega
        rw [hLastSq, hStep, hShift]
        field_simp [hDenNe]
        ring
  refine ⟨?_, ?_⟩
  · intro K q hK hq
    have hEq := hClosed K q hK hq
    have hDenPos : 0 < q ^ 2 - 1 := by nlinarith
    have hPowPos : 0 < q ^ (-(2 * ((K - 1 : ℕ) : ℤ))) := zpow_pos (by linarith) _
    have hNormPos : 0 < clockworkNormSq q K := by
      unfold clockworkNormSq
      have h0 : (⟨0, by omega⟩ : Fin K) ∈ Finset.univ := Finset.mem_univ _
      have hLe : (q ^ (-((0 : ℕ) : ℤ))) ^ 2 ≤ ∑ j : Fin K, (q ^ (-(j.val : ℤ))) ^ 2 :=
        Finset.single_le_sum (f := fun j : Fin K => (q ^ (-(j.val : ℤ))) ^ 2)
          (fun j _ => sq_nonneg _) h0
      simp only [Nat.cast_zero, neg_zero, zpow_zero, one_pow] at hLe
      linarith
    have hSqrtNe : Real.sqrt (clockworkNormSq q K) ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr hNormPos)
    have hBoost :
        1 / (clockworkZeroMode q K ⟨K - 1, by omega⟩ / Real.sqrt (clockworkNormSq q K)) =
          Real.sqrt (clockworkNormSq q K) * q ^ (K - 1) := by
      unfold clockworkZeroMode
      have hPowNe : q ^ (K - 1) ≠ 0 := pow_ne_zero _ (by linarith)
      rw [zpow_neg, zpow_natCast]
      field_simp [hSqrtNe, hPowNe]
    refine ⟨hEq, ?_, hBoost⟩
    rw [hEq]
    exact div_lt_div_of_pos_right (by linarith) hDenPos
  · intro K q hK hq
    unfold clockworkNormSq
    have hNe : (⟨0, by omega⟩ : Fin K) ≠ ⟨1, by omega⟩ := by
      intro h; have := congrArg Fin.val h; dsimp at this; omega
    have hSub : ({⟨0, by omega⟩, ⟨1, by omega⟩} : Finset (Fin K)) ⊆ Finset.univ :=
      Finset.subset_univ _
    have hLe :
        ((q ^ (-((0 : ℕ) : ℤ))) ^ 2 + (q ^ (-((1 : ℕ) : ℤ))) ^ 2) ≤
          ∑ j : Fin K, (q ^ (-(j.val : ℤ))) ^ 2 := by
      have hPair :
          ∑ j ∈ ({⟨0, by omega⟩, ⟨1, by omega⟩} : Finset (Fin K)), (q ^ (-(j.val : ℤ))) ^ 2 =
            (q ^ (-((0 : ℕ) : ℤ))) ^ 2 + (q ^ (-((1 : ℕ) : ℤ))) ^ 2 := by
        rw [Finset.sum_pair hNe]
      rw [← hPair]
      exact Finset.sum_le_sum_of_subset_of_nonneg hSub (fun j _ _ => sq_nonneg _)
    have hTerm1Pos : 0 < (q ^ (-((1 : ℕ) : ℤ))) ^ 2 := by
      have hqPos : 0 < q := by linarith
      have : 0 < q ^ (-((1 : ℕ) : ℤ)) := zpow_pos hqPos _
      positivity
    simp only [Nat.cast_zero, neg_zero, zpow_zero, one_pow] at hLe
    linarith

private lemma golden_clockwork_k7_bounds :
    (goldenRatio ^ 12 = 144 * goldenRatio + 89 ∧
     (32199 : ℝ) / 100 < goldenRatio ^ 12 ∧
     goldenRatio ^ 12 < (322 : ℝ)) ∧
    ((321 : ℝ) < goldenRatio ^ 12 ∧
     goldenRatio ^ 12 < (323 : ℝ) ∧
     (108 : ℝ) / 100 < Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) ∧
     Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) < (109 : ℝ) / 100 ∧
     (12 : ℝ) / 10 <
       Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) * goldenRatio ^ 12 *
         wgcAxionDecayRatio ((4513 : ℝ) / 100) ∧
     (114 : ℝ) / 100 <
       Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) * goldenRatio ^ 12 / 305) := by
  have hFose := thm_fose_integer_gl6z_33343_golden_warp_and_index_one_3434_embedding.2.1
  have hPhiSq : goldenRatio ^ 2 = goldenRatio + 1 := hFose.1
  have hPhi10 : goldenRatio ^ 10 = 55 * goldenRatio + 34 := hFose.2.2.2.2.1
  have hPhi12 : goldenRatio ^ 12 = 144 * goldenRatio + 89 := by
    calc
      goldenRatio ^ 12 = goldenRatio ^ 10 * goldenRatio ^ 2 := by ring
      _ = (55 * goldenRatio + 34) * (goldenRatio + 1) := by rw [hPhi10, hPhiSq]
      _ = 55 * goldenRatio ^ 2 + 89 * goldenRatio + 34 := by ring
      _ = 55 * (goldenRatio + 1) + 89 * goldenRatio + 34 := by rw [hPhiSq]
      _ = 144 * goldenRatio + 89 := by ring
  have hSq5 : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hSqrt5Pos : 0 ≤ Real.sqrt 5 := Real.sqrt_nonneg 5
  have hSqrt5Lo : (2236067 : ℝ) / 1000000 < Real.sqrt 5 := by
    nlinarith only [hSq5, hSqrt5Pos]
  have hSqrt5Hi : Real.sqrt 5 < (2236068 : ℝ) / 1000000 := by
    nlinarith only [hSq5, hSqrt5Pos]
  have hPhiLo : (16180335 : ℝ) / 10000000 < goldenRatio := by
    unfold goldenRatio; linarith only [hSqrt5Lo]
  have hPhiHi : goldenRatio < (16180340 : ℝ) / 10000000 := by
    unfold goldenRatio; linarith only [hSqrt5Hi]
  have hPhi12ExactLo : (32199 : ℝ) / 100 < goldenRatio ^ 12 := by
    linarith only [hPhi12, hPhiLo]
  have hPhi12ExactHi : goldenRatio ^ 12 < (322 : ℝ) := by
    have hForm : goldenRatio ^ 12 = 161 + 72 * Real.sqrt 5 := by
      rw [hPhi12]; unfold goldenRatio; ring
    have h72 : 72 * Real.sqrt 5 < 161 := by nlinarith only [hSq5, hSqrt5Pos]
    linarith only [hForm, h72]
  have hPhi2Gt1 : 1 < goldenRatio ^ 2 := by linarith only [hFose.2.2.1]
  have hKR := clockwork_kaplan_rattazzi_norm_sq.1 7 (goldenRatio ^ 2) (by omega) hPhi2Gt1
  have hNormEq := hKR.1
  have hQ2 : (goldenRatio ^ 2) ^ 2 = 3 * goldenRatio + 2 := by
    calc
      (goldenRatio ^ 2) ^ 2 = (goldenRatio + 1) ^ 2 := by rw [hPhiSq]
      _ = goldenRatio ^ 2 + 2 * goldenRatio + 1 := by ring
      _ = (goldenRatio + 1) + 2 * goldenRatio + 1 := by rw [hPhiSq]
      _ = 3 * goldenRatio + 2 := by ring
  have hQ2Lo : (68541 : ℝ) / 10000 < (goldenRatio ^ 2) ^ 2 := by
    linarith only [hQ2, hPhiLo]
  have hQ2Hi : (goldenRatio ^ 2) ^ 2 < (68542 : ℝ) / 10000 := by
    linarith only [hQ2, hPhiHi]
  have hDenPos : 0 < (goldenRatio ^ 2) ^ 2 - 1 := by linarith only [hQ2Lo]
  have hTailLt : (goldenRatio ^ 2) ^ (-(2 * ((7 - 1 : ℕ) : ℤ))) < (1 : ℝ) / 10000 := by
    have hInv : (goldenRatio ^ 2) ^ (-(2 * ((7 - 1 : ℕ) : ℤ))) =
        ((goldenRatio ^ 12) ^ 2)⁻¹ := by
      have hZ : -(2 * ((7 - 1 : ℕ) : ℤ)) = -((12 : ℕ) : ℤ) := by norm_num
      rw [hZ, zpow_neg, zpow_natCast]
      congr 1
      ring
    rw [hInv, inv_lt_comm₀ (by positivity) (by norm_num : (0 : ℝ) < 1 / 10000)]
    nlinarith only [hPhi12ExactLo]
  have hNormLo : (1170 : ℝ) / 1000 < clockworkNormSq (goldenRatio ^ 2) 7 := by
    rw [hNormEq, lt_div_iff₀ hDenPos]
    linarith only [hQ2Hi, hTailLt]
  have hNormHi : clockworkNormSq (goldenRatio ^ 2) 7 < (1172 : ℝ) / 1000 := by
    have hFrac : (goldenRatio ^ 2) ^ 2 / ((goldenRatio ^ 2) ^ 2 - 1) < (1172 : ℝ) / 1000 := by
      rw [div_lt_iff₀ hDenPos, mul_sub, mul_one]
      linarith only [hQ2Lo]
    exact lt_trans hKR.2.1 hFrac
  have hNormNn : 0 ≤ clockworkNormSq (goldenRatio ^ 2) 7 := by linarith only [hNormLo]
  have hSqrtSq : Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) ^ 2 =
      clockworkNormSq (goldenRatio ^ 2) 7 := Real.sq_sqrt hNormNn
  have hSqrtNn : 0 ≤ Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) := Real.sqrt_nonneg _
  have hSqrt1081 : (1081 : ℝ) / 1000 < Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) := by
    nlinarith only [hSqrtSq, hNormLo, hSqrtNn]
  have hSqrtLo : (108 : ℝ) / 100 < Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) := by
    linarith only [hSqrt1081]
  have hSqrtHi : Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) < (109 : ℝ) / 100 := by
    nlinarith only [hSqrtSq, hNormHi, hSqrtNn]
  have hSmgn := thm_smgn_sequestering_shift_immunity_future_decay_and_wgc_clockwork.2.2.2.2.1
  have hSlo : (283 : ℝ) < bpstInstantonAction ((4513 : ℝ) / 100) := hSmgn.1
  have hShi : bpstInstantonAction ((4513 : ℝ) / 100) < (284 : ℝ) := hSmgn.2.1
  have hSPos : 0 < bpstInstantonAction ((4513 : ℝ) / 100) := by linarith only [hSlo]
  have hFeffWgc :
      (12 : ℝ) / 10 <
        Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) * goldenRatio ^ 12 *
          wgcAxionDecayRatio ((4513 : ℝ) / 100) := by
    unfold wgcAxionDecayRatio
    rw [mul_one_div, lt_div_iff₀ hSPos]
    have hProd : (348 : ℝ) < Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) * goldenRatio ^ 12 := by
      nlinarith only [hSqrt1081, hPhi12ExactLo]
    linarith only [hProd, hShi]
  have hFeff305 :
      (114 : ℝ) / 100 <
        Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) * goldenRatio ^ 12 / 305 := by
    rw [lt_div_iff₀ (by norm_num : (0 : ℝ) < 305)]
    nlinarith only [hSqrt1081, hPhi12ExactLo]
  exact ⟨⟨hPhi12, hPhi12ExactLo, hPhi12ExactHi⟩,
    ⟨by linarith only [hPhi12ExactLo], by linarith only [hPhi12ExactHi],
      hSqrtLo, hSqrtHi, hFeffWgc, hFeff305⟩⟩

private lemma so10_dynkin_beta_values :
    so10OneLoopBeta4D 3 1 0 0 0 = -25 ∧
    so10OneLoopBeta5DRS1 3 1 0 0 0 = -(71 : ℚ) / 3 ∧
    so10OneLoopBeta4D 3 1 1 1 0 = -4 ∧
    so10OneLoopBeta4D 3 1 1 0 1 = (16 : ℚ) / 3 ∧
    so10OneLoopBeta4D 3 1 2 0 1 = 17 := by
  unfold so10OneLoopBeta4D so10OneLoopBeta5DRS1
  norm_num

private lemma clockwork_asymptotic_freedom_and_wormhole_boundary :
    (so10OneLoopBeta4D 3 1 0 0 0 = -25 ∧
     so10OneLoopBeta5DRS1 3 1 0 0 0 = -(71 : ℚ) / 3 ∧
     so10OneLoopBeta4D 3 1 1 1 0 = -4 ∧
     so10OneLoopBeta4D 3 1 1 0 1 = (16 : ℚ) / 3 ∧
     so10OneLoopBeta4D 3 1 2 0 1 = 17) ∧
    (∀ (dPref sIR bGUT q : ℝ) (steps : ℕ), 0 < q →
      clockworkWiggleRatio dPref (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps =
        q ^ ((bGUT + dPref + 2) * (steps : ℝ))) ∧
    (∀ (dPref sIR bGUT q : ℝ) (steps : ℕ), 1 < q → 1 ≤ steps →
      (clockworkWiggleRatio dPref (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps < 1 ↔
        bGUT < -(dPref + 2)) ∧
      (1 < clockworkWiggleRatio dPref (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps ↔
        -(dPref + 2) < bGUT)) ∧
    (∀ sIR : ℝ,
      -- dPref = 0 (equal-prefactor ansatz): -25 (< 10^-50), -4 (< 1), +17 (> 10^40)
      clockworkWiggleRatio 0
        (bulkRunningInstantonAction sIR (so10OneLoopBeta4D 3 1 0 0 0 : ℝ) (goldenRatio ^ 2) 6)
        sIR (goldenRatio ^ 2) 6 < (10 : ℝ) ^ (-50 : ℤ) ∧
      clockworkWiggleRatio 0
        (bulkRunningInstantonAction sIR (so10OneLoopBeta4D 3 1 1 1 0 : ℝ) (goldenRatio ^ 2) 6)
        sIR (goldenRatio ^ 2) 6 < 1 ∧
      (10 : ℝ) ^ 40 <
        clockworkWiggleRatio 0
          (bulkRunningInstantonAction sIR (so10OneLoopBeta4D 3 1 2 0 1 : ℝ) (goldenRatio ^ 2) 6)
          sIR (goldenRatio ^ 2) 6 ∧
      -- dPref = 4 (warped 5D local instanton measure (mu_j / mu_IR)^4 = q^(4*steps), threshold b < -6)
      clockworkWiggleRatio 4
        (bulkRunningInstantonAction sIR (so10OneLoopBeta4D 3 1 0 0 0 : ℝ) (goldenRatio ^ 2) 6)
        sIR (goldenRatio ^ 2) 6 < (10 : ℝ) ^ (-45 : ℤ) ∧
      clockworkWiggleRatio 4
        (bulkRunningInstantonAction sIR (so10OneLoopBeta5DRS1 3 1 0 0 0 : ℝ) (goldenRatio ^ 2) 6)
        sIR (goldenRatio ^ 2) 6 < (10 : ℝ) ^ (-40 : ℤ) ∧
      1 < clockworkWiggleRatio 4
        (bulkRunningInstantonAction sIR (so10OneLoopBeta4D 3 1 1 1 0 : ℝ) (goldenRatio ^ 2) 6)
        sIR (goldenRatio ^ 2) 6) ∧
    (∀ (dPref sUV sIR q : ℝ) (steps : ℕ), 0 < q →
      (clockworkWiggleRatio dPref sUV sIR q steps < 1 ↔
        sIR + (dPref + 2) * (steps : ℝ) * Real.log q < sUV) ∧
      (Real.exp (-(sUV - sIR)) * q ^ ((dPref + 1) * (steps : ℝ)) < 1 ↔
        sIR + (dPref + 1) * (steps : ℝ) * Real.log q < sUV)) ∧
    (let sIR := bpstInstantonAction ((4513 : ℝ) / 100)
     (289 : ℝ) < sIR + 6 * Real.log (goldenRatio ^ 2) ∧
     sIR + 6 * Real.log (goldenRatio ^ 2) < (290 : ℝ) ∧
     clockworkWiggleRatio 0 305 sIR (goldenRatio ^ 2) 6 < (1 : ℝ) / 10000 ∧
     (312 : ℝ) < sIR + 30 * Real.log (goldenRatio ^ 2) ∧
     sIR + 30 * Real.log (goldenRatio ^ 2) < (313 : ℝ) ∧
     (318 : ℝ) < sIR + 36 * Real.log (goldenRatio ^ 2) ∧
     sIR + 36 * Real.log (goldenRatio ^ 2) < (319 : ℝ) ∧
     (10 : ℝ) ^ 5 < clockworkWiggleRatio 4 305 sIR (goldenRatio ^ 2) 6 ∧
     (300 : ℝ) <
       sIR * (Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) * goldenRatio ^ 12 / 305)) := by
  have hExact : ∀ (dPref sIR bGUT q : ℝ) (steps : ℕ), 0 < q →
      clockworkWiggleRatio dPref (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps =
        q ^ ((bGUT + dPref + 2) * (steps : ℝ)) := by
    intro dPref sIR bGUT q steps hq
    unfold clockworkWiggleRatio bulkRunningInstantonAction
    rw [Real.rpow_def_of_pos hq, Real.rpow_def_of_pos hq, ← Real.exp_add]
    congr 1
    ring
  have hDich : ∀ (dPref sIR bGUT q : ℝ) (steps : ℕ), 1 < q → 1 ≤ steps →
      (clockworkWiggleRatio dPref (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps < 1 ↔
        bGUT < -(dPref + 2)) ∧
      (1 < clockworkWiggleRatio dPref (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps ↔
        -(dPref + 2) < bGUT) := by
    intro dPref sIR bGUT q steps hq hSteps
    have hqPos : 0 < q := by linarith
    have hLogPos : 0 < Real.log q := Real.log_pos hq
    have hStepsPos : (0 : ℝ) < (steps : ℝ) := by exact_mod_cast (show 0 < steps by omega)
    rw [hExact dPref sIR bGUT q steps hqPos, Real.rpow_def_of_pos hqPos]
    constructor
    · rw [Real.exp_lt_one_iff]
      constructor
      · intro hNeg
        have hFac : (bGUT + dPref + 2) * (steps : ℝ) < 0 := by nlinarith
        have hSum : bGUT + dPref + 2 < 0 := by nlinarith
        linarith
      · intro hLt
        have hFac : (bGUT + dPref + 2) * (steps : ℝ) < 0 := by nlinarith
        nlinarith
    · rw [Real.one_lt_exp_iff]
      constructor
      · intro hPos
        have hFac : 0 < (bGUT + dPref + 2) * (steps : ℝ) := by nlinarith
        have hSum : 0 < bGUT + dPref + 2 := by nlinarith
        linarith
      · intro hGt
        have hFac : 0 < (bGUT + dPref + 2) * (steps : ℝ) := by nlinarith
        nlinarith
  have hPhi2Gt1 : 1 < goldenRatio ^ 2 := by
    linarith [thm_fose_integer_gl6z_33343_golden_warp_and_index_one_3434_embedding.2.1.2.2.1]
  have hPhi2Pos : 0 < goldenRatio ^ 2 := by linarith
  have hPhi12Lo : (300 : ℝ) < goldenRatio ^ 12 := by
    linarith [golden_clockwork_k7_bounds.2.1]
  have hSpin10 : ∀ sIR : ℝ,
      clockworkWiggleRatio 0
        (bulkRunningInstantonAction sIR (so10OneLoopBeta4D 3 1 0 0 0 : ℝ) (goldenRatio ^ 2) 6)
        sIR (goldenRatio ^ 2) 6 < (10 : ℝ) ^ (-50 : ℤ) ∧
      clockworkWiggleRatio 0
        (bulkRunningInstantonAction sIR (so10OneLoopBeta4D 3 1 1 1 0 : ℝ) (goldenRatio ^ 2) 6)
        sIR (goldenRatio ^ 2) 6 < 1 ∧
      (10 : ℝ) ^ 40 <
        clockworkWiggleRatio 0
          (bulkRunningInstantonAction sIR (so10OneLoopBeta4D 3 1 2 0 1 : ℝ) (goldenRatio ^ 2) 6)
          sIR (goldenRatio ^ 2) 6 ∧
      clockworkWiggleRatio 4
        (bulkRunningInstantonAction sIR (so10OneLoopBeta4D 3 1 0 0 0 : ℝ) (goldenRatio ^ 2) 6)
        sIR (goldenRatio ^ 2) 6 < (10 : ℝ) ^ (-45 : ℤ) ∧
      clockworkWiggleRatio 4
        (bulkRunningInstantonAction sIR (so10OneLoopBeta5DRS1 3 1 0 0 0 : ℝ) (goldenRatio ^ 2) 6)
        sIR (goldenRatio ^ 2) 6 < (10 : ℝ) ^ (-40 : ℤ) ∧
      1 < clockworkWiggleRatio 4
        (bulkRunningInstantonAction sIR (so10OneLoopBeta4D 3 1 1 1 0 : ℝ) (goldenRatio ^ 2) 6)
        sIR (goldenRatio ^ 2) 6 := by
    intro sIR
    have hB25 : (so10OneLoopBeta4D 3 1 0 0 0 : ℝ) = -25 := by
      exact_mod_cast so10_dynkin_beta_values.1
    have hB71 : (so10OneLoopBeta5DRS1 3 1 0 0 0 : ℝ) = -(71 : ℝ) / 3 := by
      exact_mod_cast so10_dynkin_beta_values.2.1
    have hBm4 : (so10OneLoopBeta4D 3 1 1 1 0 : ℝ) = -4 := by
      exact_mod_cast so10_dynkin_beta_values.2.2.1
    have hB17 : (so10OneLoopBeta4D 3 1 2 0 1 : ℝ) = 17 := by
      exact_mod_cast so10_dynkin_beta_values.2.2.2.2
    rw [hB25, hB71, hBm4, hB17]
    refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
    · rw [hExact 0 sIR (-25) (goldenRatio ^ 2) 6 hPhi2Pos]
      have hExp : ((-25 : ℝ) + 0 + 2) * (6 : ℕ) = -((138 : ℕ) : ℝ) := by norm_num
      rw [hExp, Real.rpow_neg (le_of_lt hPhi2Pos), Real.rpow_natCast]
      have hPowEq : (goldenRatio ^ 2) ^ 138 = (goldenRatio ^ 12) ^ 23 := by ring
      have hGt300 : (300 : ℝ) ^ 23 < (goldenRatio ^ 12) ^ 23 :=
        pow_lt_pow_left₀ hPhi12Lo (by norm_num) (by norm_num)
      have hGt10 : (10 : ℝ) ^ 50 < (300 : ℝ) ^ 23 := by norm_num
      have hInv : (10 : ℝ) ^ (-50 : ℤ) = ((10 : ℝ) ^ 50)⁻¹ := by norm_num
      rw [hPowEq, hInv]
      exact inv_strictAnti₀ (by positivity) (lt_trans hGt10 hGt300)
    · exact (hDich 0 sIR (-4) (goldenRatio ^ 2) 6 hPhi2Gt1 (by omega)).1.mpr (by norm_num)
    · rw [hExact 0 sIR 17 (goldenRatio ^ 2) 6 hPhi2Pos]
      have hExp : ((17 : ℝ) + 0 + 2) * (6 : ℕ) = ((114 : ℕ) : ℝ) := by norm_num
      rw [hExp, Real.rpow_natCast]
      have hPowEq : (goldenRatio ^ 2) ^ 114 = (goldenRatio ^ 12) ^ 19 := by ring
      have hGt300 : (300 : ℝ) ^ 19 < (goldenRatio ^ 12) ^ 19 :=
        pow_lt_pow_left₀ hPhi12Lo (by norm_num) (by norm_num)
      have hGt10 : (10 : ℝ) ^ 40 < (300 : ℝ) ^ 19 := by norm_num
      rw [hPowEq]
      exact lt_trans hGt10 hGt300
    · rw [hExact 4 sIR (-25) (goldenRatio ^ 2) 6 hPhi2Pos]
      have hExp : ((-25 : ℝ) + 4 + 2) * (6 : ℕ) = -((114 : ℕ) : ℝ) := by norm_num
      rw [hExp, Real.rpow_neg (le_of_lt hPhi2Pos), Real.rpow_natCast]
      have hPowEq : (goldenRatio ^ 2) ^ 114 = (goldenRatio ^ 12) ^ 19 := by ring
      have hGt300 : (300 : ℝ) ^ 19 < (goldenRatio ^ 12) ^ 19 :=
        pow_lt_pow_left₀ hPhi12Lo (by norm_num) (by norm_num)
      have hGt10 : (10 : ℝ) ^ 45 < (300 : ℝ) ^ 19 := by norm_num
      have hInv : (10 : ℝ) ^ (-45 : ℤ) = ((10 : ℝ) ^ 45)⁻¹ := by norm_num
      rw [hPowEq, hInv]
      exact inv_strictAnti₀ (by positivity) (lt_trans hGt10 hGt300)
    · rw [hExact 4 sIR (-(71 : ℝ) / 3) (goldenRatio ^ 2) 6 hPhi2Pos]
      have hExp : (-(71 : ℝ) / 3 + 4 + 2) * (6 : ℕ) = -((106 : ℕ) : ℝ) := by norm_num
      rw [hExp, Real.rpow_neg (le_of_lt hPhi2Pos), Real.rpow_natCast]
      have hPowSplit : (goldenRatio ^ 2) ^ 106 = (goldenRatio ^ 12) ^ 17 * (goldenRatio ^ 2) ^ 4 := by
        ring
      have hGt300 : (300 : ℝ) ^ 17 < (goldenRatio ^ 12) ^ 17 :=
        pow_lt_pow_left₀ hPhi12Lo (by norm_num) (by norm_num)
      have hTailGt1 : (1 : ℝ) < (goldenRatio ^ 2) ^ 4 := one_lt_pow₀ hPhi2Gt1 (by norm_num)
      have hProdGt : (300 : ℝ) ^ 17 < (goldenRatio ^ 12) ^ 17 * (goldenRatio ^ 2) ^ 4 := by
        have hPos17 : (0 : ℝ) < (goldenRatio ^ 12) ^ 17 := by positivity
        nlinarith
      have hGt10 : (10 : ℝ) ^ 40 < (300 : ℝ) ^ 17 := by norm_num
      have hInv : (10 : ℝ) ^ (-40 : ℤ) = ((10 : ℝ) ^ 40)⁻¹ := by norm_num
      rw [hPowSplit, hInv]
      exact inv_strictAnti₀ (by positivity) (lt_trans hGt10 hProdGt)
    · exact (hDich 4 sIR (-4) (goldenRatio ^ 2) 6 hPhi2Gt1 (by omega)).2.mpr (by norm_num)
  have hThresh : ∀ (dPref sUV sIR q : ℝ) (steps : ℕ), 0 < q →
      (clockworkWiggleRatio dPref sUV sIR q steps < 1 ↔
        sIR + (dPref + 2) * (steps : ℝ) * Real.log q < sUV) ∧
      (Real.exp (-(sUV - sIR)) * q ^ ((dPref + 1) * (steps : ℝ)) < 1 ↔
        sIR + (dPref + 1) * (steps : ℝ) * Real.log q < sUV) := by
    intro dPref sUV sIR q steps hq
    constructor
    · unfold clockworkWiggleRatio
      rw [Real.rpow_def_of_pos hq, ← Real.exp_add, Real.exp_lt_one_iff]
      constructor <;> intro h <;> linarith
    · rw [Real.rpow_def_of_pos hq, ← Real.exp_add, Real.exp_lt_one_iff]
      constructor <;> intro h <;> linarith
  have hWormhole :
      let sIR := bpstInstantonAction ((4513 : ℝ) / 100)
      (289 : ℝ) < sIR + 6 * Real.log (goldenRatio ^ 2) ∧
      sIR + 6 * Real.log (goldenRatio ^ 2) < (290 : ℝ) ∧
      clockworkWiggleRatio 0 305 sIR (goldenRatio ^ 2) 6 < (1 : ℝ) / 10000 ∧
      (312 : ℝ) < sIR + 30 * Real.log (goldenRatio ^ 2) ∧
      sIR + 30 * Real.log (goldenRatio ^ 2) < (313 : ℝ) ∧
      (318 : ℝ) < sIR + 36 * Real.log (goldenRatio ^ 2) ∧
      sIR + 36 * Real.log (goldenRatio ^ 2) < (319 : ℝ) ∧
      (10 : ℝ) ^ 5 < clockworkWiggleRatio 4 305 sIR (goldenRatio ^ 2) 6 ∧
      (300 : ℝ) <
        sIR * (Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) * goldenRatio ^ 12 / 305) := by
    intro sIR
    have hPiLo : (31415 : ℝ) / 10000 < Real.pi := by linarith [Real.pi_gt_d4]
    have hPiHi : Real.pi < (31416 : ℝ) / 10000 := by linarith [Real.pi_lt_d4]
    have hSirLo : (28355 : ℝ) / 100 < sIR := by
      dsimp only [sIR]; unfold bpstInstantonAction; linarith
    have hSirHi : sIR < (28357 : ℝ) / 100 := by
      dsimp only [sIR]; unfold bpstInstantonAction; linarith
    have h6Log : 6 * Real.log (goldenRatio ^ 2) = Real.log (goldenRatio ^ 12) := by
      rw [Real.log_pow, Real.log_pow]
      push_cast
      ring
    have hLog320 : Real.log 320 = 6 * Real.log 2 + Real.log 5 := by
      rw [show (320 : ℝ) = (2 : ℝ) ^ 6 * 5 by norm_num,
        Real.log_mul (by norm_num) (by norm_num), Real.log_pow]
      push_cast
      ring
    have hLog324 : Real.log 324 = 2 * Real.log 2 + 4 * Real.log 3 := by
      rw [show (324 : ℝ) = (2 : ℝ) ^ 2 * (3 : ℝ) ^ 4 by norm_num,
        Real.log_mul (by norm_num) (by norm_num), Real.log_pow, Real.log_pow]
      push_cast
      ring
    have hLogPhi12Lo : Real.log 320 < Real.log (goldenRatio ^ 12) :=
      Real.log_lt_log (by norm_num) (by linarith [golden_clockwork_k7_bounds.2.1])
    have hLogPhi12Hi : Real.log (goldenRatio ^ 12) < Real.log 324 :=
      Real.log_lt_log (by positivity) (by linarith [golden_clockwork_k7_bounds.2.2.1])
    have h2Lo := Real.log_two_gt_d9
    have h2Hi := Real.log_two_lt_d9
    have h3Hi := Real.log_three_lt_d9
    have h5Lo := Real.log_five_gt_d9
    have h5Hi := Real.log_five_lt_d9
    have hLogLo : (576 : ℝ) / 100 < 6 * Real.log (goldenRatio ^ 2) := by
      rw [h6Log]; linarith
    have hLogHi : 6 * Real.log (goldenRatio ^ 2) < (579 : ℝ) / 100 := by
      rw [h6Log]; linarith
    have hWiggle305D0 : clockworkWiggleRatio 0 305 sIR (goldenRatio ^ 2) 6 < (1 : ℝ) / 10000 := by
      unfold clockworkWiggleRatio
      rw [Real.rpow_def_of_pos hPhi2Pos, ← Real.exp_add]
      have hLogInv : Real.log ((1 : ℝ) / 10000) = -(4 * Real.log 2 + 4 * Real.log 5) := by
        rw [one_div, Real.log_inv,
          show (10000 : ℝ) = (2 : ℝ) ^ 4 * (5 : ℝ) ^ 4 by norm_num,
          Real.log_mul (by norm_num) (by norm_num), Real.log_pow, Real.log_pow]
        push_cast
        ring
      have hExpLt : -(305 - sIR) + Real.log (goldenRatio ^ 2) * ((0 + 2) * (6 : ℕ)) <
          Real.log ((1 : ℝ) / 10000) := by
        rw [hLogInv]
        push_cast
        linarith
      have hE := Real.exp_lt_exp.mpr hExpLt
      rwa [Real.exp_log (by norm_num : (0 : ℝ) < 1 / 10000)] at hE
    have hWiggle305D4 : (10 : ℝ) ^ 5 < clockworkWiggleRatio 4 305 sIR (goldenRatio ^ 2) 6 := by
      unfold clockworkWiggleRatio
      rw [Real.rpow_def_of_pos hPhi2Pos, ← Real.exp_add]
      have hLog10p5 : Real.log ((10 : ℝ) ^ 5) = 5 * Real.log 2 + 5 * Real.log 5 := by
        rw [show (10 : ℝ) ^ 5 = (2 : ℝ) ^ 5 * (5 : ℝ) ^ 5 by norm_num,
          Real.log_mul (by norm_num) (by norm_num), Real.log_pow, Real.log_pow]
        push_cast
        ring
      have hExpGt : Real.log ((10 : ℝ) ^ 5) <
          -(305 - sIR) + Real.log (goldenRatio ^ 2) * ((4 + 2) * (6 : ℕ)) := by
        rw [hLog10p5]
        push_cast
        linarith
      have hE := Real.exp_lt_exp.mpr hExpGt
      rwa [Real.exp_log (by norm_num : (0 : ℝ) < (10 : ℝ) ^ 5)] at hE
    have hStrongWgc :
        (300 : ℝ) <
          sIR * (Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) * goldenRatio ^ 12 / 305) := by
      have hFeff := golden_clockwork_k7_bounds.2.2.2.2.2.2
      nlinarith
    exact ⟨by linarith, by linarith, hWiggle305D0,
      by linarith, by linarith, by linarith, by linarith, hWiggle305D4, hStrongWgc⟩
  exact ⟨so10_dynkin_beta_values, hExact, hDich, hSpin10, hThresh, hWormhole⟩

/--
Scope: Formalizes the exact `K × K` discrete clockwork quadratic energy and symmetric mass matrix
(`vᵀ M_CW² v = clockworkEnergy q v ≥ 0`, direct matrix-kernel equivalence
`M_CW² v = 0 ↔ ∀ j, v j = v 0 * q^{-j}`, exact zero-mode normalization
`clockworkNormSq q K = (q² - q^{-2(K-1)}) / (q² - 1) > 1` with `N₀ := ‖v₀‖ = (N₀^{KR})⁻¹` and
explicit normalized zero-mode boost identity `1 / (v₀(K - 1) / N₀) = N₀ * q^{K - 1}`, plus native
`{3, 3, 3, 4, 3}` golden-ratio `q = φ²`, `K = 7` (`ΔD = 6`) instantiation giving `321 < φ¹² < 323`,
`1.08 < N₀ < 1.09`, `f_eff > 1.2 M_{Pl,red}` at bare `M₉₆` BPST action, and `f_eff > 1.14 M_{Pl,red}`
at `S_grav = 305`), together with exact Dynkin-derived `SO(10)` 1-loop beta functions
(`so10OneLoopBeta4D`, `so10OneLoopBeta5DRS1`: `-25` and `-71/3` for `3 × 16_L + 10_H(ℂ)`, `-4` for
`+ 126̄_H(ℂ) + 210_H(ℝ)`, `+16/3` for `+ 126̄_H(ℂ) + 210_H(ℂ)`, and `+17` for
`+ 126_H(ℂ) + 126̄_H(ℂ) + 210_H(ℂ)`), the universal prefactor-parameterized 5D asymptotic-freedom
gauge-instanton protection theorem `R_wiggle(dPref) = q^{(b_GUT + dPref + 2) steps}`
(`< 1 ↔ b_GUT < -(dPref + 2)`) instantiated under BOTH `dPref = 0` (equal-prefactor ansatz,
threshold `b_GUT < -2`: `< 10⁻⁵⁰` at `-25`, `< 1` at `-4`, `> 10⁴⁰` at `+17`, and `< 10⁻⁴` wormhole
wiggle at `S_UV = 305` with slope threshold `(289, 290)`) AND `dPref = 4` (warped 5D local instanton
measure `(μ_j / μ_IR)⁴ = q^{4 · steps}`, shifting the threshold to `b_GUT < -6`: `< 10⁻⁴⁵` at `-25`,
`< 10⁻⁴⁰` at `-71/3`, amplified `> 1` at `-4`, and `S_UV = 305` failing above `10⁵`, shifting the
warped wormhole slope and curvature thresholds to `(312, 313)` and `(318, 319)`), plus the explicit
`> 300×` Strong Single-Dominant-Instanton WGC tension.

Does not prove: Heavy clockwork gear eigenvalue Jacobi diagonalization (`m_n² / m² = 1 + q² - 2 q cos(nπ/K)`),
coupled Friedmann + Klein-Gordon multi-harmonic RK4 cosmology (`w₀, w_a, Ω_φ(0), Ω_φ(1100)`),
dynamical UV completion selecting `S_grav = 305` or compact periodicity of non-integer `q = φ²`,
or resolution of the Strong Single-Dominant-Instanton WGC (`S_IR f_eff > 300`).
-/
theorem thm_cobs_golden_clockwork_spectrum_and_asymptotic_freedom_wiggle_theorem :
    -- (1) Exact K x K discrete clockwork energy, matrix kernel, normalized boost, and q = φ² K = 7
    ((∀ (K : ℕ) (q : ℝ),
       (clockworkMassMat q K)ᵀ = clockworkMassMat q K ∧
       (∀ v : Fin K → ℝ, v ⬝ᵥ (clockworkMassMat q K).mulVec v = clockworkEnergy q v) ∧
       (∀ v : Fin K → ℝ, 0 ≤ clockworkEnergy q v)) ∧
     (∀ (K : ℕ) (q : ℝ) (hK : 2 ≤ K), 1 < q →
       (clockworkMassMat q K).mulVec (clockworkZeroMode q K) = 0 ∧
       clockworkZeroMode q K ≠ 0 ∧
       (∀ v : Fin K → ℝ,
         clockworkEnergy q v = 0 ↔
           ∀ j : Fin K, v j = v ⟨0, by omega⟩ * q ^ (-(j.val : ℤ))) ∧
       (∀ v : Fin K → ℝ,
         (clockworkMassMat q K).mulVec v = 0 ↔
           ∀ j : Fin K, v j = v ⟨0, by omega⟩ * q ^ (-(j.val : ℤ)))) ∧
     (∀ (K : ℕ) (q : ℝ) (hK : 1 ≤ K), 1 < q →
       clockworkNormSq q K = (q ^ 2 - q ^ (-(2 * ((K - 1 : ℕ) : ℤ)))) / (q ^ 2 - 1) ∧
       clockworkNormSq q K < q ^ 2 / (q ^ 2 - 1) ∧
       1 / (clockworkZeroMode q K ⟨K - 1, by omega⟩ / Real.sqrt (clockworkNormSq q K)) =
         Real.sqrt (clockworkNormSq q K) * q ^ (K - 1)) ∧
     (∀ (K : ℕ) (q : ℝ), 2 ≤ K → 1 < q →
       1 < clockworkNormSq q K) ∧
     ((321 : ℝ) < goldenRatio ^ 12 ∧
      goldenRatio ^ 12 < (323 : ℝ) ∧
      (108 : ℝ) / 100 < Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) ∧
      Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) < (109 : ℝ) / 100 ∧
      (12 : ℝ) / 10 <
        Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) * goldenRatio ^ 12 *
          wgcAxionDecayRatio ((4513 : ℝ) / 100) ∧
      (114 : ℝ) / 100 <
        Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) * goldenRatio ^ 12 / 305)) ∧
    -- (2) Dynkin SO(10) betas, universal dPref wiggle theorem (dPref = 0 vs warped dPref = 4), & WGC
    ((so10OneLoopBeta4D 3 1 0 0 0 = -25 ∧
      so10OneLoopBeta5DRS1 3 1 0 0 0 = -(71 : ℚ) / 3 ∧
      so10OneLoopBeta4D 3 1 1 1 0 = -4 ∧
      so10OneLoopBeta4D 3 1 1 0 1 = (16 : ℚ) / 3 ∧
      so10OneLoopBeta4D 3 1 2 0 1 = 17) ∧
     (∀ (dPref sIR bGUT q : ℝ) (steps : ℕ), 0 < q →
       clockworkWiggleRatio dPref (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps =
         q ^ ((bGUT + dPref + 2) * (steps : ℝ))) ∧
     (∀ (dPref sIR bGUT q : ℝ) (steps : ℕ), 1 < q → 1 ≤ steps →
       (clockworkWiggleRatio dPref (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps < 1 ↔
         bGUT < -(dPref + 2)) ∧
       (1 < clockworkWiggleRatio dPref (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps ↔
         -(dPref + 2) < bGUT)) ∧
     (∀ sIR : ℝ,
       clockworkWiggleRatio 0
         (bulkRunningInstantonAction sIR (so10OneLoopBeta4D 3 1 0 0 0 : ℝ) (goldenRatio ^ 2) 6)
         sIR (goldenRatio ^ 2) 6 < (10 : ℝ) ^ (-50 : ℤ) ∧
       clockworkWiggleRatio 0
         (bulkRunningInstantonAction sIR (so10OneLoopBeta4D 3 1 1 1 0 : ℝ) (goldenRatio ^ 2) 6)
         sIR (goldenRatio ^ 2) 6 < 1 ∧
       (10 : ℝ) ^ 40 <
         clockworkWiggleRatio 0
           (bulkRunningInstantonAction sIR (so10OneLoopBeta4D 3 1 2 0 1 : ℝ) (goldenRatio ^ 2) 6)
           sIR (goldenRatio ^ 2) 6 ∧
       clockworkWiggleRatio 4
         (bulkRunningInstantonAction sIR (so10OneLoopBeta4D 3 1 0 0 0 : ℝ) (goldenRatio ^ 2) 6)
         sIR (goldenRatio ^ 2) 6 < (10 : ℝ) ^ (-45 : ℤ) ∧
       clockworkWiggleRatio 4
         (bulkRunningInstantonAction sIR (so10OneLoopBeta5DRS1 3 1 0 0 0 : ℝ) (goldenRatio ^ 2) 6)
         sIR (goldenRatio ^ 2) 6 < (10 : ℝ) ^ (-40 : ℤ) ∧
       1 < clockworkWiggleRatio 4
         (bulkRunningInstantonAction sIR (so10OneLoopBeta4D 3 1 1 1 0 : ℝ) (goldenRatio ^ 2) 6)
         sIR (goldenRatio ^ 2) 6) ∧
     (∀ (dPref sUV sIR q : ℝ) (steps : ℕ), 0 < q →
       (clockworkWiggleRatio dPref sUV sIR q steps < 1 ↔
         sIR + (dPref + 2) * (steps : ℝ) * Real.log q < sUV) ∧
       (Real.exp (-(sUV - sIR)) * q ^ ((dPref + 1) * (steps : ℝ)) < 1 ↔
         sIR + (dPref + 1) * (steps : ℝ) * Real.log q < sUV)) ∧
     (let sIR := bpstInstantonAction ((4513 : ℝ) / 100)
      (289 : ℝ) < sIR + 6 * Real.log (goldenRatio ^ 2) ∧
      sIR + 6 * Real.log (goldenRatio ^ 2) < (290 : ℝ) ∧
      clockworkWiggleRatio 0 305 sIR (goldenRatio ^ 2) 6 < (1 : ℝ) / 10000 ∧
      (312 : ℝ) < sIR + 30 * Real.log (goldenRatio ^ 2) ∧
      sIR + 30 * Real.log (goldenRatio ^ 2) < (313 : ℝ) ∧
      (318 : ℝ) < sIR + 36 * Real.log (goldenRatio ^ 2) ∧
      sIR + 36 * Real.log (goldenRatio ^ 2) < (319 : ℝ) ∧
      (10 : ℝ) ^ 5 < clockworkWiggleRatio 4 305 sIR (goldenRatio ^ 2) 6 ∧
      (300 : ℝ) <
        sIR * (Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) * goldenRatio ^ 12 / 305))) :=
  ⟨⟨clockwork_quadratic_form_and_kernel.1,
    clockwork_quadratic_form_and_kernel.2,
    clockwork_kaplan_rattazzi_norm_sq.1,
    clockwork_kaplan_rattazzi_norm_sq.2,
    golden_clockwork_k7_bounds.2⟩,
   clockwork_asymptotic_freedom_and_wormhole_boundary⟩

/-! ## Section 3: Exact `SO(5)` Shared-Link Diamond Algebra & `n_r`-Copy `SU(N)` Rishon Scaling, Universal `SL(2, ℤ)` Modular-Phase Obstruction, and Rank-5 `17`-to-`15` `Spin(10)` Mass-Ratio Fiber -/

/-- Exact `2 × 2` Levi-Civita tensor `ε_{ij}` for the `SU(2)` fundamental doublet. -/
def eps2Int (i j : Fin 2) : ℤ :=
  if i = 0 ∧ j = 1 then 1 else if i = 1 ∧ j = 0 then -1 else 0

/-- Exact `√2`-rescaled `4 × 4` `SO(5)` spinor quantum-link operator `√2 · U_{ij}` on
    `(|L,0⟩, |L,1⟩, |R,0⟩, |R,1⟩)` (`U_{ij} = (1 / √2) • so5LinkUInt i j`). -/
def so5LinkUInt (i j : Fin 2) : Matrix (Fin 4) (Fin 4) ℤ :=
  Matrix.of fun r c =>
    (if r.val = j.val + 2 ∧ c.val = i.val then 1 else 0) +
    (if hr : r.val < 2 then
       if hc : 2 ≤ c.val then eps2Int i ⟨r.val, hr⟩ * eps2Int j ⟨c.val - 2, by omega⟩
       else 0
     else 0)

/-- Exact `√2`-rescaled adjoint link operator `√2 · (U†)_{ij} = (√2 · U_{ji})ᵀ`. -/
def so5LinkUDagInt (i j : Fin 2) : Matrix (Fin 4) (Fin 4) ℤ :=
  (so5LinkUInt j i)ᵀ

/-- Exact real `4 × 4` `SO(5)` spinor quantum-link matrix `U_{ij} = (1 / √2) • so5LinkUInt i j`.
    The `1 / √2` normalization sets `∑_{i, j} U_{ij}ᵀ U_{ij} = I₄` (`1 / √2` times unrescaled
    `so5LinkUInt`), while the monogamy ratio `√5 / (2 √2) = √(5 / 8)` is scale-invariant. -/
def so5LinkU (i j : Fin 2) : Matrix (Fin 4) (Fin 4) ℝ :=
  ((1 : ℝ) / Real.sqrt 2) • (so5LinkUInt i j).map (Int.cast : ℤ → ℝ)

/-- Single-triangle 3-link configuration space `Fin 4 × Fin 4 × Fin 4` (`64` states). -/
abbrev TriState := Fin 4 × Fin 4 × Fin 4

/-- Shared-link 2-triangle diamond 5-link configuration space `(Fin 4)^5` (`1,024` states). -/
abbrev DiamondState := Fin 4 × Fin 4 × Fin 4 × Fin 4 × Fin 4

/-- Exact `2 √2`-rescaled single-triangle plaquette matrix entry
    `2 √2 · (Tr(U₀ U₁ U₂) + h.c.)` on `TriState` (`64` states). -/
def tri64PlaqATwiceInt (r c : TriState) : ℤ :=
  ∑ i0 : Fin 2, ∑ i1 : Fin 2, ∑ i2 : Fin 2,
    (so5LinkUInt i0 i1 r.1 c.1 * so5LinkUInt i1 i2 r.2.1 c.2.1 * so5LinkUInt i2 i0 r.2.2 c.2.2 +
     so5LinkUInt i0 i1 c.1 r.1 * so5LinkUInt i1 i2 c.2.1 r.2.1 * so5LinkUInt i2 i0 c.2.2 r.2.2)

/-- Exact `2 √2`-rescaled adjoint-shared-link triangle matrix entry
    `2 √2 · (Tr(U₀† U₃ U₄) + h.c.)` on `TriState` (`64` states). -/
def tri64PlaqBTwiceInt (r c : TriState) : ℤ :=
  ∑ i0 : Fin 2, ∑ i1 : Fin 2, ∑ i2 : Fin 2,
    (so5LinkUDagInt i0 i1 r.1 c.1 * so5LinkUInt i1 i2 r.2.1 c.2.1 * so5LinkUInt i2 i0 r.2.2 c.2.2 +
     so5LinkUDagInt i0 i1 c.1 r.1 * so5LinkUInt i1 i2 c.2.1 r.2.1 * so5LinkUInt i2 i0 c.2.2 r.2.2)

/-- Exact real `64`-state single-triangle plaquette operator `Tr(U₀ U₁ U₂) + h.c.`. -/
def tri64PlaqA (f : TriState → ℝ) (r : TriState) : ℝ :=
  (1 / (2 * Real.sqrt 2)) * ∑ c : TriState, (tri64PlaqATwiceInt r c : ℝ) * f c

/-- Explicit `64`-state single-triangle eigenvector attaining `+√2` (`{3, 41, 56, 6}` 4-cycle). -/
def tri64MaxEigVec (s : TriState) : ℝ :=
  match s.1.val, s.2.1.val, s.2.2.val with
  | 3, 0, 0 => 1
  | 1, 2, 2 => 1
  | 0, 2, 3 => -1
  | 2, 1, 0 => -1
  | _, _, _ => 0

/-- Exact `1,024`-state diamond Triangle-A operator `Tr(U₀ U₁ U₂) + h.c.` acting on links `(0, 1, 2)`. -/
def diamondTriA (f : DiamondState → ℝ) (s : DiamondState) : ℝ :=
  (1 / (2 * Real.sqrt 2)) *
    ∑ c : TriState,
      (tri64PlaqATwiceInt (s.1, s.2.1, s.2.2.1) c : ℝ) *
        f (c.1, c.2.1, c.2.2, s.2.2.2.1, s.2.2.2.2)

/-- Exact `1,024`-state diamond Triangle-B operator `Tr(U₀† U₃ U₄) + h.c.` acting on links `(0, 3, 4)`. -/
def diamondTriB (f : DiamondState → ℝ) (s : DiamondState) : ℝ :=
  (1 / (2 * Real.sqrt 2)) *
    ∑ c : TriState,
      (tri64PlaqBTwiceInt (s.1, s.2.2.2.1, s.2.2.2.2) c : ℝ) *
        f (c.1, s.2.1, s.2.2.1, c.2.1, c.2.2)

/-- Exact `2`-scaled single-link `SU(2)_L` and `SU(2)_R` diagonal `z`-charges on `Fin 4`. -/
def link2ELz (s : Fin 4) : ℤ := if s.val = 0 then 1 else if s.val = 1 then -1 else 0
def link2ERz (s : Fin 4) : ℤ := if s.val = 2 then 1 else if s.val = 3 then -1 else 0

/-- Exact `2`-scaled single-link `SU(2)_L` and `SU(2)_R` `x`-flip actions on `Fin 4`. -/
def link2ELx (f : Fin 4 → ℤ) (s : Fin 4) : ℤ :=
  if s.val = 0 then f 1 else if s.val = 1 then f 0 else 0
def link2ERx (f : Fin 4 → ℤ) (s : Fin 4) : ℤ :=
  if s.val = 2 then f 3 else if s.val = 3 then f 2 else 0

/-- Exact `2`-scaled vertex `SU(2)` Gauss generators `(2 G_v^z, 2 G_v^x)` on `DiamondState`:
    `v₀: L₀ + L₃ + R₂`, `v₁: R₀ + L₁ + R₄`, `v₂: R₁ + L₂`, `v₃: R₃ + L₄`. -/
def diamondGauss2V0z (f : DiamondState → ℤ) (s : DiamondState) : ℤ :=
  (link2ELz s.1 + link2ELz s.2.2.2.1 + link2ERz s.2.2.1) * f s

def diamondGauss2V1z (f : DiamondState → ℤ) (s : DiamondState) : ℤ :=
  (link2ERz s.1 + link2ELz s.2.1 + link2ERz s.2.2.2.2) * f s

def diamondGauss2V1x (f : DiamondState → ℤ) (s : DiamondState) : ℤ :=
  link2ERx (fun t => f (t, s.2.1, s.2.2.1, s.2.2.2.1, s.2.2.2.2)) s.1 +
  link2ELx (fun t => f (s.1, t, s.2.2.1, s.2.2.2.1, s.2.2.2.2)) s.2.1 +
  link2ERx (fun t => f (s.1, s.2.1, s.2.2.1, s.2.2.2.1, t)) s.2.2.2.2

def diamondGauss2V2z (f : DiamondState → ℤ) (s : DiamondState) : ℤ :=
  (link2ERz s.2.1 + link2ELz s.2.2.1) * f s

def diamondGauss2V2x (f : DiamondState → ℤ) (s : DiamondState) : ℤ :=
  link2ERx (fun t => f (s.1, t, s.2.2.1, s.2.2.2.1, s.2.2.2.2)) s.2.1 +
  link2ELx (fun t => f (s.1, s.2.1, t, s.2.2.2.1, s.2.2.2.2)) s.2.2.1

def diamondGauss2V3z (f : DiamondState → ℤ) (s : DiamondState) : ℤ :=
  (link2ERz s.2.2.2.1 + link2ELz s.2.2.2.2) * f s

def diamondGauss2V3x (f : DiamondState → ℤ) (s : DiamondState) : ℤ :=
  link2ERx (fun t => f (s.1, s.2.1, s.2.2.1, t, s.2.2.2.2)) s.2.2.2.1 +
  link2ELx (fun t => f (s.1, s.2.1, s.2.2.1, s.2.2.2.1, t)) s.2.2.2.2

/-- Exact `5`-state orthogonal integer basis `{v₀, v_A, v_B, v_+, v_-}` of the `SU(2)`
    `v₁, v₂, v₃`-singlet, `v₀`-`m_z = +1/2` invariant Krylov subspace inside `ℤ^{1024}`
    (Gram matrix `diag(4, 4, 4, 4, 12)`). -/
def diamondBasisInt : Fin 5 → DiamondState → ℤ
  | 0, s =>
      match s.1.val, s.2.1.val, s.2.2.1.val, s.2.2.2.1.val, s.2.2.2.2.val with
      | 0, 3, 0, 3, 0 => 1
      | 0, 2, 1, 3, 0 => -1
      | 0, 3, 0, 2, 1 => -1
      | 0, 2, 1, 2, 1 => 1
      | _, _, _, _, _ => 0
  | 1, s =>
      match s.1.val, s.2.1.val, s.2.2.1.val, s.2.2.2.1.val, s.2.2.2.2.val with
      | 3, 0, 2, 3, 0 => -1
      | 2, 1, 2, 3, 0 => 1
      | 3, 0, 2, 2, 1 => 1
      | 2, 1, 2, 2, 1 => -1
      | _, _, _, _, _ => 0
  | 2, s =>
      match s.1.val, s.2.1.val, s.2.2.1.val, s.2.2.2.1.val, s.2.2.2.2.val with
      | 3, 3, 0, 0, 2 => 1
      | 3, 2, 1, 0, 2 => -1
      | 2, 3, 0, 0, 3 => -1
      | 2, 2, 1, 0, 3 => 1
      | _, _, _, _, _ => 0
  | 3, s =>
      match s.1.val, s.2.1.val, s.2.2.1.val, s.2.2.2.1.val, s.2.2.2.2.val with
      | 0, 1, 3, 0, 2 => -1
      | 0, 1, 2, 1, 2 => 1
      | 0, 0, 3, 0, 3 => 1
      | 0, 0, 2, 1, 3 => -1
      | _, _, _, _, _ => 0
  | 4, s =>
      match s.1.val, s.2.1.val, s.2.2.1.val, s.2.2.2.1.val, s.2.2.2.2.val with
      | 1, 1, 2, 0, 2 => -2
      | 0, 1, 3, 0, 2 => 1
      | 0, 1, 2, 1, 2 => 1
      | 1, 0, 2, 0, 3 => 2
      | 0, 0, 3, 0, 3 => -1
      | 0, 0, 2, 1, 3 => -1
      | _, _, _, _, _ => 0

/-- Exact orthonormalized `5`-state basis `{e₀, e_A, e_B, e_+, e_-}` inside `ℝ^{1024}`. -/
def diamondBasis (p : Fin 5) (s : DiamondState) : ℝ :=
  (if p = 4 then 1 / (2 * Real.sqrt 3) else (1 : ℝ) / 2) * (diamondBasisInt p s : ℝ)

/-- Exact `5 × 5` real symmetric matrix of `Tri_A` on the orthonormal `5D`
    `v₁, v₂, v₃`-singlet, `v₀`-doublet (`2 G_{v₀}^z = +1`) Gauss-sector subspace. -/
def diamondTriA5 : Matrix (Fin 5) (Fin 5) ℝ :=
  Matrix.of fun r c =>
    match r.val, c.val with
    | 0, 1 => Real.sqrt 2
    | 1, 0 => Real.sqrt 2
    | 2, 3 => 1 / Real.sqrt 2
    | 3, 2 => 1 / Real.sqrt 2
    | 2, 4 => -(Real.sqrt 3 / Real.sqrt 2)
    | 4, 2 => -(Real.sqrt 3 / Real.sqrt 2)
    | _, _ => 0

/-- Exact `5 × 5` real symmetric matrix of `Tri_B` on the orthonormal `5D`
    `v₁, v₂, v₃`-singlet, `v₀`-doublet (`2 G_{v₀}^z = +1`) Gauss-sector subspace. -/
def diamondTriB5 : Matrix (Fin 5) (Fin 5) ℝ :=
  Matrix.of fun r c =>
    match r.val, c.val with
    | 0, 2 => Real.sqrt 2
    | 2, 0 => Real.sqrt 2
    | 1, 3 => 1 / Real.sqrt 2
    | 3, 1 => 1 / Real.sqrt 2
    | 1, 4 => Real.sqrt 3 / Real.sqrt 2
    | 4, 1 => Real.sqrt 3 / Real.sqrt 2
    | _, _ => 0

/-- Explicit `5D` eigenvector `w_dia = (2 √2, √5, √5, √2, 0)` of `diamondTriA5 + diamondTriB5`
    with exact eigenvalue `+√5`. -/
def diamondMaxVec5 : Fin 5 → ℝ :=
  ![2 * Real.sqrt 2, Real.sqrt 5, Real.sqrt 5, Real.sqrt 2, 0]

/-- Lift of `diamondMaxVec5` to an exact `+√5` eigenvector of the full `1,024`-state diamond
    operator `diamondTriA + diamondTriB` on `(Fin 4)^5`. -/
def diamondMaxVec1024 (s : DiamondState) : ℝ :=
  ∑ p : Fin 5, diamondMaxVec5 p * diamondBasis p s

/-- Single-mode `2 × 2` fermionic rishon hop matrix `|R⟩⟨L|` on `(|L⟩, |R⟩)`. -/
def rishonModeHop : Matrix (Fin 2) (Fin 2) ℝ :=
  ![![0, 0], ![1, 0]]

/-- Single-mode filled-left vacuum state `|L⟩ = (1, 0)`. -/
def rishonModeVac : Fin 2 → ℝ := ![1, 0]

/-- Single-mode balanced coherent state `(|L⟩ + |R⟩) / √2`. -/
def rishonModeCoh : Fin 2 → ℝ := ![1 / Real.sqrt 2, 1 / Real.sqrt 2]

/-- Factorized `n_r`-copy `SU(N)` 3-link coherent triangle expectation
    `2 Tr(((n_r / 2) I_N)³)` derived from `n_r` independent rishon copies with single-copy
    expectation `⟨coh | rishonModeHop | coh⟩ = 1 / 2`. -/
def rishonCoherentTriTrace (N nr : ℕ) : ℝ :=
  2 * Matrix.trace ((((nr : ℝ) / 2) • (1 : Matrix (Fin N) (Fin N) ℝ)) ^ 3)

/-- Exact squared norm `‖Tr(U₁^{(n_r)} U₂^{(n_r)} U₃^{(n_r)}) |vac⟩^{⊗ 3 n_r}‖²` obtained by
    summing unit squared amplitudes across all `N³ n_r³` orthogonal color-and-copy 3-link
    1-hop transition basis states. -/
def rishonVacTriNormSq (N nr : ℕ) : ℝ :=
  ∑ _i : Fin N, ∑ _j : Fin N, ∑ _k : Fin N,
    ∑ _a : Fin nr, ∑ _b : Fin nr, ∑ _c : Fin nr, (1 : ℝ)

/-- Ratio of the entangled 3-link vacuum transition norm to the factorized coherent triangle trace. -/
def rishonVacToCoherentRatio (N nr : ℕ) : ℝ :=
  Real.sqrt (rishonVacTriNormSq N nr) / rishonCoherentTriTrace N nr

/-- Explicit interior modular witness `τ = -1/4 + (5/4) i ∈ ℱ°` with `Re(τ) ≠ 0`. -/
def interiorModularWitness : ℂ :=
  -((1 : ℝ) / 4 : ℂ) + ((5 : ℝ) / 4 : ℂ) * Complex.I

private def so5LinkUApply (i j : Fin 2) (f : Fin 4 → ℤ) (r : Fin 4) : ℤ :=
  match i.val, j.val, r.val with
  | 0, 0, 1 => f 3
  | 0, 0, 2 => f 0
  | 0, 1, 1 => -f 2
  | 0, 1, 3 => f 0
  | 1, 0, 0 => -f 3
  | 1, 0, 2 => f 1
  | 1, 1, 0 => f 2
  | 1, 1, 3 => f 1
  | _, _, _ => 0

private def so5LinkUTApply (i j : Fin 2) (f : Fin 4 → ℤ) (r : Fin 4) : ℤ :=
  match i.val, j.val, r.val with
  | 0, 0, 0 => f 2
  | 0, 0, 3 => f 1
  | 0, 1, 0 => f 3
  | 0, 1, 2 => -f 1
  | 1, 0, 1 => f 2
  | 1, 0, 3 => -f 0
  | 1, 1, 1 => f 3
  | 1, 1, 2 => f 0
  | _, _, _ => 0

private lemma so5LinkUInt_row_sum (i j : Fin 2) (r : Fin 4) (f : Fin 4 → ℤ) :
    ∑ c : Fin 4, so5LinkUInt i j r c * f c = so5LinkUApply i j f r := by
  fin_cases i <;> fin_cases j <;> fin_cases r <;>
    simp [Fin.sum_univ_four, so5LinkUInt, eps2Int, so5LinkUApply]

private lemma so5LinkUInt_col_sum (i j : Fin 2) (r : Fin 4) (f : Fin 4 → ℤ) :
    ∑ c : Fin 4, so5LinkUInt i j c r * f c = so5LinkUTApply i j f r := by
  fin_cases i <;> fin_cases j <;> fin_cases r <;>
    simp [Fin.sum_univ_four, so5LinkUInt, eps2Int, so5LinkUTApply]

private def sumFin2Int (g : Fin 2 → ℤ) : ℤ :=
  g 0 + g 1

private def sumFin2Nat (g : Fin 2 → ℕ) : ℕ :=
  g 0 + g 1

private def so5LinkRowL1 (i j : Fin 2) (r : Fin 4) : ℕ :=
  if (r.val = 0 ∧ i.val = 1) ∨ (r.val = 1 ∧ i.val = 0) ∨
     (r.val = 2 ∧ j.val = 0) ∨ (r.val = 3 ∧ j.val = 1) then 1 else 0

private def so5LinkColL1 (i j : Fin 2) (r : Fin 4) : ℕ :=
  if (r.val = 0 ∧ i.val = 0) ∨ (r.val = 1 ∧ i.val = 1) ∨
     (r.val = 2 ∧ j.val = 1) ∨ (r.val = 3 ∧ j.val = 0) then 1 else 0

private lemma so5LinkUInt_row_abs_sum (i j : Fin 2) (r : Fin 4) :
    ∑ c : Fin 4, |(so5LinkUInt i j r c : ℝ)| = (so5LinkRowL1 i j r : ℝ) := by
  fin_cases i <;> fin_cases j <;> fin_cases r <;>
    simp [Fin.sum_univ_four, so5LinkUInt, eps2Int, so5LinkRowL1]

private lemma so5LinkUInt_col_abs_sum (i j : Fin 2) (r : Fin 4) :
    ∑ c : Fin 4, |(so5LinkUInt i j c r : ℝ)| = (so5LinkColL1 i j r : ℝ) := by
  fin_cases i <;> fin_cases j <;> fin_cases r <;>
    simp [Fin.sum_univ_four, so5LinkUInt, eps2Int, so5LinkColL1]

private def tri64PlaqAFastInt (f : TriState → ℤ) (r : TriState) : ℤ :=
  sumFin2Int fun i0 => sumFin2Int fun i1 => sumFin2Int fun i2 =>
    so5LinkUApply i0 i1 (fun c0 =>
      so5LinkUApply i1 i2 (fun c1 =>
        so5LinkUApply i2 i0 (fun c2 => f (c0, c1, c2)) r.2.2) r.2.1) r.1 +
    so5LinkUTApply i0 i1 (fun c0 =>
      so5LinkUTApply i1 i2 (fun c1 =>
        so5LinkUTApply i2 i0 (fun c2 => f (c0, c1, c2)) r.2.2) r.2.1) r.1

private def tri64PlaqBFastInt (f : TriState → ℤ) (r : TriState) : ℤ :=
  sumFin2Int fun i0 => sumFin2Int fun i1 => sumFin2Int fun i2 =>
    so5LinkUTApply i1 i0 (fun c0 =>
      so5LinkUApply i1 i2 (fun c1 =>
        so5LinkUApply i2 i0 (fun c2 => f (c0, c1, c2)) r.2.2) r.2.1) r.1 +
    so5LinkUApply i1 i0 (fun c0 =>
      so5LinkUTApply i1 i2 (fun c1 =>
        so5LinkUTApply i2 i0 (fun c2 => f (c0, c1, c2)) r.2.2) r.2.1) r.1

private lemma tri64PlaqATwiceInt_mulVec_eq (f : TriState → ℤ) (r : TriState) :
    ∑ c : TriState, tri64PlaqATwiceInt r c * f c = tri64PlaqAFastInt f r := by
  have hUnroll :
      tri64PlaqAFastInt f r =
        ∑ i0 : Fin 2, ∑ i1 : Fin 2, ∑ i2 : Fin 2,
          (so5LinkUApply i0 i1 (fun c0 =>
             so5LinkUApply i1 i2 (fun c1 =>
               so5LinkUApply i2 i0 (fun c2 => f (c0, c1, c2)) r.2.2) r.2.1) r.1 +
           so5LinkUTApply i0 i1 (fun c0 =>
             so5LinkUTApply i1 i2 (fun c1 =>
               so5LinkUTApply i2 i0 (fun c2 => f (c0, c1, c2)) r.2.2) r.2.1) r.1) := by
    simp only [tri64PlaqAFastInt, sumFin2Int, Fin.sum_univ_two]
  rw [hUnroll]
  unfold tri64PlaqATwiceInt
  simp_rw [Finset.sum_mul]
  rw [Finset.sum_comm]
  apply Finset.sum_congr rfl; intro i0 _
  rw [Finset.sum_comm]
  apply Finset.sum_congr rfl; intro i1 _
  rw [Finset.sum_comm]
  apply Finset.sum_congr rfl; intro i2 _
  simp_rw [add_mul, Finset.sum_add_distrib]
  congr 1
  · rw [Fintype.sum_prod_type]
    simp_rw [Fintype.sum_prod_type]
    have hStep :
        (∑ c0 : Fin 4, ∑ c1 : Fin 4, ∑ c2 : Fin 4,
          so5LinkUInt i0 i1 r.1 c0 * so5LinkUInt i1 i2 r.2.1 c1 *
            so5LinkUInt i2 i0 r.2.2 c2 * f (c0, c1, c2)) =
        ∑ c0 : Fin 4, so5LinkUInt i0 i1 r.1 c0 *
          (∑ c1 : Fin 4, so5LinkUInt i1 i2 r.2.1 c1 *
            (∑ c2 : Fin 4, so5LinkUInt i2 i0 r.2.2 c2 * f (c0, c1, c2))) := by
      simp_rw [Finset.mul_sum]
      apply Finset.sum_congr rfl; intro c0 _
      apply Finset.sum_congr rfl; intro c1 _
      apply Finset.sum_congr rfl; intro c2 _
      ring
    rw [hStep]
    simp_rw [so5LinkUInt_row_sum]
  · rw [Fintype.sum_prod_type]
    simp_rw [Fintype.sum_prod_type]
    have hStep :
        (∑ c0 : Fin 4, ∑ c1 : Fin 4, ∑ c2 : Fin 4,
          so5LinkUInt i0 i1 c0 r.1 * so5LinkUInt i1 i2 c1 r.2.1 *
            so5LinkUInt i2 i0 c2 r.2.2 * f (c0, c1, c2)) =
        ∑ c0 : Fin 4, so5LinkUInt i0 i1 c0 r.1 *
          (∑ c1 : Fin 4, so5LinkUInt i1 i2 c1 r.2.1 *
            (∑ c2 : Fin 4, so5LinkUInt i2 i0 c2 r.2.2 * f (c0, c1, c2))) := by
      simp_rw [Finset.mul_sum]
      apply Finset.sum_congr rfl; intro c0 _
      apply Finset.sum_congr rfl; intro c1 _
      apply Finset.sum_congr rfl; intro c2 _
      ring
    rw [hStep]
    simp_rw [so5LinkUInt_col_sum]

private lemma tri64PlaqBTwiceInt_mulVec_eq (f : TriState → ℤ) (r : TriState) :
    ∑ c : TriState, tri64PlaqBTwiceInt r c * f c = tri64PlaqBFastInt f r := by
  have hUnroll :
      tri64PlaqBFastInt f r =
        ∑ i0 : Fin 2, ∑ i1 : Fin 2, ∑ i2 : Fin 2,
          (so5LinkUTApply i1 i0 (fun c0 =>
             so5LinkUApply i1 i2 (fun c1 =>
               so5LinkUApply i2 i0 (fun c2 => f (c0, c1, c2)) r.2.2) r.2.1) r.1 +
           so5LinkUApply i1 i0 (fun c0 =>
             so5LinkUTApply i1 i2 (fun c1 =>
               so5LinkUTApply i2 i0 (fun c2 => f (c0, c1, c2)) r.2.2) r.2.1) r.1) := by
    simp only [tri64PlaqBFastInt, sumFin2Int, Fin.sum_univ_two]
  rw [hUnroll]
  unfold tri64PlaqBTwiceInt so5LinkUDagInt
  simp only [Matrix.transpose_apply]
  simp_rw [Finset.sum_mul]
  rw [Finset.sum_comm]
  apply Finset.sum_congr rfl; intro i0 _
  rw [Finset.sum_comm]
  apply Finset.sum_congr rfl; intro i1 _
  rw [Finset.sum_comm]
  apply Finset.sum_congr rfl; intro i2 _
  simp_rw [add_mul, Finset.sum_add_distrib]
  congr 1
  · rw [Fintype.sum_prod_type]
    simp_rw [Fintype.sum_prod_type]
    have hStep :
        (∑ c0 : Fin 4, ∑ c1 : Fin 4, ∑ c2 : Fin 4,
          so5LinkUInt i1 i0 c0 r.1 * so5LinkUInt i1 i2 r.2.1 c1 *
            so5LinkUInt i2 i0 r.2.2 c2 * f (c0, c1, c2)) =
        ∑ c0 : Fin 4, so5LinkUInt i1 i0 c0 r.1 *
          (∑ c1 : Fin 4, so5LinkUInt i1 i2 r.2.1 c1 *
            (∑ c2 : Fin 4, so5LinkUInt i2 i0 r.2.2 c2 * f (c0, c1, c2))) := by
      simp_rw [Finset.mul_sum]
      apply Finset.sum_congr rfl; intro c0 _
      apply Finset.sum_congr rfl; intro c1 _
      apply Finset.sum_congr rfl; intro c2 _
      ring
    rw [hStep]
    simp_rw [so5LinkUInt_row_sum, so5LinkUInt_col_sum]
  · rw [Fintype.sum_prod_type]
    simp_rw [Fintype.sum_prod_type]
    have hStep :
        (∑ c0 : Fin 4, ∑ c1 : Fin 4, ∑ c2 : Fin 4,
          so5LinkUInt i1 i0 r.1 c0 * so5LinkUInt i1 i2 c1 r.2.1 *
            so5LinkUInt i2 i0 c2 r.2.2 * f (c0, c1, c2)) =
        ∑ c0 : Fin 4, so5LinkUInt i1 i0 r.1 c0 *
          (∑ c1 : Fin 4, so5LinkUInt i1 i2 c1 r.2.1 *
            (∑ c2 : Fin 4, so5LinkUInt i2 i0 c2 r.2.2 * f (c0, c1, c2))) := by
      simp_rw [Finset.mul_sum]
      apply Finset.sum_congr rfl; intro c0 _
      apply Finset.sum_congr rfl; intro c1 _
      apply Finset.sum_congr rfl; intro c2 _
      ring
    rw [hStep]
    simp_rw [so5LinkUInt_row_sum, so5LinkUInt_col_sum]

private lemma weighted_cauchy_schwarz {α : Type*} [Fintype α] (w f : α → ℝ)
    (hw : ∀ x, 0 ≤ w x) :
    (∑ x : α, w x * f x) ^ 2 ≤ (∑ x : α, w x) * (∑ x : α, w x * f x ^ 2) := by
  have hNn : 0 ≤ ∑ x : α, ∑ y : α, w x * w y * (f x - f y) ^ 2 :=
    Finset.sum_nonneg fun x _ => Finset.sum_nonneg fun y _ =>
      mul_nonneg (mul_nonneg (hw x) (hw y)) (sq_nonneg _)
  have hExpand :
      ∑ x : α, ∑ y : α, w x * w y * (f x - f y) ^ 2 =
        2 * (∑ x : α, w x) * (∑ x : α, w x * f x ^ 2) - 2 * (∑ x : α, w x * f x) ^ 2 := by
    have hPt : ∀ x y : α,
        w x * w y * (f x - f y) ^ 2 =
          (w x * f x ^ 2) * w y + w x * (w y * f y ^ 2) - 2 * ((w x * f x) * (w y * f y)) := by
      intro x y; ring
    simp_rw [hPt, Finset.sum_sub_distrib, Finset.sum_add_distrib, ← Finset.mul_sum,
      ← Finset.sum_mul]
    ring
  linarith

private lemma tri64_global_spectral_bound_and_eigenvector :
    (∀ r c : TriState, tri64PlaqATwiceInt r c = tri64PlaqATwiceInt c r) ∧
    (∀ f : TriState → ℝ,
      ∑ r : TriState, tri64PlaqA f r ^ 2 ≤ 2 * ∑ r : TriState, f r ^ 2) ∧
    (tri64MaxEigVec ≠ 0 ∧
      ∀ r : TriState, tri64PlaqA tri64MaxEigVec r = Real.sqrt 2 * tri64MaxEigVec r) := by
  have hSymm : ∀ r c : TriState, tri64PlaqATwiceInt r c = tri64PlaqATwiceInt c r := by
    intro r c
    unfold tri64PlaqATwiceInt
    apply Finset.sum_congr rfl; intro i0 _
    apply Finset.sum_congr rfl; intro i1 _
    apply Finset.sum_congr rfl; intro i2 _
    ring
  have hRowL1BoundNat : ∀ r0 r1 r2 : Fin 4,
      (sumFin2Nat fun i0 => sumFin2Nat fun i1 => sumFin2Nat fun i2 =>
        so5LinkRowL1 i0 i1 r0 * so5LinkRowL1 i1 i2 r1 * so5LinkRowL1 i2 i0 r2 +
        so5LinkColL1 i0 i1 r0 * so5LinkColL1 i1 i2 r1 * so5LinkColL1 i2 i0 r2) ≤ 4 := by
    decide
  have hRowL1 : ∀ r : TriState,
      ∑ c : TriState, |(tri64PlaqATwiceInt r c : ℝ)| ≤ 4 := by
    intro r
    have hEntryLe : ∀ c : TriState,
        |(tri64PlaqATwiceInt r c : ℝ)| ≤
          ∑ i0 : Fin 2, ∑ i1 : Fin 2, ∑ i2 : Fin 2,
            (|(so5LinkUInt i0 i1 r.1 c.1 : ℝ)| * |(so5LinkUInt i1 i2 r.2.1 c.2.1 : ℝ)| *
               |(so5LinkUInt i2 i0 r.2.2 c.2.2 : ℝ)| +
             |(so5LinkUInt i0 i1 c.1 r.1 : ℝ)| * |(so5LinkUInt i1 i2 c.2.1 r.2.1 : ℝ)| *
               |(so5LinkUInt i2 i0 c.2.2 r.2.2 : ℝ)|) := by
      intro c
      unfold tri64PlaqATwiceInt
      simp only [Int.cast_sum, Int.cast_add, Int.cast_mul]
      refine le_trans (Finset.abs_sum_le_sum_abs _ _) ?_
      apply Finset.sum_le_sum; intro i0 _
      refine le_trans (Finset.abs_sum_le_sum_abs _ _) ?_
      apply Finset.sum_le_sum; intro i1 _
      refine le_trans (Finset.abs_sum_le_sum_abs _ _) ?_
      apply Finset.sum_le_sum; intro i2 _
      refine le_trans (abs_add_le _ _) ?_
      simp only [abs_mul]
      exact le_refl _
    have hSumLe :
        ∑ c : TriState, |(tri64PlaqATwiceInt r c : ℝ)| ≤
          ∑ i0 : Fin 2, ∑ i1 : Fin 2, ∑ i2 : Fin 2,
            ((so5LinkRowL1 i0 i1 r.1 : ℝ) * (so5LinkRowL1 i1 i2 r.2.1 : ℝ) *
               (so5LinkRowL1 i2 i0 r.2.2 : ℝ) +
             (so5LinkColL1 i0 i1 r.1 : ℝ) * (so5LinkColL1 i1 i2 r.2.1 : ℝ) *
               (so5LinkColL1 i2 i0 r.2.2 : ℝ)) := by
      refine le_trans (Finset.sum_le_sum fun c _ => hEntryLe c) ?_
      rw [Finset.sum_comm]
      apply le_of_eq
      apply Finset.sum_congr rfl; intro i0 _
      rw [Finset.sum_comm]
      apply Finset.sum_congr rfl; intro i1 _
      rw [Finset.sum_comm]
      apply Finset.sum_congr rfl; intro i2 _
      rw [Finset.sum_add_distrib]
      congr 1
      · rw [Fintype.sum_prod_type]
        simp_rw [Fintype.sum_prod_type]
        have hFac :
            (∑ c0 : Fin 4, ∑ c1 : Fin 4, ∑ c2 : Fin 4,
              |(so5LinkUInt i0 i1 r.1 c0 : ℝ)| * |(so5LinkUInt i1 i2 r.2.1 c1 : ℝ)| *
                |(so5LinkUInt i2 i0 r.2.2 c2 : ℝ)|) =
            (∑ c0 : Fin 4, |(so5LinkUInt i0 i1 r.1 c0 : ℝ)|) *
            (∑ c1 : Fin 4, |(so5LinkUInt i1 i2 r.2.1 c1 : ℝ)|) *
            (∑ c2 : Fin 4, |(so5LinkUInt i2 i0 r.2.2 c2 : ℝ)|) := by
          simp_rw [← Finset.mul_sum, ← Finset.sum_mul]
          congr 1
          simp_rw [← Finset.mul_sum, ← Finset.sum_mul]
        rw [hFac, so5LinkUInt_row_abs_sum, so5LinkUInt_row_abs_sum, so5LinkUInt_row_abs_sum]
      · rw [Fintype.sum_prod_type]
        simp_rw [Fintype.sum_prod_type]
        have hFac :
            (∑ c0 : Fin 4, ∑ c1 : Fin 4, ∑ c2 : Fin 4,
              |(so5LinkUInt i0 i1 c0 r.1 : ℝ)| * |(so5LinkUInt i1 i2 c1 r.2.1 : ℝ)| *
                |(so5LinkUInt i2 i0 c2 r.2.2 : ℝ)|) =
            (∑ c0 : Fin 4, |(so5LinkUInt i0 i1 c0 r.1 : ℝ)|) *
            (∑ c1 : Fin 4, |(so5LinkUInt i1 i2 c1 r.2.1 : ℝ)|) *
            (∑ c2 : Fin 4, |(so5LinkUInt i2 i0 c2 r.2.2 : ℝ)|) := by
          simp_rw [← Finset.mul_sum, ← Finset.sum_mul]
          congr 1
          simp_rw [← Finset.mul_sum, ← Finset.sum_mul]
        rw [hFac, so5LinkUInt_col_abs_sum, so5LinkUInt_col_abs_sum, so5LinkUInt_col_abs_sum]
    have hNatCast :
        (∑ i0 : Fin 2, ∑ i1 : Fin 2, ∑ i2 : Fin 2,
          ((so5LinkRowL1 i0 i1 r.1 : ℝ) * (so5LinkRowL1 i1 i2 r.2.1 : ℝ) *
             (so5LinkRowL1 i2 i0 r.2.2 : ℝ) +
           (so5LinkColL1 i0 i1 r.1 : ℝ) * (so5LinkColL1 i1 i2 r.2.1 : ℝ) *
             (so5LinkColL1 i2 i0 r.2.2 : ℝ))) ≤ 4 := by
      have hB : ((sumFin2Nat fun i0 => sumFin2Nat fun i1 => sumFin2Nat fun i2 =>
          so5LinkRowL1 i0 i1 r.1 * so5LinkRowL1 i1 i2 r.2.1 * so5LinkRowL1 i2 i0 r.2.2 +
          so5LinkColL1 i0 i1 r.1 * so5LinkColL1 i1 i2 r.2.1 * so5LinkColL1 i2 i0 r.2.2 : ℕ) : ℝ) ≤ 4 := by
        exact_mod_cast hRowL1BoundNat r.1 r.2.1 r.2.2
      simpa only [sumFin2Nat, Fin.sum_univ_two, Nat.cast_add, Nat.cast_mul] using hB
    exact le_trans hSumLe hNatCast
  have hBound : ∀ f : TriState → ℝ,
      ∑ r : TriState, tri64PlaqA f r ^ 2 ≤ 2 * ∑ r : TriState, f r ^ 2 := by
    intro f
    have hRowSq : ∀ r : TriState,
        (∑ c : TriState, (tri64PlaqATwiceInt r c : ℝ) * f c) ^ 2 ≤
          4 * ∑ c : TriState, |(tri64PlaqATwiceInt r c : ℝ)| * f c ^ 2 := by
      intro r
      have hAbsLe :
          |∑ c : TriState, (tri64PlaqATwiceInt r c : ℝ) * f c| ≤
            ∑ c : TriState, |(tri64PlaqATwiceInt r c : ℝ)| * |f c| := by
        calc
          |∑ c : TriState, (tri64PlaqATwiceInt r c : ℝ) * f c|
              ≤ ∑ c : TriState, |(tri64PlaqATwiceInt r c : ℝ) * f c| := Finset.abs_sum_le_sum_abs _ _
          _ = ∑ c : TriState, |(tri64PlaqATwiceInt r c : ℝ)| * |f c| := by
                apply Finset.sum_congr rfl; intro c _; rw [abs_mul]
      have hSqLe :
          (∑ c : TriState, (tri64PlaqATwiceInt r c : ℝ) * f c) ^ 2 ≤
            (∑ c : TriState, |(tri64PlaqATwiceInt r c : ℝ)| * |f c|) ^ 2 := by
        rw [← sq_abs (∑ c : TriState, (tri64PlaqATwiceInt r c : ℝ) * f c)]
        exact pow_le_pow_left₀ (abs_nonneg _) hAbsLe 2
      have hCS := weighted_cauchy_schwarz
        (fun c => |(tri64PlaqATwiceInt r c : ℝ)|) (fun c => |f c|) (fun _ => abs_nonneg _)
      have hSqAbs :
          (∑ c : TriState, |(tri64PlaqATwiceInt r c : ℝ)| * |f c| ^ 2) =
            ∑ c : TriState, |(tri64PlaqATwiceInt r c : ℝ)| * f c ^ 2 := by
        apply Finset.sum_congr rfl; intro c _; rw [sq_abs]
      rw [hSqAbs] at hCS
      have hNn : 0 ≤ ∑ c : TriState, |(tri64PlaqATwiceInt r c : ℝ)| * f c ^ 2 :=
        Finset.sum_nonneg fun c _ => mul_nonneg (abs_nonneg _) (sq_nonneg _)
      calc
        (∑ c : TriState, (tri64PlaqATwiceInt r c : ℝ) * f c) ^ 2
            ≤ (∑ c : TriState, |(tri64PlaqATwiceInt r c : ℝ)|) *
                (∑ c : TriState, |(tri64PlaqATwiceInt r c : ℝ)| * f c ^ 2) := le_trans hSqLe hCS
        _ ≤ 4 * (∑ c : TriState, |(tri64PlaqATwiceInt r c : ℝ)| * f c ^ 2) :=
              mul_le_mul_of_nonneg_right (hRowL1 r) hNn
    have hTotalInt :
        ∑ r : TriState, (∑ c : TriState, (tri64PlaqATwiceInt r c : ℝ) * f c) ^ 2 ≤
          16 * ∑ c : TriState, f c ^ 2 := by
      calc
        ∑ r : TriState, (∑ c : TriState, (tri64PlaqATwiceInt r c : ℝ) * f c) ^ 2
            ≤ ∑ r : TriState, 4 * ∑ c : TriState, |(tri64PlaqATwiceInt r c : ℝ)| * f c ^ 2 :=
              Finset.sum_le_sum (fun r _ => hRowSq r)
        _ = 4 * ∑ c : TriState, (∑ r : TriState, |(tri64PlaqATwiceInt c r : ℝ)|) * f c ^ 2 := by
              rw [← Finset.mul_sum, Finset.sum_comm]
              congr 1
              apply Finset.sum_congr rfl; intro c _
              rw [Finset.sum_mul]
              apply Finset.sum_congr rfl; intro r _
              rw [hSymm r c]
        _ ≤ 4 * ∑ c : TriState, 4 * f c ^ 2 := by
              apply mul_le_mul_of_nonneg_left _ (by norm_num)
              apply Finset.sum_le_sum; intro c _
              exact mul_le_mul_of_nonneg_right (hRowL1 c) (sq_nonneg _)
        _ = 16 * ∑ c : TriState, f c ^ 2 := by
              rw [← Finset.mul_sum]; ring
    have hScale :
        ∑ r : TriState, tri64PlaqA f r ^ 2 =
          ((1 : ℝ) / 8) * ∑ r : TriState, (∑ c : TriState, (tri64PlaqATwiceInt r c : ℝ) * f c) ^ 2 := by
      unfold tri64PlaqA
      rw [Finset.mul_sum]
      apply Finset.sum_congr rfl; intro r _
      have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
      rw [mul_pow, one_div, inv_pow, mul_pow, hSq2]
      ring
    rw [hScale]
    linarith
  have hEigIntDef : ∀ s : TriState,
      let vInt : TriState → ℤ := fun t =>
        match t.1.val, t.2.1.val, t.2.2.val with
        | 3, 0, 0 => 1
        | 1, 2, 2 => 1
        | 0, 2, 3 => -1
        | 2, 1, 0 => -1
        | _, _, _ => 0
      tri64PlaqAFastInt vInt s = 4 * vInt s := by
    decide
  have hEigNe : tri64MaxEigVec ≠ 0 := by
    intro h0
    have hAt := congrFun h0 (3, 0, 0)
    simp [tri64MaxEigVec] at hAt
  have hEig : ∀ r : TriState, tri64PlaqA tri64MaxEigVec r = Real.sqrt 2 * tri64MaxEigVec r := by
    intro r
    let vInt : TriState → ℤ := fun t =>
      match t.1.val, t.2.1.val, t.2.2.val with
      | 3, 0, 0 => 1
      | 1, 2, 2 => 1
      | 0, 2, 3 => -1
      | 2, 1, 0 => -1
      | _, _, _ => 0
    have hCastV : ∀ t : TriState, tri64MaxEigVec t = (vInt t : ℝ) := by
      intro t
      rcases t with ⟨a, b, c⟩
      fin_cases a <;> fin_cases b <;> fin_cases c <;> simp [tri64MaxEigVec, vInt]
    unfold tri64PlaqA
    have hSumEq :
        (∑ c : TriState, (tri64PlaqATwiceInt r c : ℝ) * tri64MaxEigVec c) =
          4 * (vInt r : ℝ) := by
      have hInt : ∑ c : TriState, tri64PlaqATwiceInt r c * vInt c = 4 * vInt r := by
        rw [tri64PlaqATwiceInt_mulVec_eq]
        exact hEigIntDef r
      have hCast : ((∑ c : TriState, tri64PlaqATwiceInt r c * vInt c : ℤ) : ℝ) =
          ((4 * vInt r : ℤ) : ℝ) := by
        exact_mod_cast hInt
      simp only [Int.cast_sum, Int.cast_mul, Int.cast_ofNat] at hCast
      simpa [hCastV] using hCast
    rw [hSumEq, hCastV r]
    have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    have hSqrt2Ne : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
    field_simp [hSqrt2Ne]
    rw [hSq2]
    ring
  exact ⟨hSymm, hBound, hEigNe, hEig⟩

private lemma diamond_basis_gram_int : ∀ p q : Fin 5,
    (∑ s0 : Fin 4, ∑ s1 : Fin 4, ∑ s2 : Fin 4, ∑ s3 : Fin 4, ∑ s4 : Fin 4,
      diamondBasisInt p (s0, s1, s2, s3, s4) * diamondBasisInt q (s0, s1, s2, s3, s4)) =
    if p = q then (if p = 4 then 12 else 4) else 0 := by
  decide

private lemma diamond_basis_gauss_p (p : Fin 5) :
    ∀ s0 s1 s2 s3 s4 : Fin 4,
      let s : DiamondState := (s0, s1, s2, s3, s4)
      diamondGauss2V1z (diamondBasisInt p) s = 0 ∧
      diamondGauss2V1x (diamondBasisInt p) s = 0 ∧
      diamondGauss2V2z (diamondBasisInt p) s = 0 ∧
      diamondGauss2V2x (diamondBasisInt p) s = 0 ∧
      diamondGauss2V3z (diamondBasisInt p) s = 0 ∧
      diamondGauss2V3x (diamondBasisInt p) s = 0 ∧
      diamondGauss2V0z (diamondBasisInt p) s = diamondBasisInt p s := by
  fin_cases p
  · decide
  · decide
  · decide
  · decide
  · decide

private lemma diamond_triA_act0 : ∀ s0 s1 s2 s3 s4 : Fin 4,
    tri64PlaqAFastInt (fun c => diamondBasisInt 0 (c.1, c.2.1, c.2.2, s3, s4)) (s0, s1, s2) =
      4 * diamondBasisInt 1 (s0, s1, s2, s3, s4) := by decide

private lemma diamond_triA_act1 : ∀ s0 s1 s2 s3 s4 : Fin 4,
    tri64PlaqAFastInt (fun c => diamondBasisInt 1 (c.1, c.2.1, c.2.2, s3, s4)) (s0, s1, s2) =
      4 * diamondBasisInt 0 (s0, s1, s2, s3, s4) := by decide

private lemma diamond_triA_act2 : ∀ s0 s1 s2 s3 s4 : Fin 4,
    tri64PlaqAFastInt (fun c => diamondBasisInt 2 (c.1, c.2.1, c.2.2, s3, s4)) (s0, s1, s2) =
      2 * diamondBasisInt 3 (s0, s1, s2, s3, s4) -
        2 * diamondBasisInt 4 (s0, s1, s2, s3, s4) := by decide

private lemma diamond_triA_act3 : ∀ s0 s1 s2 s3 s4 : Fin 4,
    tri64PlaqAFastInt (fun c => diamondBasisInt 3 (c.1, c.2.1, c.2.2, s3, s4)) (s0, s1, s2) =
      2 * diamondBasisInt 2 (s0, s1, s2, s3, s4) := by decide

private lemma diamond_triA_act4 : ∀ s0 s1 s2 s3 s4 : Fin 4,
    tri64PlaqAFastInt (fun c => diamondBasisInt 4 (c.1, c.2.1, c.2.2, s3, s4)) (s0, s1, s2) =
      -6 * diamondBasisInt 2 (s0, s1, s2, s3, s4) := by decide

private lemma diamond_basis_triA_action_int :
    ∀ s : DiamondState,
      tri64PlaqAFastInt (fun c => diamondBasisInt 0 (c.1, c.2.1, c.2.2, s.2.2.2.1, s.2.2.2.2))
        (s.1, s.2.1, s.2.2.1) = 4 * diamondBasisInt 1 s ∧
      tri64PlaqAFastInt (fun c => diamondBasisInt 1 (c.1, c.2.1, c.2.2, s.2.2.2.1, s.2.2.2.2))
        (s.1, s.2.1, s.2.2.1) = 4 * diamondBasisInt 0 s ∧
      tri64PlaqAFastInt (fun c => diamondBasisInt 2 (c.1, c.2.1, c.2.2, s.2.2.2.1, s.2.2.2.2))
        (s.1, s.2.1, s.2.2.1) = 2 * diamondBasisInt 3 s - 2 * diamondBasisInt 4 s ∧
      tri64PlaqAFastInt (fun c => diamondBasisInt 3 (c.1, c.2.1, c.2.2, s.2.2.2.1, s.2.2.2.2))
        (s.1, s.2.1, s.2.2.1) = 2 * diamondBasisInt 2 s ∧
      tri64PlaqAFastInt (fun c => diamondBasisInt 4 (c.1, c.2.1, c.2.2, s.2.2.2.1, s.2.2.2.2))
        (s.1, s.2.1, s.2.2.1) = -6 * diamondBasisInt 2 s :=
  fun ⟨s0, s1, s2, s3, s4⟩ =>
    ⟨diamond_triA_act0 s0 s1 s2 s3 s4, diamond_triA_act1 s0 s1 s2 s3 s4,
      diamond_triA_act2 s0 s1 s2 s3 s4, diamond_triA_act3 s0 s1 s2 s3 s4,
      diamond_triA_act4 s0 s1 s2 s3 s4⟩

private lemma diamond_triB_act0 : ∀ s0 s1 s2 s3 s4 : Fin 4,
    tri64PlaqBFastInt (fun c => diamondBasisInt 0 (c.1, s1, s2, c.2.1, c.2.2)) (s0, s3, s4) =
      4 * diamondBasisInt 2 (s0, s1, s2, s3, s4) := by decide

private lemma diamond_triB_act1 : ∀ s0 s1 s2 s3 s4 : Fin 4,
    tri64PlaqBFastInt (fun c => diamondBasisInt 1 (c.1, s1, s2, c.2.1, c.2.2)) (s0, s3, s4) =
      2 * diamondBasisInt 3 (s0, s1, s2, s3, s4) +
        2 * diamondBasisInt 4 (s0, s1, s2, s3, s4) := by decide

private lemma diamond_triB_act2 : ∀ s0 s1 s2 s3 s4 : Fin 4,
    tri64PlaqBFastInt (fun c => diamondBasisInt 2 (c.1, s1, s2, c.2.1, c.2.2)) (s0, s3, s4) =
      4 * diamondBasisInt 0 (s0, s1, s2, s3, s4) := by decide

private lemma diamond_triB_act3 : ∀ s0 s1 s2 s3 s4 : Fin 4,
    tri64PlaqBFastInt (fun c => diamondBasisInt 3 (c.1, s1, s2, c.2.1, c.2.2)) (s0, s3, s4) =
      2 * diamondBasisInt 1 (s0, s1, s2, s3, s4) := by decide

private lemma diamond_triB_act4 : ∀ s0 s1 s2 s3 s4 : Fin 4,
    tri64PlaqBFastInt (fun c => diamondBasisInt 4 (c.1, s1, s2, c.2.1, c.2.2)) (s0, s3, s4) =
      6 * diamondBasisInt 1 (s0, s1, s2, s3, s4) := by decide

private lemma diamond_basis_triB_action_int :
    ∀ s : DiamondState,
      tri64PlaqBFastInt (fun c => diamondBasisInt 0 (c.1, s.2.1, s.2.2.1, c.2.1, c.2.2))
        (s.1, s.2.2.2.1, s.2.2.2.2) = 4 * diamondBasisInt 2 s ∧
      tri64PlaqBFastInt (fun c => diamondBasisInt 1 (c.1, s.2.1, s.2.2.1, c.2.1, c.2.2))
        (s.1, s.2.2.2.1, s.2.2.2.2) = 2 * diamondBasisInt 3 s + 2 * diamondBasisInt 4 s ∧
      tri64PlaqBFastInt (fun c => diamondBasisInt 2 (c.1, s.2.1, s.2.2.1, c.2.1, c.2.2))
        (s.1, s.2.2.2.1, s.2.2.2.2) = 4 * diamondBasisInt 0 s ∧
      tri64PlaqBFastInt (fun c => diamondBasisInt 3 (c.1, s.2.1, s.2.2.1, c.2.1, c.2.2))
        (s.1, s.2.2.2.1, s.2.2.2.2) = 2 * diamondBasisInt 1 s ∧
      tri64PlaqBFastInt (fun c => diamondBasisInt 4 (c.1, s.2.1, s.2.2.1, c.2.1, c.2.2))
        (s.1, s.2.2.2.1, s.2.2.2.2) = 6 * diamondBasisInt 1 s :=
  fun ⟨s0, s1, s2, s3, s4⟩ =>
    ⟨diamond_triB_act0 s0 s1 s2 s3 s4, diamond_triB_act1 s0 s1 s2 s3 s4,
      diamond_triB_act2 s0 s1 s2 s3 s4, diamond_triB_act3 s0 s1 s2 s3 s4,
      diamond_triB_act4 s0 s1 s2 s3 s4⟩

private lemma fin5_val3 : (3 : Fin 5).val = 3 := rfl
private lemma fin5_val4 : (4 : Fin 5).val = 4 := rfl

private lemma diamond_5x5_spectral_bounds :
    (diamondTriA5)ᵀ = diamondTriA5 ∧
    (diamondTriB5)ᵀ = diamondTriB5 ∧
    diamondTriA5 * diamondTriB5 ≠ diamondTriB5 * diamondTriA5 ∧
    (diamondTriA5 * diamondTriB5) 1 2 = 2 ∧
    (diamondTriB5 * diamondTriA5) 1 2 = -1 ∧
    (∀ w : Fin 5 → ℝ,
      ∑ i : Fin 5, (diamondTriA5.mulVec w i) ^ 2 ≤ 2 * ∑ i : Fin 5, (w i) ^ 2) ∧
    (∀ w : Fin 5 → ℝ,
      ∑ i : Fin 5, (diamondTriB5.mulVec w i) ^ 2 ≤ 2 * ∑ i : Fin 5, (w i) ^ 2) ∧
    (diamondTriA5.mulVec ![1, 1, 0, 0, 0] = Real.sqrt 2 • ![1, 1, 0, 0, 0]) ∧
    (diamondTriB5.mulVec ![1, 0, 1, 0, 0] = Real.sqrt 2 • ![1, 0, 1, 0, 0]) ∧
    (∀ w : Fin 5 → ℝ,
      ∑ i : Fin 5, ((diamondTriA5 + diamondTriB5).mulVec w i) ^ 2 ≤
        5 * ∑ i : Fin 5, (w i) ^ 2) ∧
    diamondMaxVec5 ≠ 0 ∧
    (diamondTriA5 + diamondTriB5).mulVec diamondMaxVec5 = Real.sqrt 5 • diamondMaxVec5 := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hPow4 : Real.sqrt 2 ^ 4 = 4 := by
    rw [show Real.sqrt 2 ^ 4 = (Real.sqrt 2 ^ 2) ^ 2 by ring, hSq2]; norm_num
  have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hSq5 : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hSqrt2Ne : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have hSymmA5 : (diamondTriA5)ᵀ = diamondTriA5 := by
    ext r c; fin_cases r <;> fin_cases c <;> simp [diamondTriA5]
  have hSymmB5 : (diamondTriB5)ᵀ = diamondTriB5 := by
    ext r c; fin_cases r <;> fin_cases c <;> simp [diamondTriB5]
  have hAB12 : (diamondTriA5 * diamondTriB5) 1 2 = 2 := by
    simp only [Matrix.mul_apply, Fin.sum_univ_five, diamondTriA5, diamondTriB5, Matrix.of_apply,
      Fin.val_zero, Fin.val_one, Fin.val_two, fin5_val3, fin5_val4]
    ring_nf
    exact hSq2
  have hBA12 : (diamondTriB5 * diamondTriA5) 1 2 = -1 := by
    simp only [Matrix.mul_apply, Fin.sum_univ_five, diamondTriA5, diamondTriB5, Matrix.of_apply,
      Fin.val_zero, Fin.val_one, Fin.val_two, fin5_val3, fin5_val4]
    calc
      (0 : ℝ) * 0 + 0 * 0 + 0 * 0 + 1 / Real.sqrt 2 * (1 / Real.sqrt 2) +
          Real.sqrt 3 / Real.sqrt 2 * -(Real.sqrt 3 / Real.sqrt 2)
        = (1 - Real.sqrt 3 ^ 2) / Real.sqrt 2 ^ 2 := by ring
      _ = -1 := by rw [hSq2, hSq3]; norm_num
  have hNonComm : diamondTriA5 * diamondTriB5 ≠ diamondTriB5 * diamondTriA5 := by
    intro hEq
    have h12 := congrFun (congrFun hEq 1) 2
    rw [hAB12, hBA12] at h12
    norm_num at h12
  have hBoundA5 : ∀ w : Fin 5 → ℝ,
      ∑ i : Fin 5, (diamondTriA5.mulVec w i) ^ 2 ≤ 2 * ∑ i : Fin 5, (w i) ^ 2 := by
    intro w
    simp only [Fin.sum_univ_five, Matrix.mulVec, dotProduct, diamondTriA5, Matrix.of_apply,
      Fin.val_zero, Fin.val_one, Fin.val_two, fin5_val3, fin5_val4, zero_mul, zero_add, add_zero]
    have hDiff :
        2 * (w 0 ^ 2 + w 1 ^ 2 + w 2 ^ 2 + w 3 ^ 2 + w 4 ^ 2) -
          ((Real.sqrt 2 * w 1) ^ 2 + (Real.sqrt 2 * w 0) ^ 2 +
            (1 / Real.sqrt 2 * w 3 + -(Real.sqrt 3 / Real.sqrt 2) * w 4) ^ 2 +
            (1 / Real.sqrt 2 * w 2) ^ 2 + (-(Real.sqrt 3 / Real.sqrt 2) * w 2) ^ 2) =
          (Real.sqrt 3 * w 3 + w 4) ^ 2 / 2 := by
      field_simp [hSqrt2Ne]
      ring_nf
      rw [hPow4, hSq2, hSq3]
      ring
    linarith [sq_nonneg (Real.sqrt 3 * w 3 + w 4)]
  have hBoundB5 : ∀ w : Fin 5 → ℝ,
      ∑ i : Fin 5, (diamondTriB5.mulVec w i) ^ 2 ≤ 2 * ∑ i : Fin 5, (w i) ^ 2 := by
    intro w
    simp only [Fin.sum_univ_five, Matrix.mulVec, dotProduct, diamondTriB5, Matrix.of_apply,
      Fin.val_zero, Fin.val_one, Fin.val_two, fin5_val3, fin5_val4, zero_mul, zero_add, add_zero]
    have hDiff :
        2 * (w 0 ^ 2 + w 1 ^ 2 + w 2 ^ 2 + w 3 ^ 2 + w 4 ^ 2) -
          ((Real.sqrt 2 * w 2) ^ 2 +
            (1 / Real.sqrt 2 * w 3 + Real.sqrt 3 / Real.sqrt 2 * w 4) ^ 2 +
            (Real.sqrt 2 * w 0) ^ 2 +
            (1 / Real.sqrt 2 * w 1) ^ 2 + (Real.sqrt 3 / Real.sqrt 2 * w 1) ^ 2) =
          (Real.sqrt 3 * w 3 - w 4) ^ 2 / 2 := by
      field_simp [hSqrt2Ne]
      ring_nf
      rw [hPow4, hSq2, hSq3]
      ring
    linarith [sq_nonneg (Real.sqrt 3 * w 3 - w 4)]
  have hEigA5 : diamondTriA5.mulVec ![1, 1, 0, 0, 0] = Real.sqrt 2 • ![1, 1, 0, 0, 0] := by
    ext i
    fin_cases i <;>
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_five, diamondTriA5]
  have hEigB5 : diamondTriB5.mulVec ![1, 0, 1, 0, 0] = Real.sqrt 2 • ![1, 0, 1, 0, 0] := by
    ext i
    fin_cases i <;>
      simp [Matrix.mulVec, dotProduct, Fin.sum_univ_five, diamondTriB5]
  have hBoundSum5 : ∀ w : Fin 5 → ℝ,
      ∑ i : Fin 5, ((diamondTriA5 + diamondTriB5).mulVec w i) ^ 2 ≤
        5 * ∑ i : Fin 5, (w i) ^ 2 := by
    intro w
    simp only [Fin.sum_univ_five, Matrix.mulVec, dotProduct, Matrix.add_apply,
      diamondTriA5, diamondTriB5, Matrix.of_apply,
      Fin.val_zero, Fin.val_one, Fin.val_two, fin5_val3, fin5_val4, zero_add, add_zero, zero_mul]
    have hDiff :
        5 * (w 0 ^ 2 + w 1 ^ 2 + w 2 ^ 2 + w 3 ^ 2 + w 4 ^ 2) -
          ((Real.sqrt 2 * w 1 + Real.sqrt 2 * w 2) ^ 2 +
           (Real.sqrt 2 * w 0 + (1 / Real.sqrt 2 * w 3 + Real.sqrt 3 / Real.sqrt 2 * w 4)) ^ 2 +
           (Real.sqrt 2 * w 0 + (1 / Real.sqrt 2 * w 3 + -(Real.sqrt 3 / Real.sqrt 2) * w 4)) ^ 2 +
           (1 / Real.sqrt 2 * w 1 + 1 / Real.sqrt 2 * w 2) ^ 2 +
           (Real.sqrt 3 / Real.sqrt 2 * w 1 + -(Real.sqrt 3 / Real.sqrt 2) * w 2) ^ 2) =
          (w 0 - 2 * w 3) ^ 2 + (w 1 - w 2) ^ 2 + 2 * w 4 ^ 2 := by
      field_simp [hSqrt2Ne]
      ring_nf
      rw [hPow4, hSq2, hSq3]
      ring
    linarith [sq_nonneg (w 0 - 2 * w 3), sq_nonneg (w 1 - w 2), sq_nonneg (w 4)]
  have hMaxNe5 : diamondMaxVec5 ≠ 0 := by
    intro h0
    have hAt0 := congrFun h0 0
    simp [diamondMaxVec5] at hAt0
  have hEigSum5 :
      (diamondTriA5 + diamondTriB5).mulVec diamondMaxVec5 = Real.sqrt 5 • diamondMaxVec5 := by
    have hV0 : diamondMaxVec5 0 = 2 * Real.sqrt 2 := rfl
    have hV1 : diamondMaxVec5 1 = Real.sqrt 5 := rfl
    have hV2 : diamondMaxVec5 2 = Real.sqrt 5 := rfl
    have hV3 : diamondMaxVec5 3 = Real.sqrt 2 := rfl
    have hV4 : diamondMaxVec5 4 = 0 := rfl
    ext i
    have hI : i = 0 ∨ i = 1 ∨ i = 2 ∨ i = 3 ∨ i = 4 := by
      fin_cases i <;> simp
    rcases hI with rfl | rfl | rfl | rfl | rfl
    · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, Matrix.add_apply,
        diamondTriA5, diamondTriB5, Matrix.of_apply, Pi.smul_apply, smul_eq_mul,
        Fin.val_zero, Fin.val_one, Fin.val_two, fin5_val3, fin5_val4,
        hV0, hV1, hV2, hV3, hV4]
      ring
    · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, Matrix.add_apply,
        diamondTriA5, diamondTriB5, Matrix.of_apply, Pi.smul_apply, smul_eq_mul,
        Fin.val_zero, Fin.val_one, Fin.val_two, fin5_val3, fin5_val4,
        hV0, hV1, hV2, hV3, hV4]
      have h1 : (0 + 1 / Real.sqrt 2) * Real.sqrt 2 = 1 := by
        rw [zero_add, one_div_mul_cancel hSqrt2Ne]
      rw [h1]
      ring_nf
      rw [hSq2, hSq5]
      norm_num
    · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, Matrix.add_apply,
        diamondTriA5, diamondTriB5, Matrix.of_apply, Pi.smul_apply, smul_eq_mul,
        Fin.val_zero, Fin.val_one, Fin.val_two, fin5_val3, fin5_val4,
        hV0, hV1, hV2, hV3, hV4]
      have h2 : (1 / Real.sqrt 2 + 0) * Real.sqrt 2 = 1 := by
        rw [add_zero, one_div_mul_cancel hSqrt2Ne]
      rw [h2]
      ring_nf
      rw [hSq2, hSq5]
      norm_num
    · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, Matrix.add_apply,
        diamondTriA5, diamondTriB5, Matrix.of_apply, Pi.smul_apply, smul_eq_mul,
        Fin.val_zero, Fin.val_one, Fin.val_two, fin5_val3, fin5_val4,
        hV0, hV1, hV2, hV3, hV4]
      field_simp [hSqrt2Ne]
      ring_nf
      rw [hSq2]
      ring
    · simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_five, Matrix.add_apply,
        diamondTriA5, diamondTriB5, Matrix.of_apply, Pi.smul_apply, smul_eq_mul,
        Fin.val_zero, Fin.val_one, Fin.val_two, fin5_val3, fin5_val4,
        hV0, hV1, hV2, hV3, hV4]
      ring
  exact ⟨hSymmA5, hSymmB5, hNonComm, hAB12, hBA12, hBoundA5, hBoundB5, hEigA5, hEigB5,
    hBoundSum5, hMaxNe5, hEigSum5⟩

private lemma diamond_5d_subspace_embedding_and_monogamy :
    -- (1) Orthonormality & exact SU(2) Gauss invariance on all 1,024 diamond states
    (∀ p q : Fin 5,
      (∑ s : DiamondState, diamondBasis p s * diamondBasis q s) = if p = q then 1 else 0) ∧
    (∀ (p : Fin 5) (s : DiamondState),
      diamondGauss2V1z (diamondBasisInt p) s = 0 ∧
      diamondGauss2V1x (diamondBasisInt p) s = 0 ∧
      diamondGauss2V2z (diamondBasisInt p) s = 0 ∧
      diamondGauss2V2x (diamondBasisInt p) s = 0 ∧
      diamondGauss2V3z (diamondBasisInt p) s = 0 ∧
      diamondGauss2V3x (diamondBasisInt p) s = 0 ∧
      diamondGauss2V0z (diamondBasisInt p) s = diamondBasisInt p s) ∧
    -- (2) Exact invariance of span(diamondBasis) under full 1,024-state Tri_A and Tri_B
    (∀ (q : Fin 5) (s : DiamondState),
      diamondTriA (diamondBasis q) s = ∑ p : Fin 5, diamondTriA5 p q * diamondBasis p s ∧
      diamondTriB (diamondBasis q) s = ∑ p : Fin 5, diamondTriB5 p q * diamondBasis p s) ∧
    -- (3) Exact 5x5 Hermitian symmetry, strict non-commutativity, single-tri √2, diamond √5
    ((diamondTriA5)ᵀ = diamondTriA5 ∧
     (diamondTriB5)ᵀ = diamondTriB5 ∧
     diamondTriA5 * diamondTriB5 ≠ diamondTriB5 * diamondTriA5 ∧
     (diamondTriA5 * diamondTriB5) 1 2 = 2 ∧
     (diamondTriB5 * diamondTriA5) 1 2 = -1 ∧
     (∀ w : Fin 5 → ℝ,
       ∑ i : Fin 5, (diamondTriA5.mulVec w i) ^ 2 ≤ 2 * ∑ i : Fin 5, (w i) ^ 2) ∧
     (∀ w : Fin 5 → ℝ,
       ∑ i : Fin 5, (diamondTriB5.mulVec w i) ^ 2 ≤ 2 * ∑ i : Fin 5, (w i) ^ 2) ∧
     (diamondTriA5.mulVec ![1, 1, 0, 0, 0] = Real.sqrt 2 • ![1, 1, 0, 0, 0]) ∧
     (diamondTriB5.mulVec ![1, 0, 1, 0, 0] = Real.sqrt 2 • ![1, 0, 1, 0, 0]) ∧
     (∀ w : Fin 5 → ℝ,
       ∑ i : Fin 5, ((diamondTriA5 + diamondTriB5).mulVec w i) ^ 2 ≤
         5 * ∑ i : Fin 5, (w i) ^ 2) ∧
     diamondMaxVec5 ≠ 0 ∧
     (diamondTriA5 + diamondTriB5).mulVec diamondMaxVec5 = Real.sqrt 5 • diamondMaxVec5 ∧
     diamondMaxVec1024 ≠ 0 ∧
     (∀ s : DiamondState,
       diamondTriA diamondMaxVec1024 s + diamondTriB diamondMaxVec1024 s =
         Real.sqrt 5 * diamondMaxVec1024 s)) := by
  have hOrtho : ∀ p q : Fin 5,
      (∑ s : DiamondState, diamondBasis p s * diamondBasis q s) = if p = q then 1 else 0 := by
    intro p q
    have hUnfold :
        (∑ s : DiamondState, diamondBasis p s * diamondBasis q s) =
          (if p = 4 then 1 / (2 * Real.sqrt 3) else (1 : ℝ) / 2) *
          (if q = 4 then 1 / (2 * Real.sqrt 3) else (1 : ℝ) / 2) *
          ((∑ s0 : Fin 4, ∑ s1 : Fin 4, ∑ s2 : Fin 4, ∑ s3 : Fin 4, ∑ s4 : Fin 4,
            diamondBasisInt p (s0, s1, s2, s3, s4) * diamondBasisInt q (s0, s1, s2, s3, s4) : ℤ) : ℝ) := by
      unfold diamondBasis
      simp_rw [Fintype.sum_prod_type]
      simp only [Int.cast_sum, Int.cast_mul, Finset.mul_sum]
      apply Finset.sum_congr rfl; intro s0 _
      apply Finset.sum_congr rfl; intro s1 _
      apply Finset.sum_congr rfl; intro s2 _
      apply Finset.sum_congr rfl; intro s3 _
      apply Finset.sum_congr rfl; intro s4 _
      ring
    rw [hUnfold, diamond_basis_gram_int p q]
    have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hSqrt3Ne : Real.sqrt 3 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
    fin_cases p <;> fin_cases q <;> simp <;> field_simp [hSqrt3Ne] <;> linarith [hSq3]
  have hGauss : ∀ (p : Fin 5) (s : DiamondState),
      diamondGauss2V1z (diamondBasisInt p) s = 0 ∧
      diamondGauss2V1x (diamondBasisInt p) s = 0 ∧
      diamondGauss2V2z (diamondBasisInt p) s = 0 ∧
      diamondGauss2V2x (diamondBasisInt p) s = 0 ∧
      diamondGauss2V3z (diamondBasisInt p) s = 0 ∧
      diamondGauss2V3x (diamondBasisInt p) s = 0 ∧
      diamondGauss2V0z (diamondBasisInt p) s = diamondBasisInt p s :=
    fun p ⟨s0, s1, s2, s3, s4⟩ => diamond_basis_gauss_p p s0 s1 s2 s3 s4
  have hActAInt := diamond_basis_triA_action_int
  have hActBInt := diamond_basis_triB_action_int
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hSq5 : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hSqrt2Ne : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have hSqrt3Ne : Real.sqrt 3 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have hInvSub : ∀ (q : Fin 5) (s : DiamondState),
      diamondTriA (diamondBasis q) s = ∑ p : Fin 5, diamondTriA5 p q * diamondBasis p s ∧
      diamondTriB (diamondBasis q) s = ∑ p : Fin 5, diamondTriB5 p q * diamondBasis p s := by
    intro q s
    have hLiftA : ∀ k : Fin 5,
        (∑ c : TriState,
          (tri64PlaqATwiceInt (s.1, s.2.1, s.2.2.1) c : ℝ) *
            (diamondBasisInt k (c.1, c.2.1, c.2.2, s.2.2.2.1, s.2.2.2.2) : ℝ)) =
        (tri64PlaqAFastInt (fun c => diamondBasisInt k (c.1, c.2.1, c.2.2, s.2.2.2.1, s.2.2.2.2))
          (s.1, s.2.1, s.2.2.1) : ℝ) := by
      intro k
      have h := tri64PlaqATwiceInt_mulVec_eq
        (fun c => diamondBasisInt k (c.1, c.2.1, c.2.2, s.2.2.2.1, s.2.2.2.2))
        (s.1, s.2.1, s.2.2.1)
      have hCast : ((∑ c : TriState, tri64PlaqATwiceInt (s.1, s.2.1, s.2.2.1) c *
          diamondBasisInt k (c.1, c.2.1, c.2.2, s.2.2.2.1, s.2.2.2.2) : ℤ) : ℝ) =
        ((tri64PlaqAFastInt (fun c => diamondBasisInt k (c.1, c.2.1, c.2.2, s.2.2.2.1, s.2.2.2.2))
          (s.1, s.2.1, s.2.2.1) : ℤ) : ℝ) := by
        exact_mod_cast h
      simpa [Int.cast_sum, Int.cast_mul] using hCast
    have hLiftB : ∀ k : Fin 5,
        (∑ c : TriState,
          (tri64PlaqBTwiceInt (s.1, s.2.2.2.1, s.2.2.2.2) c : ℝ) *
            (diamondBasisInt k (c.1, s.2.1, s.2.2.1, c.2.1, c.2.2) : ℝ)) =
        (tri64PlaqBFastInt (fun c => diamondBasisInt k (c.1, s.2.1, s.2.2.1, c.2.1, c.2.2))
          (s.1, s.2.2.2.1, s.2.2.2.2) : ℝ) := by
      intro k
      have h := tri64PlaqBTwiceInt_mulVec_eq
        (fun c => diamondBasisInt k (c.1, s.2.1, s.2.2.1, c.2.1, c.2.2))
        (s.1, s.2.2.2.1, s.2.2.2.2)
      have hCast : ((∑ c : TriState, tri64PlaqBTwiceInt (s.1, s.2.2.2.1, s.2.2.2.2) c *
          diamondBasisInt k (c.1, s.2.1, s.2.2.1, c.2.1, c.2.2) : ℤ) : ℝ) =
        ((tri64PlaqBFastInt (fun c => diamondBasisInt k (c.1, s.2.1, s.2.2.1, c.2.1, c.2.2))
          (s.1, s.2.2.2.1, s.2.2.2.2) : ℤ) : ℝ) := by
        exact_mod_cast h
      simpa [Int.cast_sum, Int.cast_mul] using hCast
    have hA := hActAInt s
    have hB := hActBInt s
    constructor
    · unfold diamondTriA diamondBasis
      have hPull :
          (∑ c : TriState, (tri64PlaqATwiceInt (s.1, s.2.1, s.2.2.1) c : ℝ) *
            ((if q = 4 then 1 / (2 * Real.sqrt 3) else (1 : ℝ) / 2) *
              (diamondBasisInt q (c.1, c.2.1, c.2.2, s.2.2.2.1, s.2.2.2.2) : ℝ))) =
          (if q = 4 then 1 / (2 * Real.sqrt 3) else (1 : ℝ) / 2) *
            ∑ c : TriState, (tri64PlaqATwiceInt (s.1, s.2.1, s.2.2.1) c : ℝ) *
              (diamondBasisInt q (c.1, c.2.1, c.2.2, s.2.2.2.1, s.2.2.2.2) : ℝ) := by
        rw [Finset.mul_sum]; apply Finset.sum_congr rfl; intro c _; ring
      rw [hPull, hLiftA q, Fin.sum_univ_five]
      have hQ : q = 0 ∨ q = 1 ∨ q = 2 ∨ q = 3 ∨ q = 4 := by
        fin_cases q <;> simp
      rcases hQ with rfl | rfl | rfl | rfl | rfl
      · rw [hA.1]; simp [diamondTriA5]; field_simp [hSqrt2Ne]; ring_nf; rw [hSq2]; ring
      · rw [hA.2.1]; simp [diamondTriA5]; field_simp [hSqrt2Ne]; ring_nf; rw [hSq2]; ring
      · rw [hA.2.2.1]; simp [diamondTriA5]; field_simp [hSqrt2Ne, hSqrt3Ne]; ring
      · rw [hA.2.2.2.1]; simp [diamondTriA5]; field_simp [hSqrt2Ne]
      · rw [hA.2.2.2.2]; simp [diamondTriA5]; field_simp [hSqrt2Ne, hSqrt3Ne]; ring_nf; rw [hSq3]; ring
    · unfold diamondTriB diamondBasis
      have hPull :
          (∑ c : TriState, (tri64PlaqBTwiceInt (s.1, s.2.2.2.1, s.2.2.2.2) c : ℝ) *
            ((if q = 4 then 1 / (2 * Real.sqrt 3) else (1 : ℝ) / 2) *
              (diamondBasisInt q (c.1, s.2.1, s.2.2.1, c.2.1, c.2.2) : ℝ))) =
          (if q = 4 then 1 / (2 * Real.sqrt 3) else (1 : ℝ) / 2) *
            ∑ c : TriState, (tri64PlaqBTwiceInt (s.1, s.2.2.2.1, s.2.2.2.2) c : ℝ) *
              (diamondBasisInt q (c.1, s.2.1, s.2.2.1, c.2.1, c.2.2) : ℝ) := by
        rw [Finset.mul_sum]; apply Finset.sum_congr rfl; intro c _; ring
      rw [hPull, hLiftB q, Fin.sum_univ_five]
      have hQ : q = 0 ∨ q = 1 ∨ q = 2 ∨ q = 3 ∨ q = 4 := by
        fin_cases q <;> simp
      rcases hQ with rfl | rfl | rfl | rfl | rfl
      · rw [hB.1]; simp [diamondTriB5]; field_simp [hSqrt2Ne]; ring_nf; rw [hSq2]; ring
      · rw [hB.2.1]; simp [diamondTriB5]; field_simp [hSqrt2Ne, hSqrt3Ne]
      · rw [hB.2.2.1]; simp [diamondTriB5]; field_simp [hSqrt2Ne]; ring_nf; rw [hSq2]; ring
      · rw [hB.2.2.2.1]; simp [diamondTriB5]; field_simp [hSqrt2Ne]
      · rw [hB.2.2.2.2]; simp [diamondTriB5]; field_simp [hSqrt2Ne, hSqrt3Ne]; ring_nf; rw [hSq3]; ring
  have hSpec := diamond_5x5_spectral_bounds
  have hEigSum5 := hSpec.2.2.2.2.2.2.2.2.2.2.2
  have hMaxNe1024 : diamondMaxVec1024 ≠ 0 := by
    intro h0
    have hAt := congrFun h0 (0, 3, 0, 3, 0)
    simp [diamondMaxVec1024, Fin.sum_univ_five, diamondMaxVec5, diamondBasis, diamondBasisInt] at hAt
  have hEigSum1024 : ∀ s : DiamondState,
      diamondTriA diamondMaxVec1024 s + diamondTriB diamondMaxVec1024 s =
        Real.sqrt 5 * diamondMaxVec1024 s := by
    intro s
    have hLinA :
        diamondTriA diamondMaxVec1024 s =
          ∑ q : Fin 5, diamondMaxVec5 q * diamondTriA (diamondBasis q) s := by
      unfold diamondTriA diamondMaxVec1024
      simp_rw [Finset.mul_sum]
      rw [Finset.sum_comm]
      apply Finset.sum_congr rfl; intro q _
      apply Finset.sum_congr rfl; intro c _
      ring
    have hLinB :
        diamondTriB diamondMaxVec1024 s =
          ∑ q : Fin 5, diamondMaxVec5 q * diamondTriB (diamondBasis q) s := by
      unfold diamondTriB diamondMaxVec1024
      simp_rw [Finset.mul_sum]
      rw [Finset.sum_comm]
      apply Finset.sum_congr rfl; intro q _
      apply Finset.sum_congr rfl; intro c _
      ring
    rw [hLinA, hLinB]
    have hSub :
        (∑ q : Fin 5, diamondMaxVec5 q * diamondTriA (diamondBasis q) s) +
        (∑ q : Fin 5, diamondMaxVec5 q * diamondTriB (diamondBasis q) s) =
          ∑ p : Fin 5, ((diamondTriA5 + diamondTriB5).mulVec diamondMaxVec5 p) * diamondBasis p s := by
      calc
        (∑ q : Fin 5, diamondMaxVec5 q * diamondTriA (diamondBasis q) s) +
        (∑ q : Fin 5, diamondMaxVec5 q * diamondTriB (diamondBasis q) s)
            = ∑ q : Fin 5, diamondMaxVec5 q *
                (∑ p : Fin 5, (diamondTriA5 p q + diamondTriB5 p q) * diamondBasis p s) := by
              rw [← Finset.sum_add_distrib]
              apply Finset.sum_congr rfl; intro q _
              rw [(hInvSub q s).1, (hInvSub q s).2, ← mul_add, ← Finset.sum_add_distrib]
              congr 1; apply Finset.sum_congr rfl; intro p _; ring
        _ = ∑ p : Fin 5,
              (∑ q : Fin 5, (diamondTriA5 p q + diamondTriB5 p q) * diamondMaxVec5 q) *
                diamondBasis p s := by
              simp_rw [Finset.mul_sum]
              rw [Finset.sum_comm]
              apply Finset.sum_congr rfl; intro p _
              rw [Finset.sum_mul]
              apply Finset.sum_congr rfl; intro q _; ring
        _ = ∑ p : Fin 5, ((diamondTriA5 + diamondTriB5).mulVec diamondMaxVec5 p) *
              diamondBasis p s := by
              apply Finset.sum_congr rfl; intro p _
              rfl
    rw [hSub, hEigSum5]
    unfold diamondMaxVec1024
    rw [Finset.mul_sum]
    apply Finset.sum_congr rfl; intro p _
    simp only [Pi.smul_apply, smul_eq_mul]
    ring
  exact ⟨hOrtho, hGauss, hInvSub,
    ⟨hSpec.1, hSpec.2.1, hSpec.2.2.1, hSpec.2.2.2.1, hSpec.2.2.2.2.1, hSpec.2.2.2.2.2.1,
      hSpec.2.2.2.2.2.2.1, hSpec.2.2.2.2.2.2.2.1, hSpec.2.2.2.2.2.2.2.2.1,
      hSpec.2.2.2.2.2.2.2.2.2.1, hSpec.2.2.2.2.2.2.2.2.2.2.1, hSpec.2.2.2.2.2.2.2.2.2.2.2,
      hMaxNe1024, hEigSum1024⟩⟩

private lemma rishon_nr_copy_triangle_scaling :
    (rishonModeCoh ⬝ᵥ rishonModeHop.mulVec rishonModeCoh = (1 : ℝ) / 2 ∧
     (∑ i : Fin 2, (rishonModeHop.mulVec rishonModeVac i) ^ 2) = 1) ∧
    (∀ (N nr : ℕ), 1 ≤ N → 1 ≤ nr →
      rishonCoherentTriTrace N nr = (N : ℝ) * (nr : ℝ) ^ 3 / 4 ∧
      rishonVacTriNormSq N nr = ((N : ℝ) * (nr : ℝ)) ^ 3 ∧
      rishonVacToCoherentRatio N nr = 4 * Real.sqrt (N : ℝ) / (nr : ℝ) ^ ((3 : ℝ) / 2) ∧
      rishonVacToCoherentRatio N 1 / rishonVacToCoherentRatio N nr = (nr : ℝ) ^ ((3 : ℝ) / 2)) ∧
    (rishonCoherentTriTrace 3 1 = (3 : ℝ) / 4 ∧
     rishonCoherentTriTrace 3 2 = 6 ∧
     rishonVacTriNormSq 3 1 = 27 ∧
     rishonVacTriNormSq 3 2 = 216 ∧
     rishonVacToCoherentRatio 3 1 / rishonVacToCoherentRatio 3 2 = (2 : ℝ) ^ ((3 : ℝ) / 2) ∧
     2 * Real.sqrt 2 = (2 : ℝ) ^ ((3 : ℝ) / 2) ∧
     (28 : ℝ) / 10 < (2 : ℝ) ^ ((3 : ℝ) / 2) ∧
     (2 : ℝ) ^ ((3 : ℝ) / 2) < (29 : ℝ) / 10) := by
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hSqrt2Ne : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
  have hMode : rishonModeCoh ⬝ᵥ rishonModeHop.mulVec rishonModeCoh = (1 : ℝ) / 2 ∧
      (∑ i : Fin 2, (rishonModeHop.mulVec rishonModeVac i) ^ 2) = 1 := by
    constructor
    · simp only [dotProduct, Matrix.mulVec, Fin.sum_univ_two, rishonModeCoh, rishonModeHop]
      simp
      field_simp [hSqrt2Ne]
      nlinarith [hSq2]
    · simp [Matrix.mulVec, dotProduct, Fin.sum_univ_two, rishonModeHop, rishonModeVac]
  have hGenCore : ∀ (N nr : ℕ), 1 ≤ N → 1 ≤ nr →
      rishonCoherentTriTrace N nr = (N : ℝ) * (nr : ℝ) ^ 3 / 4 ∧
      rishonVacTriNormSq N nr = ((N : ℝ) * (nr : ℝ)) ^ 3 ∧
      rishonVacToCoherentRatio N nr = 4 * Real.sqrt (N : ℝ) / (nr : ℝ) ^ ((3 : ℝ) / 2) := by
    intro N nr hN hNr
    have hNPos : (0 : ℝ) < (N : ℝ) := by exact_mod_cast (show 0 < N by omega)
    have hNrPos : (0 : ℝ) < (nr : ℝ) := by exact_mod_cast (show 0 < nr by omega)
    have hCoh : rishonCoherentTriTrace N nr = (N : ℝ) * (nr : ℝ) ^ 3 / 4 := by
      unfold rishonCoherentTriTrace
      have hCube :
          (((nr : ℝ) / 2) • (1 : Matrix (Fin N) (Fin N) ℝ)) ^ 3 =
            (((nr : ℝ) / 2) ^ 3) • (1 : Matrix (Fin N) (Fin N) ℝ) := by
        rw [pow_three, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul,
          Matrix.smul_mul, Matrix.mul_one, smul_smul, smul_smul]
        congr 1; ring
      rw [hCube, Matrix.trace_smul, Matrix.trace_one, Fintype.card_fin, smul_eq_mul]
      ring
    have hVac : rishonVacTriNormSq N nr = ((N : ℝ) * (nr : ℝ)) ^ 3 := by
      unfold rishonVacTriNormSq
      simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, mul_one]
      ring
    have hRatio : rishonVacToCoherentRatio N nr = 4 * Real.sqrt (N : ℝ) / (nr : ℝ) ^ ((3 : ℝ) / 2) := by
      unfold rishonVacToCoherentRatio
      rw [hVac, hCoh]
      have hSqrtCube : Real.sqrt (((N : ℝ) * (nr : ℝ)) ^ 3) =
          (N : ℝ) * Real.sqrt (N : ℝ) * ((nr : ℝ) ^ ((3 : ℝ) / 2)) := by
        have hSplit : ((N : ℝ) * (nr : ℝ)) ^ 3 = (N : ℝ) ^ 3 * (nr : ℝ) ^ 3 := by ring
        rw [hSplit, Real.sqrt_mul (by positivity)]
        have hN3 : Real.sqrt ((N : ℝ) ^ 3) = (N : ℝ) * Real.sqrt (N : ℝ) := by
          rw [show (N : ℝ) ^ 3 = (N : ℝ) ^ 2 * (N : ℝ) by ring,
            Real.sqrt_mul (by positivity), Real.sqrt_sq (le_of_lt hNPos)]
        have hNr3 : Real.sqrt ((nr : ℝ) ^ 3) = (nr : ℝ) ^ ((3 : ℝ) / 2) := by
          rw [Real.sqrt_eq_rpow, ← Real.rpow_natCast (nr : ℝ) 3,
            ← Real.rpow_mul (le_of_lt hNrPos)]
          norm_num
        rw [hN3, hNr3]
      have hNrCube : (nr : ℝ) ^ 3 = (nr : ℝ) ^ ((3 : ℝ) / 2) * (nr : ℝ) ^ ((3 : ℝ) / 2) := by
        rw [← Real.rpow_add hNrPos]
        norm_num
      have hNNe : (N : ℝ) ≠ 0 := ne_of_gt hNPos
      have hNr32Ne : (nr : ℝ) ^ ((3 : ℝ) / 2) ≠ 0 := ne_of_gt (Real.rpow_pos_of_pos hNrPos _)
      rw [hSqrtCube, hNrCube]
      field_simp [hNNe, hNr32Ne]
    exact ⟨hCoh, hVac, hRatio⟩
  have hGen : ∀ (N nr : ℕ), 1 ≤ N → 1 ≤ nr →
      rishonCoherentTriTrace N nr = (N : ℝ) * (nr : ℝ) ^ 3 / 4 ∧
      rishonVacTriNormSq N nr = ((N : ℝ) * (nr : ℝ)) ^ 3 ∧
      rishonVacToCoherentRatio N nr = 4 * Real.sqrt (N : ℝ) / (nr : ℝ) ^ ((3 : ℝ) / 2) ∧
      rishonVacToCoherentRatio N 1 / rishonVacToCoherentRatio N nr = (nr : ℝ) ^ ((3 : ℝ) / 2) := by
    intro N nr hN hNr
    have hNPos : (0 : ℝ) < (N : ℝ) := by exact_mod_cast (show 0 < N by omega)
    have hNrPos : (0 : ℝ) < (nr : ℝ) := by exact_mod_cast (show 0 < nr by omega)
    have hC := hGenCore N nr hN hNr
    have hR1 : rishonVacToCoherentRatio N 1 = 4 * Real.sqrt (N : ℝ) := by
      have h := (hGenCore N 1 hN (by omega)).2.2
      simpa [Real.one_rpow] using h
    have hRel : rishonVacToCoherentRatio N 1 / rishonVacToCoherentRatio N nr =
        (nr : ℝ) ^ ((3 : ℝ) / 2) := by
      rw [hR1, hC.2.2]
      have hSqrtNNe : Real.sqrt (N : ℝ) ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr hNPos)
      have hNr32Ne : (nr : ℝ) ^ ((3 : ℝ) / 2) ≠ 0 := ne_of_gt (Real.rpow_pos_of_pos hNrPos _)
      field_simp [hSqrtNNe, hNr32Ne]
    exact ⟨hC.1, hC.2.1, hC.2.2, hRel⟩
  have hPow32 : 2 * Real.sqrt 2 = (2 : ℝ) ^ ((3 : ℝ) / 2) := by
    rw [Real.sqrt_eq_rpow]
    conv_lhs => arg 1; rw [← Real.rpow_one (2 : ℝ)]
    rw [← Real.rpow_add (by norm_num : (0 : ℝ) < 2)]
    norm_num
  have h2Sqrt2Nn : 0 ≤ 2 * Real.sqrt 2 := by positivity
  have h2Sqrt2Sq : (2 * Real.sqrt 2) ^ 2 = 8 := by nlinarith [hSq2]
  have h32Lo : (28 : ℝ) / 10 < (2 : ℝ) ^ ((3 : ℝ) / 2) := by
    rw [← hPow32]; nlinarith [h2Sqrt2Sq]
  have h32Hi : (2 : ℝ) ^ ((3 : ℝ) / 2) < (29 : ℝ) / 10 := by
    rw [← hPow32]; nlinarith [h2Sqrt2Sq]
  have hN3_1 := hGen 3 1 (by omega) (by omega)
  have hN3_2 := hGen 3 2 (by omega) (by omega)
  exact ⟨hMode, hGen,
    ⟨by simpa using hN3_1.1, by norm_num [hN3_2.1], by norm_num [hN3_1.2.1],
      by norm_num [hN3_2.2.1], by simpa using hN3_2.2.2.2, hPow32, h32Lo, h32Hi⟩⟩

private lemma shared_link_monogamy_ratio_bounds :
    Real.sqrt 5 / (2 * Real.sqrt 2) = Real.sqrt (5 / 8) ∧
    (79 : ℝ) / 100 < Real.sqrt (5 / 8) ∧
    Real.sqrt (5 / 8) < (80 : ℝ) / 100 ∧
    (20 : ℝ) / 100 < 1 - Real.sqrt (5 / 8) ∧
    1 - Real.sqrt (5 / 8) < (21 : ℝ) / 100 := by
  have hSq5 : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)
  have hSq2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hSq58 : Real.sqrt (5 / 8) ^ 2 = 5 / 8 := Real.sq_sqrt (by norm_num)
  have hEq58 : Real.sqrt 5 / (2 * Real.sqrt 2) = Real.sqrt (5 / 8) := by
    have hLhsNn : 0 ≤ Real.sqrt 5 / (2 * Real.sqrt 2) := by positivity
    have hRhsNn : 0 ≤ Real.sqrt (5 / 8) := Real.sqrt_nonneg _
    have hSqEq : (Real.sqrt 5 / (2 * Real.sqrt 2)) ^ 2 = (Real.sqrt (5 / 8)) ^ 2 := by
      rw [div_pow, mul_pow, hSq5, hSq2, hSq58]
      norm_num
    nlinarith
  have h58Nn : 0 ≤ Real.sqrt (5 / 8) := Real.sqrt_nonneg _
  have h58Lo : (79 : ℝ) / 100 < Real.sqrt (5 / 8) := by nlinarith [hSq58]
  have h58Hi : Real.sqrt (5 / 8) < (80 : ℝ) / 100 := by nlinarith [hSq58]
  exact ⟨hEq58, h58Lo, h58Hi, by linarith, by linarith⟩

private lemma sl2z_modular_phase_obstruction :
    (∀ (f : ℂ → ℂ) (τ : ℂ),
      τ ≠ 0 → f τ ≠ 0 → f (mobiusS τ) = τ ^ 4 * f τ →
      f (mobiusS τ) / (‖f (mobiusS τ)‖ : ℂ) =
        (τ / (‖τ‖ : ℂ)) ^ 4 * (f τ / (‖f τ‖ : ℂ)) ∧
      ((τ / (‖τ‖ : ℂ)) ^ 4 ≠ 1 →
        f (mobiusS τ) / (‖f (mobiusS τ)‖ : ℂ) ≠ f τ / (‖f τ‖ : ℂ))) ∧
    (∀ τ : ℂ, InOpenFundDom τ → τ.re ≠ 0 →
      τ ≠ 0 ∧ (τ / (‖τ‖ : ℂ)) ^ 4 ≠ 1) ∧
    (InOpenFundDom tauZ36Ray130 ∧ tauZ36Ray130.re ≠ 0 ∧
      (tauZ36Ray130 / (‖tauZ36Ray130‖ : ℂ)) ^ 4 ≠ 1) ∧
    (InOpenFundDom interiorModularWitness ∧ interiorModularWitness.re ≠ 0 ∧
      (interiorModularWitness / (‖interiorModularWitness‖ : ℂ)) ^ 4 ≠ 1) ∧
    (∀ (j : ℂ → ℂ) (τ : ℂ), j τ ≠ 0 → j (mobiusS τ) = j τ →
      j (mobiusS τ) / (‖j (mobiusS τ)‖ : ℂ) = j τ / (‖j τ‖ : ℂ)) ∧
    (∀ (f g : ℂ → ℂ) (τ : ℂ),
      τ ≠ 0 → f (mobiusS τ) = τ ^ 4 * f τ → g (mobiusS τ) = τ⁻¹ ^ 4 * g τ →
      f (mobiusS τ) * g (mobiusS τ) = f τ * g τ ∧
      (f τ * g τ ≠ 0 →
        (f (mobiusS τ) * g (mobiusS τ)) / (‖f (mobiusS τ) * g (mobiusS τ)‖ : ℂ) =
          (f τ * g τ) / (‖f τ * g τ‖ : ℂ))) := by
  have hWeight4 : ∀ (f : ℂ → ℂ) (τ : ℂ),
      τ ≠ 0 → f τ ≠ 0 → f (mobiusS τ) = τ ^ 4 * f τ →
      f (mobiusS τ) / (‖f (mobiusS τ)‖ : ℂ) =
        (τ / (‖τ‖ : ℂ)) ^ 4 * (f τ / (‖f τ‖ : ℂ)) ∧
      ((τ / (‖τ‖ : ℂ)) ^ 4 ≠ 1 →
        f (mobiusS τ) / (‖f (mobiusS τ)‖ : ℂ) ≠ f τ / (‖f τ‖ : ℂ)) := by
    intro f τ hTauNe hfNe hMod
    have hNormTauNe : (‖τ‖ : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr (norm_ne_zero_iff.mpr hTauNe)
    have hNormFNe : (‖f τ‖ : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr (norm_ne_zero_iff.mpr hfNe)
    have hPhase :
        f (mobiusS τ) / (‖f (mobiusS τ)‖ : ℂ) =
          (τ / (‖τ‖ : ℂ)) ^ 4 * (f τ / (‖f τ‖ : ℂ)) := by
      rw [hMod, norm_mul, norm_pow, Complex.ofReal_mul, Complex.ofReal_pow, div_pow]
      field_simp [hNormTauNe, hNormFNe]
    refine ⟨hPhase, ?_⟩
    intro hNotOne hEq
    rw [hPhase] at hEq
    have hUnitNe : f τ / (‖f τ‖ : ℂ) ≠ 0 := div_ne_zero hfNe hNormFNe
    have hOneEq : (τ / (‖τ‖ : ℂ)) ^ 4 = 1 :=
      mul_right_cancel₀ hUnitNe (by simpa [one_mul] using hEq)
    exact hNotOne hOneEq
  have hOpenNoFourth : ∀ τ : ℂ, InOpenFundDom τ → τ.re ≠ 0 →
      τ ≠ 0 ∧ (τ / (‖τ‖ : ℂ)) ^ 4 ≠ 1 := by
    intro τ hDom hReNe
    rcases hDom with ⟨hImPos, hReLo, hReHi, hNormGt⟩
    have hTauNe : τ ≠ 0 := fun h0 => by rw [h0] at hImPos; simp at hImPos
    have hNormTauNe : (‖τ‖ : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr (norm_ne_zero_iff.mpr hTauNe)
    refine ⟨hTauNe, ?_⟩
    intro hPow1
    rw [div_pow, div_eq_one_iff_eq (pow_ne_zero 4 hNormTauNe)] at hPow1
    have hImEq := congrArg Complex.im hPow1
    have hRhsIm : (((‖τ‖ : ℂ) ^ 4)).im = 0 := by
      rw [← Complex.ofReal_pow, Complex.ofReal_im]
    have hLhsIm : (τ ^ 4).im = 4 * τ.re * τ.im * (τ.re ^ 2 - τ.im ^ 2) := by
      have h4 : τ ^ 4 = (τ * τ) * (τ * τ) := by ring
      rw [h4]
      simp only [Complex.mul_im, Complex.mul_re]
      ring
    rw [hLhsIm, hRhsIm] at hImEq
    have hNsqEq : Complex.normSq τ = τ.re ^ 2 + τ.im ^ 2 := by
      rw [Complex.normSq_apply]; ring
    have hReSqLt : τ.re ^ 2 < (1 : ℝ) / 4 := by nlinarith
    have hImSqGt : (3 : ℝ) / 4 < τ.im ^ 2 := by linarith
    have hDiffNe : τ.re ^ 2 - τ.im ^ 2 ≠ 0 := by linarith
    have hImNe : τ.im ≠ 0 := ne_of_gt hImPos
    have hProdNe : 4 * τ.re * τ.im * (τ.re ^ 2 - τ.im ^ 2) ≠ 0 :=
      mul_ne_zero (mul_ne_zero (mul_ne_zero (by norm_num) hReNe) hImNe) hDiffNe
    exact hProdNe hImEq
  have hRay130Dom : InOpenFundDom tauZ36Ray130 ∧ tauZ36Ray130.re ≠ 0 := by
    have hQ := thm_qmgw_double_cover_2t_sl23_and_boundary_cp_vanishing_wall.2.2
    have hImPos : 0 < tauZ36Ray130.im := hQ.2.2.2.2.2.2.2.2.2.1
    have hRePos : 0 < tauZ36Ray130.re := hQ.2.2.2.2.2.2.2.2.2.2.1
    have hReLt : tauZ36Ray130.re < (1 : ℝ) / 2 := hQ.2.2.2.2.2.2.2.2.2.2.2.1
    have hNormGt : 1 < Complex.normSq tauZ36Ray130 := hQ.2.2.2.2.2.2.2.2.2.2.2.2.2.2.2.1
    exact ⟨⟨hImPos, by linarith, hReLt, hNormGt⟩, ne_of_gt hRePos⟩
  have hWitDom : InOpenFundDom interiorModularWitness ∧ interiorModularWitness.re ≠ 0 := by
    have hRe : interiorModularWitness.re = -(1 : ℝ) / 4 := by
      unfold interiorModularWitness; simp; norm_num
    have hIm : interiorModularWitness.im = (5 : ℝ) / 4 := by
      unfold interiorModularWitness; simp
    have hNsq : Complex.normSq interiorModularWitness = 26 / 16 := by
      rw [Complex.normSq_apply, hRe, hIm]; norm_num
    refine ⟨⟨by linarith, by linarith, by linarith, by linarith⟩, by linarith⟩
  have hWeight0 : ∀ (j : ℂ → ℂ) (τ : ℂ), j τ ≠ 0 → j (mobiusS τ) = j τ →
      j (mobiusS τ) / (‖j (mobiusS τ)‖ : ℂ) = j τ / (‖j τ‖ : ℂ) := by
    intro j τ _ hJ
    rw [hJ]
  have hComp : ∀ (f g : ℂ → ℂ) (τ : ℂ),
      τ ≠ 0 → f (mobiusS τ) = τ ^ 4 * f τ → g (mobiusS τ) = τ⁻¹ ^ 4 * g τ →
      f (mobiusS τ) * g (mobiusS τ) = f τ * g τ ∧
      (f τ * g τ ≠ 0 →
        (f (mobiusS τ) * g (mobiusS τ)) / (‖f (mobiusS τ) * g (mobiusS τ)‖ : ℂ) =
          (f τ * g τ) / (‖f τ * g τ‖ : ℂ)) := by
    intro f g τ hTauNe hf hg
    have hProd : f (mobiusS τ) * g (mobiusS τ) = f τ * g τ := by
      rw [hf, hg]
      have hCancel : τ ^ 4 * τ⁻¹ ^ 4 = 1 := by
        rw [← mul_pow, mul_inv_cancel₀ hTauNe, one_pow]
      calc
        τ ^ 4 * f τ * (τ⁻¹ ^ 4 * g τ) = (τ ^ 4 * τ⁻¹ ^ 4) * (f τ * g τ) := by ring
        _ = 1 * (f τ * g τ) := by rw [hCancel]
        _ = f τ * g τ := one_mul _
    exact ⟨hProd, fun _ => by rw [hProd]⟩
  exact ⟨hWeight4, hOpenNoFourth,
    ⟨hRay130Dom.1, hRay130Dom.2, (hOpenNoFourth tauZ36Ray130 hRay130Dom.1 hRay130Dom.2).2⟩,
    ⟨hWitDom.1, hWitDom.2, (hOpenNoFourth interiorModularWitness hWitDom.1 hWitDom.2).2⟩,
    hWeight0, hComp⟩

private lemma spin10_17_to_15_mass_ratio_redundancy :
    -- (1) Exact rational identities fixing m_mu / m_s and m_d / m_e from the 5 spanning-tree ratios
    (∀ m_e m_mu m_tau m_d m_s m_b : ℝ,
      0 < m_e → 0 < m_mu → 0 < m_tau → 0 < m_d → 0 < m_s → 0 < m_b →
      m_mu / m_s = (m_mu / m_tau) / ((m_s / m_b) * (m_b / m_tau)) ∧
      m_d / m_e =
        ((m_d / m_s) * (m_s / m_b) * (m_b / m_tau)) / ((m_e / m_mu) * (m_mu / m_tau)) ∧
      m_d / m_e = (m_d / m_s) / ((m_mu / m_s) * (m_e / m_mu))) ∧
    -- (2) Constructive rank-5 surjectivity onto (R_{>0})^5
    (∀ r_ds r_sb r_em r_mt r_bt : ℝ,
      0 < r_ds → 0 < r_sb → 0 < r_em → 0 < r_mt → 0 < r_bt →
      let m_tau : ℝ := 1
      let m_mu : ℝ := r_mt
      let m_e : ℝ := r_em * r_mt
      let m_b : ℝ := r_bt
      let m_s : ℝ := r_sb * r_bt
      let m_d : ℝ := r_ds * r_sb * r_bt
      0 < m_e ∧ 0 < m_mu ∧ 0 < m_tau ∧ 0 < m_d ∧ 0 < m_s ∧ 0 < m_b ∧
      m_d / m_s = r_ds ∧ m_s / m_b = r_sb ∧ m_e / m_mu = r_em ∧
      m_mu / m_tau = r_mt ∧ m_b / m_tau = r_bt) ∧
    -- (3) Exact 1D positive scale-fiber uniqueness
    (∀ m_e m_mu m_tau m_d m_s m_b m_e' m_mu' m_tau' m_d' m_s' m_b' : ℝ,
      0 < m_e → 0 < m_mu → 0 < m_tau → 0 < m_d → 0 < m_s → 0 < m_b →
      0 < m_e' → 0 < m_mu' → 0 < m_tau' → 0 < m_d' → 0 < m_s' → 0 < m_b' →
      ((m_d' / m_s' = m_d / m_s ∧ m_s' / m_b' = m_s / m_b ∧ m_e' / m_mu' = m_e / m_mu ∧
        m_mu' / m_tau' = m_mu / m_tau ∧ m_b' / m_tau' = m_b / m_tau) ↔
       ∃! c : ℝ, 0 < c ∧
         m_e' = c * m_e ∧ m_mu' = c * m_mu ∧ m_tau' = c * m_tau ∧
         m_d' = c * m_d ∧ m_s' = c * m_s ∧ m_b' = c * m_b)) := by
  refine ⟨?_, ?_, ?_⟩
  · intro m_e m_mu m_tau m_d m_s m_b he hmu htau _ hs hb
    have heNe : m_e ≠ 0 := ne_of_gt he
    have hmuNe : m_mu ≠ 0 := ne_of_gt hmu
    have htauNe : m_tau ≠ 0 := ne_of_gt htau
    have hsNe : m_s ≠ 0 := ne_of_gt hs
    have hbNe : m_b ≠ 0 := ne_of_gt hb
    refine ⟨?_, ?_, ?_⟩
    · field_simp [hsNe, htauNe, hbNe]
    · field_simp [heNe, hmuNe, htauNe, hsNe, hbNe]
    · field_simp [heNe, hmuNe, hsNe]
  · intro r_ds r_sb r_em r_mt r_bt hds hsb hem hmt hbt
    have hsbNe : r_sb ≠ 0 := ne_of_gt hsb
    have hmtNe : r_mt ≠ 0 := ne_of_gt hmt
    have hbtNe : r_bt ≠ 0 := ne_of_gt hbt
    refine ⟨by positivity, hmt, by norm_num, by positivity, by positivity, hbt,
      ?_, ?_, ?_, by simp, by simp⟩
    · field_simp [hsbNe, hbtNe]
    · field_simp [hbtNe]
    · field_simp [hmtNe]
  · intro m_e m_mu m_tau m_d m_s m_b m_e' m_mu' m_tau' m_d' m_s' m_b'
      he hmu htau hd hs hb he' hmu' htau' hd' hs' hb'
    have heNe : m_e ≠ 0 := ne_of_gt he
    have hmuNe : m_mu ≠ 0 := ne_of_gt hmu
    have htauNe : m_tau ≠ 0 := ne_of_gt htau
    have hsNe : m_s ≠ 0 := ne_of_gt hs
    have hbNe : m_b ≠ 0 := ne_of_gt hb
    have hmuNe' : m_mu' ≠ 0 := ne_of_gt hmu'
    have htauNe' : m_tau' ≠ 0 := ne_of_gt htau'
    have hsNe' : m_s' ≠ 0 := ne_of_gt hs'
    have hbNe' : m_b' ≠ 0 := ne_of_gt hb'
    constructor
    · rintro ⟨hds, hsb, hem, hmt, hbt⟩
      refine ⟨m_tau' / m_tau, ⟨div_pos htau' htau, ?_, ?_, ?_, ?_, ?_, ?_⟩, ?_⟩
      · have hMuEq : m_mu' = (m_tau' / m_tau) * m_mu := by
          rw [div_eq_div_iff htauNe' htauNe] at hmt
          field_simp [htauNe]; linarith
        rw [div_eq_div_iff hmuNe' hmuNe] at hem
        rw [hMuEq] at hem
        field_simp [htauNe, hmuNe] at hem ⊢
        nlinarith [hmuNe]
      · rw [div_eq_div_iff htauNe' htauNe] at hmt
        field_simp [htauNe]; linarith
      · field_simp [htauNe]
      · have hBEq : m_b' = (m_tau' / m_tau) * m_b := by
          rw [div_eq_div_iff htauNe' htauNe] at hbt
          field_simp [htauNe]; linarith
        have hSEq : m_s' = (m_tau' / m_tau) * m_s := by
          rw [div_eq_div_iff hbNe' hbNe] at hsb
          rw [hBEq] at hsb
          field_simp [htauNe, hbNe] at hsb ⊢
          nlinarith [hbNe]
        rw [div_eq_div_iff hsNe' hsNe] at hds
        rw [hSEq] at hds
        field_simp [htauNe, hsNe] at hds ⊢
        nlinarith [hsNe]
      · have hBEq : m_b' = (m_tau' / m_tau) * m_b := by
          rw [div_eq_div_iff htauNe' htauNe] at hbt
          field_simp [htauNe]; linarith
        rw [div_eq_div_iff hbNe' hbNe] at hsb
        rw [hBEq] at hsb
        field_simp [htauNe, hbNe] at hsb ⊢
        nlinarith [hbNe]
      · rw [div_eq_div_iff htauNe' htauNe] at hbt
        field_simp [htauNe]; linarith
      · rintro c' ⟨_, _, _, hctau', _, _, _⟩
        exact (eq_div_iff htauNe).mpr hctau'.symm
    · rintro ⟨c, ⟨hcPos, hce, hcmu, hctau, hcd, hcs, hcb⟩, _⟩
      have hcNe : c ≠ 0 := ne_of_gt hcPos
      rw [hce, hcmu, hctau, hcd, hcs, hcb]
      refine ⟨?_, ?_, ?_, ?_, ?_⟩
      · field_simp [hcNe, hsNe]
      · field_simp [hcNe, hbNe]
      · field_simp [hcNe, hmuNe]
      · field_simp [hcNe, htauNe]
      · field_simp [hcNe, htauNe]

/-- Syntactic bridge proving `tri64PlaqA` equals the explicit trace `Tr(U₀ U₁ U₂) + h.c.` built
    directly from the `4 × 4` `SO(5)` spinor quantum-link matrices `so5LinkU`. -/
private lemma tri64PlaqA_eq_so5LinkU_trace (f : TriState → ℝ) (r : TriState) :
    tri64PlaqA f r =
      ∑ c : TriState,
        (∑ i0 : Fin 2, ∑ i1 : Fin 2, ∑ i2 : Fin 2,
          (so5LinkU i0 i1 r.1 c.1 * so5LinkU i1 i2 r.2.1 c.2.1 * so5LinkU i2 i0 r.2.2 c.2.2 +
           so5LinkU i0 i1 c.1 r.1 * so5LinkU i1 i2 c.2.1 r.2.1 * so5LinkU i2 i0 c.2.2 r.2.2)) *
        f c := by
  have hsq : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num)
  have hcub :
      ((1 : ℝ) / Real.sqrt 2) * ((1 : ℝ) / Real.sqrt 2) * ((1 : ℝ) / Real.sqrt 2) =
        1 / (2 * Real.sqrt 2) := by
    have hsqrtNe : Real.sqrt 2 ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (by norm_num))
    field_simp [hsqrtNe]
    linarith [hsq]
  unfold tri64PlaqA tri64PlaqATwiceInt
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun c _ => ?_
  simp only [so5LinkU, Matrix.smul_apply, Matrix.map_apply, smul_eq_mul, Int.cast_sum, Int.cast_add,
    Int.cast_mul]
  rw [← mul_assoc, Finset.mul_sum]
  congr 1
  refine Finset.sum_congr rfl fun i0 _ => ?_
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun i1 _ => ?_
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun i2 _ => ?_
  rw [← hcub]
  ring

/--
Scope: Formalizes three genuine finite-dimensional algebraic and analytical boundaries governing
non-Abelian `D₄` quantum-link clusters, `SL(2, ℤ)` modular phases, and shared `Spin(10)` flavor fits:
1. Exact finite-dimensional shared-link quantum monogamy derived directly from the `4 × 4` `SO(5)`
   spinor quantum-link matrices `so5LinkU`:
   - Full `64`-state single-triangle plaquette operator `tri64PlaqA` (`Tr(U₀ U₁ U₂) + h.c.`):
     syntactic identity `tri64PlaqA = Tr(U₀ U₁ U₂) + h.c.` in terms of `so5LinkU`, exact symmetry,
     global Schur spectral bound `‖tri64PlaqA f‖² ≤ 2 ‖f‖²` across all `64` states, and explicit
     nonzero eigenvector attaining `+√2`;
   - Full `1,024`-state shared-link 2-triangle diamond `(diamondTriA, diamondTriB)` on `(Fin 4)^5`:
     explicit orthonormal `5`-state basis `diamondBasis` satisfying exact `SU(2)` Gauss invariance at
     `v₁, v₂, v₃` (`2 G_v^z = 2 G_v^x = 0`) and `2 G_{v₀}^z = +1` across all `1,024` states, exact
     subspace invariance under BOTH full `1,024`-state operators `diamondTriA` and `diamondTriB`,
     symmetric `5 × 5` matrices `diamondTriA5`, `diamondTriB5` with strict non-commutativity
     `diamondTriA5 * diamondTriB5 ≠ diamondTriB5 * diamondTriA5` (`2 ≠ -1` at entry `(1, 2)`), exact
     `2 I₅ - T_A² ⪰ 0` and `2 I₅ - T_B² ⪰ 0` with `√2` eigenvectors, exact shared-link diamond bound
     `5 I₅ - (T_A + T_B)² ⪰ 0` and exact `√5` eigenvector `diamondMaxVec5` lifted to an exact `√5`
     eigenvector `diamondMaxVec1024` of the full `1,024`-state diamond `diamondTriA + diamondTriB`,
     and exact monogamy ratio `√5 / (2 √2) = √(5 / 8) ∈ (0.79, 0.80)` (`1 - √(5 / 8) ∈ (0.20, 0.21)`);
   - Exact `n_r`-copy `SU(N)` rishon 3-link triangle scaling from the `2 × 2` mode-hop matrix
     `rishonModeHop` (`⟨coh | hop | coh⟩ = 1 / 2`, `‖hop |vac⟩‖² = 1`): factorized coherent trace
     `N n_r³ / 4`, orthogonal vacuum-transition norm² `(N n_r)³`, universal ratio reduction
     `n_r^{3/2}`, specialized at `N = 3, n_r = 2` (`3/4 → 6`, `27 → 216`, `2^{3/2} = 2 √2 ∈ (2.8, 2.9)`);
2. Universal `SL(2, ℤ)` weight-4 modular-phase obstruction for ANY nonzero `f` obeying
   `f (mobiusS τ) = τ⁴ f τ` (`f(-1/τ) / ‖f(-1/τ)‖ = (τ / ‖τ‖)⁴ (f τ / ‖f τ‖)`, proving raw weight-4
   argument breaks `S`-invariance at EVERY CP-violating open-fundamental-domain point
   `InOpenFundDom τ ∧ τ.re ≠ 0`, instantiated on `tauZ36Ray130` and `interiorModularWitness`),
   contrasted against both nonzero weight-0 `S`-invariance (`j τ ≠ 0 → j (mobiusS τ) = j τ`) and
   exact weight-compensation cancellation `f (mobiusS τ) * g (mobiusS τ) = f τ * g τ` for weight
   `+4` paired with weight `-4` (`E_4(τ) · Y_{126}^{(k=-4)}(τ)`);
3. Exact rank-5 algebraic characterization of the `17`-to-`15` `Spin(10)` fermion mass-ratio system:
   the `3` rational identities fixing `m_μ / m_s` and `m_d / m_e`, constructive surjectivity of the
   `5` spanning-tree ratios `{m_d/m_s, m_s/m_b, m_e/m_μ, m_μ/m_τ, m_b/m_τ}` onto all of `(ℝ_{>0})⁵`,
   and exact 1D positive scale-fiber uniqueness (`m'_i = c m_i` for a unique `c > 0`).

Does not prove:
- Full curved branching 5D hyperbolic bulk graph dynamics beyond the 1D transverse orbifold stack,
  or non-perturbative 4D chiral gauge coupling (SMG/overlap regularization);
- Two-loop `N_f = 6 → 5 → 4 → 3` QCD + Pati-Salam + `y_t` RK4 integration (`α_s(M_Z) = 0.1181`,
  `Λ_QCD^{(5)} = 212.7 MeV`);
- Global `≤ √5` spectral maximality over the `1,019` states orthogonal to the explicit `5D`
  `v₁, v₂, v₃`-singlet, `v₀`-doublet Gauss sector of the `1,024`-state `SU(2)` spinor diamond,
  external-field `D₄` vs `D₃` phase scans, sparse-Lanczos `3,125`-state `5`-state diamond or
  `8,000`-state `SU(3)` closed triangle diagonalization (`λ_max = 10.5574`, `g_c²(D₄, n_r = 1) = 0`),
  or full non-perturbative 5D lattice Monte Carlo on `D₄ × [0, 5]`;
- Explicit `q`-series construction of `E_4(τ)` and its non-vanishing on `ℱ°`;
- Numerical zero-free-phase and two-VEV-phase 17-observable `Spin(10)` fits or dynamical
  zero-parameter stabilization of `τ_*`;
- Resolution of the Strong Single-Dominant-Instanton Weak Gravity Conjecture (`S_IR f_eff > 300`).
-/
theorem thm_cobs_shared_link_monogamy_modular_phase_and_17obs_dof_boundary :
    -- (1) Exact SO(5) 4-state spinor diamond monogamy (64-state global √2 + 1024-state 5D sector √5) & n_r-copy SU(N) scaling
    ((∀ (f : TriState → ℝ) (r : TriState),
        tri64PlaqA f r =
          ∑ c : TriState,
            (∑ i0 : Fin 2, ∑ i1 : Fin 2, ∑ i2 : Fin 2,
              (so5LinkU i0 i1 r.1 c.1 * so5LinkU i1 i2 r.2.1 c.2.1 * so5LinkU i2 i0 r.2.2 c.2.2 +
               so5LinkU i0 i1 c.1 r.1 * so5LinkU i1 i2 c.2.1 r.2.1 * so5LinkU i2 i0 c.2.2 r.2.2)) *
            f c) ∧
     ((∀ r c : TriState, tri64PlaqATwiceInt r c = tri64PlaqATwiceInt c r) ∧
      (∀ f : TriState → ℝ,
        ∑ r : TriState, tri64PlaqA f r ^ 2 ≤ 2 * ∑ r : TriState, f r ^ 2) ∧
      (tri64MaxEigVec ≠ 0 ∧
        ∀ r : TriState, tri64PlaqA tri64MaxEigVec r = Real.sqrt 2 * tri64MaxEigVec r)) ∧
     ((∀ p q : Fin 5,
        (∑ s : DiamondState, diamondBasis p s * diamondBasis q s) = if p = q then 1 else 0) ∧
      (∀ (p : Fin 5) (s : DiamondState),
        diamondGauss2V1z (diamondBasisInt p) s = 0 ∧
        diamondGauss2V1x (diamondBasisInt p) s = 0 ∧
        diamondGauss2V2z (diamondBasisInt p) s = 0 ∧
        diamondGauss2V2x (diamondBasisInt p) s = 0 ∧
        diamondGauss2V3z (diamondBasisInt p) s = 0 ∧
        diamondGauss2V3x (diamondBasisInt p) s = 0 ∧
        diamondGauss2V0z (diamondBasisInt p) s = diamondBasisInt p s) ∧
      (∀ (q : Fin 5) (s : DiamondState),
        diamondTriA (diamondBasis q) s = ∑ p : Fin 5, diamondTriA5 p q * diamondBasis p s ∧
        diamondTriB (diamondBasis q) s = ∑ p : Fin 5, diamondTriB5 p q * diamondBasis p s) ∧
      ((diamondTriA5)ᵀ = diamondTriA5 ∧
       (diamondTriB5)ᵀ = diamondTriB5 ∧
       diamondTriA5 * diamondTriB5 ≠ diamondTriB5 * diamondTriA5 ∧
       (diamondTriA5 * diamondTriB5) 1 2 = 2 ∧
       (diamondTriB5 * diamondTriA5) 1 2 = -1 ∧
       (∀ w : Fin 5 → ℝ,
         ∑ i : Fin 5, (diamondTriA5.mulVec w i) ^ 2 ≤ 2 * ∑ i : Fin 5, (w i) ^ 2) ∧
       (∀ w : Fin 5 → ℝ,
         ∑ i : Fin 5, (diamondTriB5.mulVec w i) ^ 2 ≤ 2 * ∑ i : Fin 5, (w i) ^ 2) ∧
       (diamondTriA5.mulVec ![1, 1, 0, 0, 0] = Real.sqrt 2 • ![1, 1, 0, 0, 0]) ∧
       (diamondTriB5.mulVec ![1, 0, 1, 0, 0] = Real.sqrt 2 • ![1, 0, 1, 0, 0]) ∧
       (∀ w : Fin 5 → ℝ,
         ∑ i : Fin 5, ((diamondTriA5 + diamondTriB5).mulVec w i) ^ 2 ≤
           5 * ∑ i : Fin 5, (w i) ^ 2) ∧
       diamondMaxVec5 ≠ 0 ∧
       (diamondTriA5 + diamondTriB5).mulVec diamondMaxVec5 = Real.sqrt 5 • diamondMaxVec5 ∧
       diamondMaxVec1024 ≠ 0 ∧
       (∀ s : DiamondState,
         diamondTriA diamondMaxVec1024 s + diamondTriB diamondMaxVec1024 s =
           Real.sqrt 5 * diamondMaxVec1024 s))) ∧
     (Real.sqrt 5 / (2 * Real.sqrt 2) = Real.sqrt (5 / 8) ∧
      (79 : ℝ) / 100 < Real.sqrt (5 / 8) ∧
      Real.sqrt (5 / 8) < (80 : ℝ) / 100 ∧
      (20 : ℝ) / 100 < 1 - Real.sqrt (5 / 8) ∧
      1 - Real.sqrt (5 / 8) < (21 : ℝ) / 100) ∧
     ((rishonModeCoh ⬝ᵥ rishonModeHop.mulVec rishonModeCoh = (1 : ℝ) / 2 ∧
       (∑ i : Fin 2, (rishonModeHop.mulVec rishonModeVac i) ^ 2) = 1) ∧
      (∀ (N nr : ℕ), 1 ≤ N → 1 ≤ nr →
        rishonCoherentTriTrace N nr = (N : ℝ) * (nr : ℝ) ^ 3 / 4 ∧
        rishonVacTriNormSq N nr = ((N : ℝ) * (nr : ℝ)) ^ 3 ∧
        rishonVacToCoherentRatio N nr = 4 * Real.sqrt (N : ℝ) / (nr : ℝ) ^ ((3 : ℝ) / 2) ∧
        rishonVacToCoherentRatio N 1 / rishonVacToCoherentRatio N nr = (nr : ℝ) ^ ((3 : ℝ) / 2)) ∧
      (rishonCoherentTriTrace 3 1 = (3 : ℝ) / 4 ∧
       rishonCoherentTriTrace 3 2 = 6 ∧
       rishonVacTriNormSq 3 1 = 27 ∧
       rishonVacTriNormSq 3 2 = 216 ∧
       rishonVacToCoherentRatio 3 1 / rishonVacToCoherentRatio 3 2 = (2 : ℝ) ^ ((3 : ℝ) / 2) ∧
       2 * Real.sqrt 2 = (2 : ℝ) ^ ((3 : ℝ) / 2) ∧
       (28 : ℝ) / 10 < (2 : ℝ) ^ ((3 : ℝ) / 2) ∧
       (2 : ℝ) ^ ((3 : ℝ) / 2) < (29 : ℝ) / 10))) ∧
    -- (2) Universal SL(2, Z) weight-4 modular-phase obstruction, nonzero weight-0, & weight cancellation
    ((∀ (f : ℂ → ℂ) (τ : ℂ),
       τ ≠ 0 → f τ ≠ 0 → f (mobiusS τ) = τ ^ 4 * f τ →
       f (mobiusS τ) / (‖f (mobiusS τ)‖ : ℂ) =
         (τ / (‖τ‖ : ℂ)) ^ 4 * (f τ / (‖f τ‖ : ℂ)) ∧
       ((τ / (‖τ‖ : ℂ)) ^ 4 ≠ 1 →
         f (mobiusS τ) / (‖f (mobiusS τ)‖ : ℂ) ≠ f τ / (‖f τ‖ : ℂ))) ∧
     (∀ τ : ℂ, InOpenFundDom τ → τ.re ≠ 0 →
       τ ≠ 0 ∧ (τ / (‖τ‖ : ℂ)) ^ 4 ≠ 1) ∧
     (InOpenFundDom tauZ36Ray130 ∧ tauZ36Ray130.re ≠ 0 ∧
       (tauZ36Ray130 / (‖tauZ36Ray130‖ : ℂ)) ^ 4 ≠ 1) ∧
     (InOpenFundDom interiorModularWitness ∧ interiorModularWitness.re ≠ 0 ∧
       (interiorModularWitness / (‖interiorModularWitness‖ : ℂ)) ^ 4 ≠ 1) ∧
     (∀ (j : ℂ → ℂ) (τ : ℂ), j τ ≠ 0 → j (mobiusS τ) = j τ →
       j (mobiusS τ) / (‖j (mobiusS τ)‖ : ℂ) = j τ / (‖j τ‖ : ℂ)) ∧
     (∀ (f g : ℂ → ℂ) (τ : ℂ),
       τ ≠ 0 → f (mobiusS τ) = τ ^ 4 * f τ → g (mobiusS τ) = τ⁻¹ ^ 4 * g τ →
       f (mobiusS τ) * g (mobiusS τ) = f τ * g τ ∧
       (f τ * g τ ≠ 0 →
         (f (mobiusS τ) * g (mobiusS τ)) / (‖f (mobiusS τ) * g (mobiusS τ)‖ : ℂ) =
           (f τ * g τ) / (‖f τ * g τ‖ : ℂ)))) ∧
    -- (3) Exact rank-5 surjectivity and 1D scale-fiber uniqueness of Spin(10) fermion mass ratios
    ((∀ m_e m_mu m_tau m_d m_s m_b : ℝ,
       0 < m_e → 0 < m_mu → 0 < m_tau → 0 < m_d → 0 < m_s → 0 < m_b →
       m_mu / m_s = (m_mu / m_tau) / ((m_s / m_b) * (m_b / m_tau)) ∧
       m_d / m_e =
         ((m_d / m_s) * (m_s / m_b) * (m_b / m_tau)) / ((m_e / m_mu) * (m_mu / m_tau)) ∧
       m_d / m_e = (m_d / m_s) / ((m_mu / m_s) * (m_e / m_mu))) ∧
     (∀ r_ds r_sb r_em r_mt r_bt : ℝ,
       0 < r_ds → 0 < r_sb → 0 < r_em → 0 < r_mt → 0 < r_bt →
       let m_tau : ℝ := 1
       let m_mu : ℝ := r_mt
       let m_e : ℝ := r_em * r_mt
       let m_b : ℝ := r_bt
       let m_s : ℝ := r_sb * r_bt
       let m_d : ℝ := r_ds * r_sb * r_bt
       0 < m_e ∧ 0 < m_mu ∧ 0 < m_tau ∧ 0 < m_d ∧ 0 < m_s ∧ 0 < m_b ∧
       m_d / m_s = r_ds ∧ m_s / m_b = r_sb ∧ m_e / m_mu = r_em ∧
       m_mu / m_tau = r_mt ∧ m_b / m_tau = r_bt) ∧
     (∀ m_e m_mu m_tau m_d m_s m_b m_e' m_mu' m_tau' m_d' m_s' m_b' : ℝ,
       0 < m_e → 0 < m_mu → 0 < m_tau → 0 < m_d → 0 < m_s → 0 < m_b →
       0 < m_e' → 0 < m_mu' → 0 < m_tau' → 0 < m_d' → 0 < m_s' → 0 < m_b' →
       ((m_d' / m_s' = m_d / m_s ∧ m_s' / m_b' = m_s / m_b ∧ m_e' / m_mu' = m_e / m_mu ∧
         m_mu' / m_tau' = m_mu / m_tau ∧ m_b' / m_tau' = m_b / m_tau) ↔
        ∃! c : ℝ, 0 < c ∧
          m_e' = c * m_e ∧ m_mu' = c * m_mu ∧ m_tau' = c * m_tau ∧
          m_d' = c * m_d ∧ m_s' = c * m_s ∧ m_b' = c * m_b))) :=
  ⟨⟨tri64PlaqA_eq_so5LinkU_trace,
    tri64_global_spectral_bound_and_eigenvector,
    diamond_5d_subspace_embedding_and_monogamy,
    shared_link_monogamy_ratio_bounds,
    rishon_nr_copy_triangle_scaling⟩,
   sl2z_modular_phase_obstruction,
   spin10_17_to_15_mass_ratio_redundancy⟩

end Chiral33343OrbifoldBulkClockworkAndSharedSpin10Boundary
end Vibe

end
end
