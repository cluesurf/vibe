module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Analysis.Complex.Norm
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Analysis.SpecialFunctions.Pow.Real
public import Mathlib.Basic.Complex.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Vibe.FiveOrthoplex33343Spin10AndIndexOneEmbedding
public import Vibe.QuarkDoubleCover2TModuliStabilizationAndGoldbergerWiseCusp
public import Vibe.SingleModulusGlobalMinimaSequesteringAndNonAbelianD4

import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Chiral `{3, 3, 3, 4, 3}` `ℤ₂`-Orbifold `48`-Weyl Brane Trapping, Warped Golden-Ratio Clockwork Asymptotic-Freedom Protection, and Shared-Link / Modular-Phase / `17`-to-`15` `Spin(10)` Boundaries

Scope: Three constructive, custom-axiom-free Lean 4.35.0 public headline theorems formalizing:
(1) the exact `s₀` `ℤ₂`-orbifold split of `c₀`'s `32` facets on `v₀^⊥` (`16` in-plane fixed,
`8 + 8` transverse swapped, `8 + 8` chirality-preserving inside both `16_L` and `16_R`) and the
exact 1D open-interval Witten-de Rham chiral difference operator `D_orb` / `D_orb†` for all
`N ≥ 1` (`⟨D_orb f, g⟩ = ⟨f, D_orb† g⟩`, exact 1D `16_L` zero-mode profile giving `3 × 16 = 48`
Weyl zero modes, literal `ker(D_orb†) = {0}` mirror absence, and exact exponential brane trapping
`> 91%` at `y = 0`, `> 99.19%` on `y ∈ {0, 1}`, `< 10⁻¹²` at `y = 12` for `lam = 3 / 10`);
(2) the exact `K × K` discrete clockwork energy/mass matrix (`ker = span{v₀}`, Kaplan-Rattazzi
normalization `N₀²`, native `q = φ²`, `K = 7` `f_eff > 1.2 M_{Pl,red}` and `S_grav = 305`
`f_eff > 1.14 M_{Pl,red}`), the exact closed-form 5D asymptotic-freedom gauge-instanton wiggle
theorem `R_wiggle = q^{(b_GUT + 2) steps}` (`< 1 ↔ b_GUT < -2`, `< 10⁻⁵⁰` at `b_GUT = -25` vs
`> 10⁴⁰` at `b_GUT = +17`), and the exact gravitational-wormhole slope-trapping boundary plus
`> 300×` Strong Single-Dominant-Instanton WGC tension;
(3) exact shared-link quantum monogamy (`√5 / (2√2) = √(5/8) ∈ (0.79, 0.80)`) and `n_r = 1 → 2`
singlet-excess scaling (`2√2 = 2^{3/2} ∈ (2.8, 2.9)`), exact `SL(2, ℤ)` weight-4 modular-phase
`S`-non-invariance (`E_4` vs weight-0 `j`) on every CP-violating point of `ℱ°` (instantiated on
`tauZ36Ray130` and `-1/4 + (5/4) i`), and exact `17`-to-`15` algebraic redundancy of `Spin(10)`
mass ratios (`m_μ / m_s`, `m_d / m_e`).

Does not prove: Full curved branching 5D hyperbolic bulk graph dynamics beyond the 1D transverse
orbifold stack, non-perturbative 4D lattice chiral gauge coupling (SMG/overlap regularization),
2-loop `N_f = 6 → 5` QCD RK4 integration (`α_s(M_Z) = 0.1181`), sparse-Lanczos `1,024` / `3,125`
/ `8,000`-state multi-plaquette cluster diagonalization or full non-perturbative 5D lattice Monte
Carlo on `D₄ × [0, 5]`, numerical 17-observable `Spin(10)` fits (`A3-17-3` `8.70%` / `A3-17-9`
`χ² = 44.6`) or dynamical stabilization of `τ_*`, coupled Friedmann + Klein-Gordon multi-harmonic
RK4 cosmology, or resolution of the Strong Single-Dominant-Instanton WGC (`S_IR f_eff > 300`).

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
  (gram6 simpleRoot5 coxeter33343Gen orthoplexFacet32 evenSpinor16L oddSpinor16R
    wb5BitAction goldenRatio
    thm_fose_integer_gl6z_33343_golden_warp_and_index_one_3434_embedding)
open Vibe.QuarkDoubleCover2TModuliStabilizationAndGoldbergerWiseCusp
  (InOpenFundDom mobiusS bpstInstantonAction tauZ36Ray130
    thm_qmgw_double_cover_2t_sl23_and_boundary_cp_vanishing_wall)
open Vibe.SingleModulusGlobalMinimaSequesteringAndNonAbelianD4
  (wgcAxionDecayRatio
    thm_smgn_sequestering_shift_immunity_future_decay_and_wgc_clockwork)

/-! ## Section 1: Exact `s₀` `ℤ₂`-Orbifold Facet Split, Open-Interval Chiral Kernel (`48` Weyl Modes, `0` Mirrors), and Brane Trapping -/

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

private lemma s0_orbifold_facet_split_on_c0 :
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
        gram6 (simpleRoot5 0) (orthoplexFacet32 a) ≠ 0).card = 8) := by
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
  refine ⟨⟨by decide, by decide, by decide⟩, hS0Fix,
    fun a => ⟨hS0Act a, hInvol a, hNeg a, hSwap2 a, hEvenPres a, hOddPres a⟩,
    ⟨by decide, by decide, by decide, by decide, by decide, by decide, by decide, by decide⟩⟩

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
    apply congrArg g
    exact Fin.ext (by simp)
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
  have hIdx : y = ⟨N - 1 - (N - 1 - y.val), by omega⟩ := Fin.ext (by omega)
  rw [hIdx]
  exact hRes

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
        omega
      rw [hExp]
      field_simp [hDenNe]
      ring

private lemma orbifold_brane_trapping_bounds :
    (∀ (N : ℕ) (lam : ℝ), 0 < lam → lam < 1 →
      orbifoldNormSq lam N = (1 - lam ^ (2 * (N + 1))) / (1 - lam ^ 2) ∧
      1 ≤ orbifoldNormSq lam N ∧
      orbifoldNormSq lam N < 1 / (1 - lam ^ 2)) ∧
    (∀ N : ℕ, 2 ≤ N →
      (91 : ℝ) / 100 < 1 / orbifoldNormSq ((3 : ℝ) / 10) N ∧
      (9919 : ℝ) / 10000 < (1 + ((3 : ℝ) / 10) ^ 2) / orbifoldNormSq ((3 : ℝ) / 10) N) ∧
    (((3 : ℝ) / 10) ^ 24 / orbifoldNormSq ((3 : ℝ) / 10) 12 < (10 : ℝ) ^ (-12 : ℤ)) := by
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
  have hConcrete : ∀ N : ℕ, 2 ≤ N →
      (91 : ℝ) / 100 < 1 / orbifoldNormSq ((3 : ℝ) / 10) N ∧
      (9919 : ℝ) / 10000 < (1 + ((3 : ℝ) / 10) ^ 2) / orbifoldNormSq ((3 : ℝ) / 10) N := by
    intro N _
    have hB := hGen N ((3 : ℝ) / 10) (by norm_num) (by norm_num)
    have hNormPos : 0 < orbifoldNormSq ((3 : ℝ) / 10) N := by linarith [hB.2.1]
    have hDenEq : (1 : ℝ) / (1 - ((3 : ℝ) / 10) ^ 2) = 100 / 91 := by norm_num
    have hNormLt : orbifoldNormSq ((3 : ℝ) / 10) N < 100 / 91 := by linarith [hB.2.2, hDenEq]
    constructor
    · rw [lt_div_iff₀ hNormPos]
      linarith
    · rw [lt_div_iff₀ hNormPos]
      linarith
  have hFar : ((3 : ℝ) / 10) ^ 24 / orbifoldNormSq ((3 : ℝ) / 10) 12 < (10 : ℝ) ^ (-12 : ℤ) := by
    have hB := hGen 12 ((3 : ℝ) / 10) (by norm_num) (by norm_num)
    have hNormGe : (1 : ℝ) ≤ orbifoldNormSq ((3 : ℝ) / 10) 12 := hB.2.1
    have hNumPos : (0 : ℝ) ≤ ((3 : ℝ) / 10) ^ 24 := by positivity
    have hLe : ((3 : ℝ) / 10) ^ 24 / orbifoldNormSq ((3 : ℝ) / 10) 12 ≤ ((3 : ℝ) / 10) ^ 24 :=
      div_le_self hNumPos hNormGe
    have hSmall : ((3 : ℝ) / 10) ^ 24 < (10 : ℝ) ^ (-12 : ℤ) := by norm_num
    exact lt_of_le_of_lt hLe hSmall
  exact ⟨hGen, hConcrete, hFar⟩

/--
Scope: Formalizes the exact `s₀` `ℤ₂`-orbifold split of `c₀`'s `32` facets on `v₀^⊥` inside
`{3, 3, 3, 4, 3}` (`16` in-plane facets fixed pointwise by `s₀`, `8 + 8` transverse facets
bijectively swapped by `s₀`, preserving `evenSpinor16L` (`16_L`) and `oddSpinor16R` (`16_R`) as
`8 + 4 + 4` separately), together with the exact open-interval 1D Witten-de Rham chiral difference
operator `D_orb` (`orbifoldForwardDiff`, Neumann `(+, +)` on `16_L`) and its formal adjoint
`D_orb†` (`orbifoldAdjointDiff`, Dirichlet `(-, -)` on `16_R`) for all `N ≥ 1` and all `lam ∈ (0, 1)`:
exact adjointness `⟨D_orb f, g⟩ = ⟨f, D_orb† g⟩`, exact 1D `16_L` zero-mode profile `f₀(y) = λ^y`
(`48 = Fintype.card (Fin 3 × evenSpinor16L)` Weyl zero modes across the `3` `S₃`-color sectors),
literal mirror-zero-mode absence `ker(D_orb†) = {0}` on `[0, N]` for every `N ≥ 1` and every `lam`,
and exact exponential brane-trapping bounds (`> 91%` on `y = 0`, `> 99.19%` on `y ∈ {0, 1}` for all
`N ≥ 2`, and `< 10⁻¹²` at `y = 12` for `lam = 3 / 10`).

Does not prove: Full curved branching 5D hyperbolic bulk-graph dynamics outside `v₀^⊥` beyond the
1D transverse orbifold layer stack, unitary split-step walk `U_orb` / periodic Kaplan `U_DW`
numerical diagonalization, non-perturbative 4D lattice chiral gauge coupling (SMG/overlap
regularization), or breaking of the `S₃` 3-generation mass degeneracy.
-/
theorem thm_cobs_chiral_33343_orbifold_48_weyl_zero_modes_and_brane_trapping :
    -- (1) Exact s₀ Z₂-orbifold split of c₀'s 32 facets on v₀^⊥ preserving 16_L and 16_R
    (((Finset.univ.filter fun a : Fin 32 =>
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
         gram6 (simpleRoot5 0) (orthoplexFacet32 a) ≠ 0).card = 8)) ∧
    -- (2) Exact open-interval Z₂ orbifold Witten-de Rham chiral kernel, 0 mirrors, and trapping
    ((∀ (N : ℕ) (lam : ℝ) (f : Fin (N + 1) → ℝ) (g : Fin N → ℝ),
       ∑ y : Fin N, orbifoldForwardDiff lam f y * g y =
         ∑ y : Fin (N + 1), f y * orbifoldAdjointDiff lam g y) ∧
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
     (∀ (N : ℕ) (lam : ℝ), 0 < lam → lam < 1 →
       orbifoldNormSq lam N = (1 - lam ^ (2 * (N + 1))) / (1 - lam ^ 2) ∧
       1 ≤ orbifoldNormSq lam N ∧
       orbifoldNormSq lam N < 1 / (1 - lam ^ 2)) ∧
     (∀ N : ℕ, 2 ≤ N →
       (91 : ℝ) / 100 < 1 / orbifoldNormSq ((3 : ℝ) / 10) N ∧
       (9919 : ℝ) / 10000 < (1 + ((3 : ℝ) / 10) ^ 2) / orbifoldNormSq ((3 : ℝ) / 10) N) ∧
     (((3 : ℝ) / 10) ^ 24 / orbifoldNormSq ((3 : ℝ) / 10) 12 < (10 : ℝ) ^ (-12 : ℤ))) := by
  have hCard16L : evenSpinor16L.card = 16 := by decide
  have hCard16R : oddSpinor16R.card = 16 := by decide
  have hCard48 : Fintype.card (Fin 3 × evenSpinor16L) = 48 := by
    rw [Fintype.card_prod, Fintype.card_fin, Fintype.card_coe, hCard16L]
  refine ⟨s0_orbifold_facet_split_on_c0,
    ⟨fun N lam f g => orbifold_adjoint_inner_product lam f g, ?_,
      ⟨hCard16L, hCard16R, hCard48⟩,
      fun N lam g hKer => orbifold_adjoint_kernel_trivial lam g hKer,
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

/-! ## Section 2: Exact `K × K` Golden-Ratio Clockwork Spectrum and 5D Asymptotic-Freedom Wiggle Theorem -/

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

/-- Squared Kaplan-Rattazzi zero-mode normalization `N₀² = ∑_{j=0}^{K-1} (q^{-j})²`. -/
def clockworkNormSq (q : ℝ) (K : ℕ) : ℝ :=
  ∑ j : Fin K, (q ^ (-(j.val : ℤ))) ^ 2

/-- 1-loop 5D warped-bulk running BPST gauge-instanton action
    `S_UV(steps) = S_IR - b_GUT * steps * ln q` (`steps = K - 1 - j`). -/
def bulkRunningInstantonAction (sIR bGUT q : ℝ) (steps : ℕ) : ℝ :=
  sIR - bGUT * (steps : ℝ) * Real.log q

/-- Clockwork harmonic curvature-to-IR wiggle ratio `R_wiggle = e^{-(S_UV - S_IR)} q^{2 steps}`. -/
def clockworkWiggleRatio (sUV sIR q : ℝ) (steps : ℕ) : ℝ :=
  Real.exp (-(sUV - sIR)) * q ^ (2 * steps)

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
  exact ⟨hMulZero, hZeroNe, hKerIff⟩

private lemma clockwork_kaplan_rattazzi_norm_sq :
    (∀ (K : ℕ) (q : ℝ), 1 ≤ K → 1 < q →
      clockworkNormSq q K = (q ^ 2 - q ^ (-(2 * ((K - 1 : ℕ) : ℤ)))) / (q ^ 2 - 1) ∧
      clockworkNormSq q K < q ^ 2 / (q ^ 2 - 1)) ∧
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
    refine ⟨hEq, ?_⟩
    rw [hEq]
    exact div_lt_div_of_pos_right (by linarith) hDenPos
  · intro K q hK hq
    unfold clockworkNormSq
    have h0 : (⟨0, by omega⟩ : Fin K) ∈ Finset.univ := Finset.mem_univ _
    have h1 : (⟨1, by omega⟩ : Fin K) ∈ Finset.univ := Finset.mem_univ _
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
  have hTailPos : 0 < (goldenRatio ^ 2) ^ (-(2 * ((7 - 1 : ℕ) : ℤ))) :=
    zpow_pos (by linarith only [hPhi2Gt1]) _
  have hNormLo : (1170 : ℝ) / 1000 < clockworkNormSq (goldenRatio ^ 2) 7 := by
    rw [hNormEq, lt_div_iff₀ hDenPos]
    linarith only [hQ2Hi, hTailLt]
  have hNormHi : clockworkNormSq (goldenRatio ^ 2) 7 < (1172 : ℝ) / 1000 := by
    rw [hNormEq, div_lt_iff₀ hDenPos]
    linarith only [hQ2Lo, hTailPos]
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

private lemma clockwork_asymptotic_freedom_and_wormhole_boundary :
    (∀ (sIR bGUT q : ℝ) (steps : ℕ), 0 < q →
      clockworkWiggleRatio (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps =
        q ^ ((bGUT + 2) * (steps : ℝ))) ∧
    (∀ (sIR bGUT q : ℝ) (steps : ℕ), 1 < q → 1 ≤ steps →
      (clockworkWiggleRatio (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps < 1 ↔
        bGUT < -2) ∧
      (1 < clockworkWiggleRatio (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps ↔
        -2 < bGUT)) ∧
    (∀ sIR : ℝ,
      clockworkWiggleRatio
        (bulkRunningInstantonAction sIR (-25) (goldenRatio ^ 2) 6) sIR (goldenRatio ^ 2) 6 <
        (10 : ℝ) ^ (-50 : ℤ) ∧
      (10 : ℝ) ^ 40 <
        clockworkWiggleRatio
          (bulkRunningInstantonAction sIR 17 (goldenRatio ^ 2) 6) sIR (goldenRatio ^ 2) 6) ∧
    (∀ (sUV sIR q : ℝ) (steps : ℕ), 0 < q →
      (Real.exp (-(sUV - sIR)) * q ^ steps < 1 ↔
        sIR + (steps : ℝ) * Real.log q < sUV)) ∧
    (let sIR := bpstInstantonAction ((4513 : ℝ) / 100)
     (289 : ℝ) < sIR + 6 * Real.log (goldenRatio ^ 2) ∧
     sIR + 6 * Real.log (goldenRatio ^ 2) < (290 : ℝ) ∧
     clockworkWiggleRatio 305 sIR (goldenRatio ^ 2) 6 < (1 : ℝ) / 10000 ∧
     (300 : ℝ) <
       sIR * (Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) * goldenRatio ^ 12 / 305)) := by
  have hExact : ∀ (sIR bGUT q : ℝ) (steps : ℕ), 0 < q →
      clockworkWiggleRatio (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps =
        q ^ ((bGUT + 2) * (steps : ℝ)) := by
    intro sIR bGUT q steps hq
    unfold clockworkWiggleRatio bulkRunningInstantonAction
    have hPowExp : q ^ (2 * steps) = Real.exp ((2 * (steps : ℝ)) * Real.log q) := by
      have h1 : q ^ (2 * steps) = (Real.exp (Real.log q)) ^ (2 * steps) := by
        rw [Real.exp_log hq]
      rw [h1, ← Real.exp_nat_mul]
      congr 1
      push_cast
      ring
    rw [hPowExp, ← Real.exp_add, Real.rpow_def_of_pos hq]
    congr 1
    ring
  have hDich : ∀ (sIR bGUT q : ℝ) (steps : ℕ), 1 < q → 1 ≤ steps →
      (clockworkWiggleRatio (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps < 1 ↔
        bGUT < -2) ∧
      (1 < clockworkWiggleRatio (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps ↔
        -2 < bGUT) := by
    intro sIR bGUT q steps hq hSteps
    have hqPos : 0 < q := by linarith
    have hLogPos : 0 < Real.log q := Real.log_pos hq
    have hStepsPos : (0 : ℝ) < (steps : ℝ) := by exact_mod_cast (show 0 < steps by omega)
    rw [hExact sIR bGUT q steps hqPos, Real.rpow_def_of_pos hqPos]
    constructor
    · rw [Real.exp_lt_one_iff]
      constructor
      · intro hNeg
        have hFac : (bGUT + 2) * (steps : ℝ) < 0 := by nlinarith
        have hSum : bGUT + 2 < 0 := by nlinarith
        linarith
      · intro hLt
        have hFac : (bGUT + 2) * (steps : ℝ) < 0 := by nlinarith
        nlinarith
    · rw [Real.one_lt_exp_iff]
      constructor
      · intro hPos
        have hFac : 0 < (bGUT + 2) * (steps : ℝ) := by nlinarith
        have hSum : 0 < bGUT + 2 := by nlinarith
        linarith
      · intro hGt
        have hFac : 0 < (bGUT + 2) * (steps : ℝ) := by nlinarith
        nlinarith
  have hPhi2Pos : 0 < goldenRatio ^ 2 := by
    have hGt := thm_fose_integer_gl6z_33343_golden_warp_and_index_one_3434_embedding.2.1.2.2.1
    linarith
  have hPhi12Lo : (300 : ℝ) < goldenRatio ^ 12 := by
    linarith [golden_clockwork_k7_bounds.2.1]
  have hSpin10 : ∀ sIR : ℝ,
      clockworkWiggleRatio
        (bulkRunningInstantonAction sIR (-25) (goldenRatio ^ 2) 6) sIR (goldenRatio ^ 2) 6 <
        (10 : ℝ) ^ (-50 : ℤ) ∧
      (10 : ℝ) ^ 40 <
        clockworkWiggleRatio
          (bulkRunningInstantonAction sIR 17 (goldenRatio ^ 2) 6) sIR (goldenRatio ^ 2) 6 := by
    intro sIR
    constructor
    · rw [hExact sIR (-25) (goldenRatio ^ 2) 6 hPhi2Pos]
      have hExp : ((-25 : ℝ) + 2) * (6 : ℕ) = -((138 : ℕ) : ℝ) := by norm_num
      rw [hExp, Real.rpow_neg (le_of_lt hPhi2Pos), Real.rpow_natCast]
      have hPowEq : (goldenRatio ^ 2) ^ 138 = (goldenRatio ^ 12) ^ 23 := by ring
      have hGt300 : (300 : ℝ) ^ 23 < (goldenRatio ^ 12) ^ 23 :=
        pow_lt_pow_left₀ hPhi12Lo (by norm_num) (by norm_num)
      have hGt10 : (10 : ℝ) ^ 50 < (300 : ℝ) ^ 23 := by norm_num
      have hInv : (10 : ℝ) ^ (-50 : ℤ) = ((10 : ℝ) ^ 50)⁻¹ := by norm_num
      rw [hPowEq, hInv]
      exact inv_strictAnti₀ (by positivity) (lt_trans hGt10 hGt300)
    · rw [hExact sIR 17 (goldenRatio ^ 2) 6 hPhi2Pos]
      have hExp : ((17 : ℝ) + 2) * (6 : ℕ) = ((114 : ℕ) : ℝ) := by norm_num
      rw [hExp, Real.rpow_natCast]
      have hPowEq : (goldenRatio ^ 2) ^ 114 = (goldenRatio ^ 12) ^ 19 := by ring
      have hGt300 : (300 : ℝ) ^ 19 < (goldenRatio ^ 12) ^ 19 :=
        pow_lt_pow_left₀ hPhi12Lo (by norm_num) (by norm_num)
      have hGt10 : (10 : ℝ) ^ 40 < (300 : ℝ) ^ 19 := by norm_num
      rw [hPowEq]
      exact lt_trans hGt10 hGt300
  have hSlope : ∀ (sUV sIR q : ℝ) (steps : ℕ), 0 < q →
      (Real.exp (-(sUV - sIR)) * q ^ steps < 1 ↔
        sIR + (steps : ℝ) * Real.log q < sUV) := by
    intro sUV sIR q steps hq
    have hPowExp : q ^ steps = Real.exp ((steps : ℝ) * Real.log q) := by
      have h1 : q ^ steps = (Real.exp (Real.log q)) ^ steps := by rw [Real.exp_log hq]
      rw [h1, ← Real.exp_nat_mul]
    rw [hPowExp, ← Real.exp_add, Real.exp_lt_one_iff]
    constructor <;> intro h <;> linarith
  have hWormhole :
      let sIR := bpstInstantonAction ((4513 : ℝ) / 100)
      (289 : ℝ) < sIR + 6 * Real.log (goldenRatio ^ 2) ∧
      sIR + 6 * Real.log (goldenRatio ^ 2) < (290 : ℝ) ∧
      clockworkWiggleRatio 305 sIR (goldenRatio ^ 2) 6 < (1 : ℝ) / 10000 ∧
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
    have hWiggle305 : clockworkWiggleRatio 305 sIR (goldenRatio ^ 2) 6 < (1 : ℝ) / 10000 := by
      unfold clockworkWiggleRatio
      have hPowExp : (goldenRatio ^ 2) ^ (2 * 6) =
          Real.exp (2 * (6 * Real.log (goldenRatio ^ 2))) := by
        have h1 : (goldenRatio ^ 2) ^ (2 * 6) =
            (Real.exp (Real.log (goldenRatio ^ 2))) ^ (2 * 6) := by
          rw [Real.exp_log hPhi2Pos]
        rw [h1, ← Real.exp_nat_mul]
        congr 1
        push_cast
        ring
      rw [hPowExp, ← Real.exp_add]
      have hLogInv : Real.log ((1 : ℝ) / 10000) = -(4 * Real.log 2 + 4 * Real.log 5) := by
        rw [one_div, Real.log_inv,
          show (10000 : ℝ) = (2 : ℝ) ^ 4 * (5 : ℝ) ^ 4 by norm_num,
          Real.log_mul (by norm_num) (by norm_num), Real.log_pow, Real.log_pow]
        push_cast
        ring
      have hExpLt : -(305 - sIR) + 2 * (6 * Real.log (goldenRatio ^ 2)) <
          Real.log ((1 : ℝ) / 10000) := by
        rw [hLogInv]
        linarith
      have hE := Real.exp_lt_exp.mpr hExpLt
      rwa [Real.exp_log (by norm_num : (0 : ℝ) < 1 / 10000)] at hE
    have hStrongWgc :
        (300 : ℝ) <
          sIR * (Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) * goldenRatio ^ 12 / 305) := by
      have hFeff := golden_clockwork_k7_bounds.2.2.2.2.2.2
      nlinarith
    exact ⟨by linarith, by linarith, hWiggle305, hStrongWgc⟩
  exact ⟨hExact, hDich, hSpin10, hSlope, hWormhole⟩

/--
Scope: Formalizes the exact `K × K` discrete clockwork quadratic energy and symmetric mass matrix
(`vᵀ M_CW² v = clockworkEnergy q v ≥ 0`, exact 1D zero-mode characterization
`clockworkEnergy q v = 0 ↔ ∀ j, v j = v 0 * q^{-j}`, exact Kaplan-Rattazzi normalization identity
`clockworkNormSq q K = (q² - q^{-2(K-1)}) / (q² - 1) > 1` for `K ≥ 2, q > 1`, and native
`{3, 3, 3, 4, 3}` golden-ratio `q = φ²`, `K = 7` (`ΔD = 6`) instantiation giving
`321 < φ¹² < 323`, `1.08 < N₀ < 1.09`, `f_eff > 1.2 M_{Pl,red}` at bare `M₉₆` BPST action, and
`f_eff > 1.14 M_{Pl,red}` at `S_grav = 305`), together with the exact closed-form 5D
asymptotic-freedom gauge-instanton protection theorem
`R_wiggle = q^{(b_GUT + 2) steps}` (`< 1 ↔ b_GUT < -2`, `< 10⁻⁵⁰` for `Spin(10) + 3×16_L + 10_H`
at `b_GUT = -25` versus `> 10⁴⁰` for heavy bulk `126̄ + 210` at `b_GUT = +17`), the exact
gravitational-wormhole slope-trapping boundary (`289 < S_IR + 6 ln(φ²) < 290`, `< 10⁻⁴` wiggle at
`S_UV = 305`), and the explicit `> 300×` Strong Single-Dominant-Instanton WGC tension.

Does not prove: Heavy clockwork gear eigenvalue Jacobi diagonalization (`m_n² / m² = 1 + q² - 2 q cos(nπ/K)`),
coupled Friedmann + Klein-Gordon multi-harmonic RK4 cosmology (`w₀, w_a, Ω_φ(0), Ω_φ(1100)`),
dynamical UV completion selecting `S_grav = 305` or compact periodicity of non-integer `q = φ²`,
or resolution of the Strong Single-Dominant-Instanton WGC (`S_IR f_eff > 300`).
-/
theorem thm_cobs_golden_clockwork_spectrum_and_asymptotic_freedom_wiggle_theorem :
    -- (1) Exact K x K discrete clockwork energy, unique zero mode, Kaplan-Rattazzi N₀, and q = φ² K = 7
    ((∀ (K : ℕ) (q : ℝ),
       (clockworkMassMat q K)ᵀ = clockworkMassMat q K ∧
       (∀ v : Fin K → ℝ, v ⬝ᵥ (clockworkMassMat q K).mulVec v = clockworkEnergy q v) ∧
       (∀ v : Fin K → ℝ, 0 ≤ clockworkEnergy q v)) ∧
     (∀ (K : ℕ) (q : ℝ) (hK : 2 ≤ K), 1 < q →
       (clockworkMassMat q K).mulVec (clockworkZeroMode q K) = 0 ∧
       clockworkZeroMode q K ≠ 0 ∧
       (∀ v : Fin K → ℝ,
         clockworkEnergy q v = 0 ↔
           ∀ j : Fin K, v j = v ⟨0, by omega⟩ * q ^ (-(j.val : ℤ)))) ∧
     (∀ (K : ℕ) (q : ℝ), 1 ≤ K → 1 < q →
       clockworkNormSq q K = (q ^ 2 - q ^ (-(2 * ((K - 1 : ℕ) : ℤ)))) / (q ^ 2 - 1) ∧
       clockworkNormSq q K < q ^ 2 / (q ^ 2 - 1)) ∧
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
    -- (2) Exact 5D asymptotic-freedom wiggle theorem, gravitational-wormhole boundary, & WGC tension
    ((∀ (sIR bGUT q : ℝ) (steps : ℕ), 0 < q →
       clockworkWiggleRatio (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps =
         q ^ ((bGUT + 2) * (steps : ℝ))) ∧
     (∀ (sIR bGUT q : ℝ) (steps : ℕ), 1 < q → 1 ≤ steps →
       (clockworkWiggleRatio (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps < 1 ↔
         bGUT < -2) ∧
       (1 < clockworkWiggleRatio (bulkRunningInstantonAction sIR bGUT q steps) sIR q steps ↔
         -2 < bGUT)) ∧
     (∀ sIR : ℝ,
       clockworkWiggleRatio
         (bulkRunningInstantonAction sIR (-25) (goldenRatio ^ 2) 6) sIR (goldenRatio ^ 2) 6 <
         (10 : ℝ) ^ (-50 : ℤ) ∧
       (10 : ℝ) ^ 40 <
         clockworkWiggleRatio
           (bulkRunningInstantonAction sIR 17 (goldenRatio ^ 2) 6) sIR (goldenRatio ^ 2) 6) ∧
     (∀ (sUV sIR q : ℝ) (steps : ℕ), 0 < q →
       (Real.exp (-(sUV - sIR)) * q ^ steps < 1 ↔
         sIR + (steps : ℝ) * Real.log q < sUV)) ∧
     (let sIR := bpstInstantonAction ((4513 : ℝ) / 100)
      (289 : ℝ) < sIR + 6 * Real.log (goldenRatio ^ 2) ∧
      sIR + 6 * Real.log (goldenRatio ^ 2) < (290 : ℝ) ∧
      clockworkWiggleRatio 305 sIR (goldenRatio ^ 2) 6 < (1 : ℝ) / 10000 ∧
      (300 : ℝ) <
        sIR * (Real.sqrt (clockworkNormSq (goldenRatio ^ 2) 7) * goldenRatio ^ 12 / 305))) :=
  ⟨⟨clockwork_quadratic_form_and_kernel.1,
    clockwork_quadratic_form_and_kernel.2,
    clockwork_kaplan_rattazzi_norm_sq.1,
    clockwork_kaplan_rattazzi_norm_sq.2,
    golden_clockwork_k7_bounds.2⟩,
   clockwork_asymptotic_freedom_and_wormhole_boundary⟩

/-! ## Section 3: Exact Shared-Link Monogamy Ratios, `SL(2, ℤ)` Modular-Phase Obstruction (`E_4` vs `j`), and `17`-to-`15` `Spin(10)` Mass-Ratio Redundancy -/

/-- Explicit interior modular witness `τ = -1/4 + (5/4) i ∈ ℱ°` with `Re(τ) ≠ 0`. -/
def interiorModularWitness : ℂ :=
  -((1 : ℝ) / 4 : ℂ) + ((5 : ℝ) / 4 : ℂ) * Complex.I

private lemma shared_link_monogamy_and_nr2_ratios :
    Real.sqrt 5 / (2 * Real.sqrt 2) = Real.sqrt (5 / 8) ∧
    (79 : ℝ) / 100 < Real.sqrt (5 / 8) ∧
    Real.sqrt (5 / 8) < (80 : ℝ) / 100 ∧
    (20 : ℝ) / 100 < 1 - Real.sqrt (5 / 8) ∧
    1 - Real.sqrt (5 / 8) < (21 : ℝ) / 100 ∧
    2 * Real.sqrt 2 = (2 : ℝ) ^ ((3 : ℝ) / 2) ∧
    (28 : ℝ) / 10 < (2 : ℝ) ^ ((3 : ℝ) / 2) ∧
    (2 : ℝ) ^ ((3 : ℝ) / 2) < (29 : ℝ) / 10 := by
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
  exact ⟨hEq58, h58Lo, h58Hi, by linarith, by linarith, hPow32, h32Lo, h32Hi⟩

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
    (∀ (j : ℂ → ℂ) (τ : ℂ), j (mobiusS τ) = j τ →
      j (mobiusS τ) / (‖j (mobiusS τ)‖ : ℂ) = j τ / (‖j τ‖ : ℂ)) := by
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
      have hSq : τ ^ 2 = τ * τ := sq τ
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
      unfold interiorModularWitness; simp; norm_num
    have hNsq : Complex.normSq interiorModularWitness = 26 / 16 := by
      rw [Complex.normSq_apply, hRe, hIm]; norm_num
    refine ⟨⟨by linarith, by linarith, by linarith, by linarith⟩, by linarith⟩
  have hWeight0 : ∀ (j : ℂ → ℂ) (τ : ℂ), j (mobiusS τ) = j τ →
      j (mobiusS τ) / (‖j (mobiusS τ)‖ : ℂ) = j τ / (‖j τ‖ : ℂ) := by
    intro j τ hJ
    rw [hJ]
  exact ⟨hWeight4, hOpenNoFourth,
    ⟨hRay130Dom.1, hRay130Dom.2, (hOpenNoFourth tauZ36Ray130 hRay130Dom.1 hRay130Dom.2).2⟩,
    ⟨hWitDom.1, hWitDom.2, (hOpenNoFourth interiorModularWitness hWitDom.1 hWitDom.2).2⟩,
    hWeight0⟩

private lemma spin10_17_to_15_mass_ratio_redundancy :
    (∀ m_e m_mu m_tau m_d m_s m_b : ℝ,
      0 < m_e → 0 < m_mu → 0 < m_tau → 0 < m_d → 0 < m_s → 0 < m_b →
      m_mu / m_s = (m_mu / m_tau) / ((m_s / m_b) * (m_b / m_tau)) ∧
      m_d / m_e =
        ((m_d / m_s) * (m_s / m_b) * (m_b / m_tau)) / ((m_e / m_mu) * (m_mu / m_tau)) ∧
      m_d / m_e = (m_d / m_s) / ((m_mu / m_s) * (m_e / m_mu))) ∧
    ((17 : ℤ) - 2 = 15 ∧
     (∀ p : ℤ, (17 - p) - (15 - p) = 2) ∧
     (15 : ℤ) - 14 = 1 ∧
     (15 : ℤ) - 16 = -1) := by
  refine ⟨?_, ⟨by norm_num, fun p => by ring, by norm_num, by norm_num⟩⟩
  intro m_e m_mu m_tau m_d m_s m_b he hmu htau hd hs hb
  have heNe : m_e ≠ 0 := ne_of_gt he
  have hmuNe : m_mu ≠ 0 := ne_of_gt hmu
  have htauNe : m_tau ≠ 0 := ne_of_gt htau
  have hsNe : m_s ≠ 0 := ne_of_gt hs
  have hbNe : m_b ≠ 0 := ne_of_gt hb
  refine ⟨?_, ?_, ?_⟩
  · field_simp [hsNe, htauNe, hbNe]
  · field_simp [heNe, hmuNe, htauNe, hsNe, hbNe]
  · field_simp [heNe, hmuNe, hsNe]

/--
Scope: Formalizes three exact algebraic and analytical boundaries governing non-Abelian `D₄`
clusters, `SL(2, ℤ)` modular phases, and shared `Spin(10)` flavor fits:
1. Exact shared-link quantum monogamy (`√5 / (2 √2) = √(5 / 8) ∈ (0.79, 0.80)`, i.e.
   `1 - √(5 / 8) ∈ (0.20, 0.21)`) and `n_r = 1 → n_r = 2` singlet-to-coherent excess scaling
   (`2 √2 = 2^{3/2} ∈ (2.8, 2.9)`);
2. Exact `SL(2, ℤ)` modular-phase obstruction for any nonzero weight-4 modular form `f` obeying
   `f (mobiusS τ) = τ⁴ f τ` (`f(-1/τ) / ‖f(-1/τ)‖ = (τ / ‖τ‖)⁴ (f τ / ‖f τ‖)`, proving raw
   `arg(E_4(τ))` breaks `S`-invariance at EVERY CP-violating open-fundamental-domain point
   `InOpenFundDom τ ∧ τ.re ≠ 0`, instantiated concretely on `tauZ36Ray130` and
   `interiorModularWitness = -1/4 + (5/4) i`), contrasted against exact `S`-invariance of
   `j / ‖j‖` for any weight-0 modular function `j (mobiusS τ) = j τ`;
3. Exact `17`-to-`15` algebraic redundancy of `Spin(10)` fermion mass ratios for all positive
   masses `m_e, m_μ, m_τ, m_d, m_s, m_b > 0` (`m_μ / m_s` and `m_d / m_e` are uniquely determined
   by the `15` independent observables `m_b / m_τ`, `m_s / m_b`, `m_d / m_s`, `m_μ / m_τ`,
   `m_e / m_μ`, etc., so `DoF_15 = 15 - p` is `1` for zero-free-phase `p = 14` and `-1` for
   `p = 16`).

Does not prove:
- Full curved branching 5D hyperbolic bulk graph dynamics beyond the 1D transverse orbifold stack,
  or non-perturbative 4D chiral gauge coupling (SMG/overlap regularization);
- Two-loop `N_f = 6 → 5 → 4 → 3` QCD + Pati-Salam + `y_t` RK4 integration (`α_s(M_Z) = 0.1181`,
  `Λ_QCD^{(5)} = 212.7 MeV`);
- Sparse-Lanczos `1,024`-state / `3,125`-state `SU(2)` diamond and `8,000`-state `SU(3)` closed
  triangle diagonalization (`λ_max = √5`, `10.5574`, `g_c²(D₄, n_r = 1) = 0`) or full
  non-perturbative 5D lattice Monte Carlo on `D₄ × [0, 5]`;
- Numerical 17-observable `Spin(10)` fits (`A3-17-3` `8.70%` RMS / `A3-17-9` `χ² = 44.6`,
  `Δ_BG(m_u / m_c) = 24`) or dynamical zero-parameter stabilization of `τ_*`;
- Resolution of the Strong Single-Dominant-Instanton Weak Gravity Conjecture (`S_IR f_eff > 300`).
-/
theorem thm_cobs_shared_link_monogamy_modular_phase_and_17obs_dof_boundary :
    -- (1) Exact shared-link quantum monogamy and n_r = 1 -> 2 singlet-excess scaling
    (Real.sqrt 5 / (2 * Real.sqrt 2) = Real.sqrt (5 / 8) ∧
     (79 : ℝ) / 100 < Real.sqrt (5 / 8) ∧
     Real.sqrt (5 / 8) < (80 : ℝ) / 100 ∧
     (20 : ℝ) / 100 < 1 - Real.sqrt (5 / 8) ∧
     1 - Real.sqrt (5 / 8) < (21 : ℝ) / 100 ∧
     2 * Real.sqrt 2 = (2 : ℝ) ^ ((3 : ℝ) / 2) ∧
     (28 : ℝ) / 10 < (2 : ℝ) ^ ((3 : ℝ) / 2) ∧
     (2 : ℝ) ^ ((3 : ℝ) / 2) < (29 : ℝ) / 10) ∧
    -- (2) Exact SL(2, Z) modular-phase obstruction (weight-4 E_4 vs weight-0 j)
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
     (∀ (j : ℂ → ℂ) (τ : ℂ), j (mobiusS τ) = j τ →
       j (mobiusS τ) / (‖j (mobiusS τ)‖ : ℂ) = j τ / (‖j τ‖ : ℂ))) ∧
    -- (3) Exact 17-to-15 algebraic redundancy of Spin(10) fermion mass ratios
    ((∀ m_e m_mu m_tau m_d m_s m_b : ℝ,
       0 < m_e → 0 < m_mu → 0 < m_tau → 0 < m_d → 0 < m_s → 0 < m_b →
       m_mu / m_s = (m_mu / m_tau) / ((m_s / m_b) * (m_b / m_tau)) ∧
       m_d / m_e =
         ((m_d / m_s) * (m_s / m_b) * (m_b / m_tau)) / ((m_e / m_mu) * (m_mu / m_tau)) ∧
       m_d / m_e = (m_d / m_s) / ((m_mu / m_s) * (m_e / m_mu))) ∧
     ((17 : ℤ) - 2 = 15 ∧
      (∀ p : ℤ, (17 - p) - (15 - p) = 2) ∧
      (15 : ℤ) - 14 = 1 ∧
      (15 : ℤ) - 16 = -1)) :=
  ⟨shared_link_monogamy_and_nr2_ratios,
   sl2z_modular_phase_obstruction,
   spin10_17_to_15_mass_ratio_redundancy⟩

end Chiral33343OrbifoldBulkClockworkAndSharedSpin10Boundary
end Vibe
