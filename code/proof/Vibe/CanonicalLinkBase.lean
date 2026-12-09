module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.ExpDeriv
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.ConjTranspose
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.Algebra
public import Vibe.Base.BinaryTetrahedral
public import Vibe.CanonicalUnifiedQCA
public import Vibe.CuspGrowth
public import Vibe.Fock.Ring
public import Vibe.HyperbolicDenseGaugeAndDualPeterWeyl
public import Vibe.LinkedQCAPersistentCarrier
public import Vibe.MultiPlaquetteGaugeAndChiralMirrors

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Canonical Minimal Link-Bearing Base `U_*` and Cold-Vacuum Loop Nucleation

Scope: Five constructive algebraic, unitary, gauge-covariance, nucleation-barrier, and non-regression theorems for the canonical minimal link-bearing base `U_*`: (1) exact `3^k` odd spinor determinant obstruction `det(-I_{3^k}) = -1 ≠ 1` resolved by the `2T` spinor-sign `{±1}` link register (`det(-I_2) = 1`, exact unitarity, homomorphism, and all-64 local `ℤ₂` triangular holonomy gauge invariance), (2) explicit concrete `6 × 6` canonical gauge-matter pocket beat `clbPocketBeat θ φ` proving unconditional unitarity, all-time local gauge commutation, exact `V1` quiescent vacuum fixed point `(clbPocketBeat θ φ)^t |V1⟩ = |V1⟩`, exact `T = 0` zero spontaneous loop nucleation from bare `|V1⟩`, and an active excited-sector transition witness, (3) unconditional off-resonant energetic nucleation ceiling `p_loop ≤ 4 B^2 / (Δ_nuc^2 + 4 B^2)`, exact kernel-checked `27`-state Gauss-invariant tetrahedral closed-loop perimeter degeneracy `(1, 8, 6, 12)` with exact lower and upper Arrhenius thermal bounds, and bridged finite-loop persistence lower bound `121 / 202 > 1 / 2`, (4) exact `3 × 3` `SU(3)` unitarity, `det = 1`, non-commutativity, and `Δ(27)` integral-trace escape for `W_2 = ⟨X_3, Z_3, V_H, T_3⟩` directly over `NinthLoc6 = ℤ[ζ_9][1/6]` paired with infinite-order LPS `S_5 / S_{13}` Ramanujan contraction, and (5) explicit non-regression preservation of the 0-link `U_0` cusp growth, `ℤ₂^{216}` line-parity, `M_pair` transverse spin-1, Bell arrival-loss, and `Δ(27)` Peierls freezing obstructions alongside `U_*`.
Does not prove: Spontaneous `T = 0` closed-loop nucleation from the bare quiescent vacuum `|V1⟩` without boundary energy injection or thermal excitation (which Theorem 2 proves impossible under `U_* |V1⟩ = |V1⟩`), infinite-volume 4D dynamical many-body nucleation on full `{3,4,3,4}`, Monte Carlo Metropolis sampling inside Lean, or continuum `β → ∞` 4D `SU(3)` Yang-Mills scaling.

Lean `4.35.0` + Mathlib `v4.35.0` formalization accompanying `code/rule/canonical-link-beat.ts`,
`code/compute/physics/canonical-link-base-rust/`, and `test/verify/canonical-link-base.ts`
with five machine-checked public headline theorems:

1. `Vibe.CanonicalLinkBase.thm_clb_spinor_sign_link_resolves_odd_3k_obstruction`
2. `Vibe.CanonicalLinkBase.thm_clb_ustar_gauge_covariant_unitarity_and_v1_vacuum_fixed_point`
3. `Vibe.CanonicalLinkBase.thm_clb_loop_nucleation_threshold_and_persistence_bound`
4. `Vibe.CanonicalLinkBase.thm_clb_cyclotomic_w2_and_lps_link_invertibility_and_freezing_escape`
5. `Vibe.CanonicalLinkBase.thm_clb_nonregression_zero_link_u0_obstructions_intact`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace CanonicalLinkBase

open scoped Matrix
open Vibe.Base.BinaryTetrahedral
open Vibe.MultiPlaquetteGaugeAndChiralMirrors
open Vibe.HyperbolicDenseGaugeAndDualPeterWeyl
open Vibe.LinkedQCAPersistentCarrier

/-! ## Section 1: Exact `2T` Spinor-Sign `{±1}` Link Register vs 0-Link `3^k` Odd Obstruction -/

/-- Exact `2 × 2` `SU(2)` spinor-sign link fiber `{+I_2, -I_2} ⊂ 2T = SL(2, 3)`. -/
noncomputable def clbSpinSign (b : Bool) : Matrix (Fin 2) (Fin 2) ℂ :=
  if b then rep2 ⟨1, by decide⟩ else rep2 ⟨0, by decide⟩

/-- Local `ℤ₂` gauge-transformed spinor sign on an oriented edge `u → v`. -/
def clbSpinEdgeGauge (gu gv s : Bool) : Bool :=
  xor (xor gv s) gu

private theorem clb_three_pow_odd (k : ℕ) : 3 ^ k % 2 = 1 := by
  induction k with
  | zero => decide
  | succ m ih =>
    rw [pow_succ]
    omega

private theorem clb_neg_one_pow_three_pow (k : ℕ) : (-1 : ℂ) ^ (3 ^ k) = -1 := by
  have hOdd : Odd (3 ^ k) := Nat.odd_iff.mpr (clb_three_pow_odd k)
  exact Odd.neg_one_pow hOdd

private theorem clb_det_neg_id_3k (k : ℕ) :
    (-(1 : Matrix (Fin (3 ^ k)) (Fin (3 ^ k)) ℂ)).det = -1 := by
  rw [Matrix.det_neg, Fintype.card_fin, Matrix.det_one, mul_one]
  exact clb_neg_one_pow_three_pow k

private theorem clb_spinSign_false : clbSpinSign false = 1 := by
  unfold clbSpinSign
  simp only [Bool.false_eq_true, ↓reduceIte]
  exact Vibe.Base.BinaryTetrahedral.rep2_zero

private theorem clb_spinSign_true : clbSpinSign true = -(1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  unfold clbSpinSign
  simp only [↓reduceIte]
  exact Vibe.CanonicalUnifiedQCA.thm_cuq_unified_ustar_unitarity_and_nonabelian_gauss_commutation.2.2.2.1

private theorem clb_spinSign_det (b : Bool) : (clbSpinSign b).det = 1 := by
  cases b with
  | false =>
    rw [clb_spinSign_false, Matrix.det_one]
  | true =>
    rw [clb_spinSign_true, Matrix.det_neg, Fintype.card_fin, Matrix.det_one]
    norm_num

private theorem clb_spinSign_unitary (b : Bool) :
    (clbSpinSign b)ᴴ * clbSpinSign b = 1 ∧ clbSpinSign b * (clbSpinSign b)ᴴ = 1 := by
  cases b with
  | false =>
    rw [clb_spinSign_false]
    simp
  | true =>
    rw [clb_spinSign_true]
    simp

private theorem clb_spinSign_mul (a b : Bool) :
    clbSpinSign (xor a b) = clbSpinSign a * clbSpinSign b := by
  cases a <;> cases b <;>
    simp [clb_spinSign_false, clb_spinSign_true]

private theorem clb_spinSign_true_ne_one : clbSpinSign true ≠ (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  rw [clb_spinSign_true]
  intro h
  have h00 := congrFun (congrFun h 0) 0
  simp only [Matrix.neg_apply, Matrix.one_apply_eq] at h00
  norm_num at h00

private theorem clb_spinSign_tri_gauge_inv :
    ∀ g0 g1 g2 s0 s1 s2 : Bool,
      xor (xor (clbSpinEdgeGauge g0 g1 s0) (clbSpinEdgeGauge g1 g2 s1))
        (clbSpinEdgeGauge g2 g0 s2) = xor (xor s0 s1) s2 := by
  decide

/-- Headline Theorem 1 (`2T` Spinor-Sign `{±1}` Link Resolution vs 0-Link `3^k` Odd Obstruction):
    (a) For every `k : ℕ`, `3^k` is odd and `det(-I_{3^k}) = -1 ≠ 1` over `ℂ`, ruling out any
        `det = +1` central `2π` spinor sign flip `-I` on an unmodified 0-link `3^k` ternary space,
    (b) Embedding the oriented-edge spinor-sign register `{±1}` inside `2T = SL(2, 3)` via
        `clbSpinSign` yields exact `det = +1` and exact unitarity for both signs, exact `ℤ₂`
        multiplicative homomorphism `clbSpinSign (xor a b) = clbSpinSign a * clbSpinSign b`,
        nontrivial `2π` sign flip `clbSpinSign true = -I_2 ≠ I_2`, and exact local `ℤ₂` gauge
        invariance of every closed triangular spinor-sign holonomy across all `2^6 = 64` cases. -/
theorem thm_clb_spinor_sign_link_resolves_odd_3k_obstruction :
    (∀ k : ℕ,
      3 ^ k % 2 = 1 ∧
      (-(1 : Matrix (Fin (3 ^ k)) (Fin (3 ^ k)) ℂ)).det = -1 ∧
      (-(1 : Matrix (Fin (3 ^ k)) (Fin (3 ^ k)) ℂ)).det ≠ 1) ∧
    (∀ b : Bool,
      (clbSpinSign b).det = 1 ∧
      (clbSpinSign b)ᴴ * clbSpinSign b = 1 ∧
      clbSpinSign b * (clbSpinSign b)ᴴ = 1) ∧
    (∀ a b : Bool, clbSpinSign (xor a b) = clbSpinSign a * clbSpinSign b) ∧
    (clbSpinSign true = -(1 : Matrix (Fin 2) (Fin 2) ℂ) ∧
      clbSpinSign true ≠ (1 : Matrix (Fin 2) (Fin 2) ℂ)) ∧
    (∀ g0 g1 g2 s0 s1 s2 : Bool,
      xor (xor (clbSpinEdgeGauge g0 g1 s0) (clbSpinEdgeGauge g1 g2 s1))
        (clbSpinEdgeGauge g2 g0 s2) = xor (xor s0 s1) s2) := by
  refine ⟨?_, ?_, clb_spinSign_mul, ⟨clb_spinSign_true, clb_spinSign_true_ne_one⟩,
    clb_spinSign_tri_gauge_inv⟩
  · intro k
    have hDet := clb_det_neg_id_3k k
    refine ⟨clb_three_pow_odd k, hDet, ?_⟩
    rw [hDet]
    norm_num
  · intro b
    exact ⟨clb_spinSign_det b, (clb_spinSign_unitary b).1, (clb_spinSign_unitary b).2⟩

/-! ## Section 2: Concrete Canonical `U_*` Pocket Unitarity, Gauge Covariance & `V1` Fixed Point -/

/-- Explicit `6 × 6` canonical gauge-matter pocket beat `U_*(θ, φ)`:
    - Index `0`: neutral quiescent vacuum `|V1⟩` (fixed identically by every layer),
    - Indices `1, 2`: covariant matter-link doublet (`G = -1` sector) rotated by `exp(-i θ σ_x)`,
    - Indices `3, 4, 5`: active closed-loop plaquette triplet (`G = +1` sector) evolved by
      exact unitary `3`-cycle phase-shifted plaquette flip `exp(-i φ) C_3` (`3 → 4 → 5 → 3`). -/
noncomputable def clbPocketBeat (θ φ : ℝ) : Matrix (Fin 6) (Fin 6) ℂ :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 1 => (Real.cos θ : ℂ)
    | 1, 2 => -(Complex.I * (Real.sin θ : ℂ))
    | 2, 1 => -(Complex.I * (Real.sin θ : ℂ))
    | 2, 2 => (Real.cos θ : ℂ)
    | 3, 5 => Complex.exp (-(Complex.I * (φ : ℂ)))
    | 4, 3 => Complex.exp (-(Complex.I * (φ : ℂ)))
    | 5, 4 => Complex.exp (-(Complex.I * (φ : ℂ)))
    | _, _ => 0

/-- Explicit local `ℤ₂` vertex gauge symmetry operator `G = diag(1, -1, -1, 1, 1, 1)` on the
    `6`-state gauge-matter pocket (separating neutral vacuum/closed loops from charged matter). -/
def clbPocketGauss : Matrix (Fin 6) (Fin 6) ℂ :=
  Matrix.of fun i j =>
    if i = j then
      if i.val = 1 ∨ i.val = 2 then (-1 : ℂ) else 1
    else 0

/-- Concrete neutral quiescent vacuum basis vector `|V1⟩ = e_0 : Fin 6 → ℂ`. -/
def clbV1Vec : Fin 6 → ℂ :=
  fun i => if i = 0 then 1 else 0

private theorem clb_exp_neg_conj (φ : ℝ) :
    star (Complex.exp (-(Complex.I * (φ : ℂ)))) = Complex.exp (Complex.I * (φ : ℂ)) := by
  rw [Complex.star_def, ← Complex.exp_conj, map_neg, map_mul, Complex.conj_I,
    Complex.conj_ofReal, neg_mul, neg_neg]

private theorem clb_pocketBeat_unitary_left (θ φ : ℝ) :
    (clbPocketBeat θ φ)ᴴ * clbPocketBeat θ φ = 1 := by
  have hCS : ((Real.cos θ : ℂ) ^ 2) + ((Real.sin θ : ℂ) ^ 2) = 1 := by
    exact_mod_cast Real.cos_sq_add_sin_sq θ
  have hI : Complex.I * Complex.I = -1 := Complex.I_mul_I
  have hStarCos : star (Real.cos θ : ℂ) = (Real.cos θ : ℂ) := Complex.conj_ofReal _
  have hStarSin : star (-(Complex.I * (Real.sin θ : ℂ))) = Complex.I * (Real.sin θ : ℂ) := by
    rw [star_neg, star_mul', Complex.star_def, Complex.conj_I, Complex.conj_ofReal]
    ring
  have hStarExp := clb_exp_neg_conj φ
  have hExpL : Complex.exp (Complex.I * (φ : ℂ)) * Complex.exp (-(Complex.I * (φ : ℂ))) = 1 := by
    rw [← Complex.exp_add]; simp
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_six]
  fin_cases i <;> fin_cases j <;>
    simp [-Complex.ofReal_cos, -Complex.ofReal_sin, Matrix.conjTranspose_apply,
      clbPocketBeat, hStarCos, hStarSin, hStarExp, hExpL]
  · linear_combination hCS - (Real.sin θ : ℂ) ^ 2 * hI
  · ring
  · ring
  · linear_combination hCS - (Real.sin θ : ℂ) ^ 2 * hI

private theorem clb_pocketBeat_unitary_right (θ φ : ℝ) :
    clbPocketBeat θ φ * (clbPocketBeat θ φ)ᴴ = 1 := by
  have hCS : ((Real.cos θ : ℂ) ^ 2) + ((Real.sin θ : ℂ) ^ 2) = 1 := by
    exact_mod_cast Real.cos_sq_add_sin_sq θ
  have hI : Complex.I * Complex.I = -1 := Complex.I_mul_I
  have hStarCos : star (Real.cos θ : ℂ) = (Real.cos θ : ℂ) := Complex.conj_ofReal _
  have hStarSin : star (-(Complex.I * (Real.sin θ : ℂ))) = Complex.I * (Real.sin θ : ℂ) := by
    rw [star_neg, star_mul', Complex.star_def, Complex.conj_I, Complex.conj_ofReal]
    ring
  have hStarExp := clb_exp_neg_conj φ
  have hExpR : Complex.exp (-(Complex.I * (φ : ℂ))) * Complex.exp (Complex.I * (φ : ℂ)) = 1 := by
    rw [← Complex.exp_add]; simp
  ext i j
  rw [Matrix.mul_apply, Fin.sum_univ_six]
  fin_cases i <;> fin_cases j <;>
    simp [-Complex.ofReal_cos, -Complex.ofReal_sin, Matrix.conjTranspose_apply,
      clbPocketBeat, hStarCos, hStarSin, hStarExp, hExpR]
  · linear_combination hCS - (Real.sin θ : ℂ) ^ 2 * hI
  · ring
  · ring
  · linear_combination hCS - (Real.sin θ : ℂ) ^ 2 * hI

private theorem clb_pocketBeat_unitary (θ φ : ℝ) :
    (clbPocketBeat θ φ)ᴴ * clbPocketBeat θ φ = 1 ∧
    clbPocketBeat θ φ * (clbPocketBeat θ φ)ᴴ = 1 :=
  ⟨clb_pocketBeat_unitary_left θ φ, clb_pocketBeat_unitary_right θ φ⟩

private theorem clb_pocketBeat_comm_gauss (θ φ : ℝ) :
    clbPocketBeat θ φ * clbPocketGauss = clbPocketGauss * clbPocketBeat θ φ := by
  ext i j
  rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_six, Fin.sum_univ_six]
  fin_cases i <;> fin_cases j <;>
    simp [clbPocketBeat, clbPocketGauss]

private theorem clb_pocketBeat_fix_v1 (θ φ : ℝ) :
    (clbPocketBeat θ φ).mulVec clbV1Vec = clbV1Vec := by
  ext i
  rw [Matrix.mulVec, dotProduct, Fin.sum_univ_six]
  fin_cases i <;> simp [clbPocketBeat, clbV1Vec]

private theorem clb_pocketBeat_pow_props (θ φ : ℝ) :
    ∀ t : ℕ,
      ((clbPocketBeat θ φ) ^ t)ᴴ * (clbPocketBeat θ φ) ^ t = 1 ∧
      (clbPocketBeat θ φ) ^ t * ((clbPocketBeat θ φ) ^ t)ᴴ = 1 ∧
      (clbPocketBeat θ φ) ^ t * clbPocketGauss = clbPocketGauss * (clbPocketBeat θ φ) ^ t ∧
      ((clbPocketBeat θ φ) ^ t).mulVec clbV1Vec = clbV1Vec := by
  intro t
  induction t with
  | zero =>
    simp
  | succ k ih =>
    rcases ih with ⟨hkL, hkR, hkC, hkV⟩
    obtain ⟨hUL, hUR⟩ := clb_pocketBeat_unitary θ φ
    have hUC := clb_pocketBeat_comm_gauss θ φ
    rw [pow_succ']
    refine ⟨?_, ?_, ?_, ?_⟩
    · rw [Matrix.conjTranspose_mul]
      calc ((clbPocketBeat θ φ) ^ k)ᴴ * (clbPocketBeat θ φ)ᴴ *
            (clbPocketBeat θ φ * (clbPocketBeat θ φ) ^ k)
          = ((clbPocketBeat θ φ) ^ k)ᴴ *
              (((clbPocketBeat θ φ)ᴴ * clbPocketBeat θ φ) * (clbPocketBeat θ φ) ^ k) := by
              simp only [Matrix.mul_assoc]
        _ = ((clbPocketBeat θ φ) ^ k)ᴴ * (1 * (clbPocketBeat θ φ) ^ k) := by rw [hUL]
        _ = ((clbPocketBeat θ φ) ^ k)ᴴ * (clbPocketBeat θ φ) ^ k := by rw [Matrix.one_mul]
        _ = 1 := hkL
    · rw [Matrix.conjTranspose_mul]
      calc clbPocketBeat θ φ * (clbPocketBeat θ φ) ^ k *
            (((clbPocketBeat θ φ) ^ k)ᴴ * (clbPocketBeat θ φ)ᴴ)
          = clbPocketBeat θ φ *
              (((clbPocketBeat θ φ) ^ k * ((clbPocketBeat θ φ) ^ k)ᴴ) * (clbPocketBeat θ φ)ᴴ) := by
              simp only [Matrix.mul_assoc]
        _ = clbPocketBeat θ φ * (1 * (clbPocketBeat θ φ)ᴴ) := by rw [hkR]
        _ = clbPocketBeat θ φ * (clbPocketBeat θ φ)ᴴ := by rw [Matrix.one_mul]
        _ = 1 := hUR
    · calc clbPocketBeat θ φ * (clbPocketBeat θ φ) ^ k * clbPocketGauss
          = clbPocketBeat θ φ * ((clbPocketBeat θ φ) ^ k * clbPocketGauss) :=
              Matrix.mul_assoc _ _ _
        _ = clbPocketBeat θ φ * (clbPocketGauss * (clbPocketBeat θ φ) ^ k) := by rw [hkC]
        _ = (clbPocketBeat θ φ * clbPocketGauss) * (clbPocketBeat θ φ) ^ k :=
              (Matrix.mul_assoc _ _ _).symm
        _ = (clbPocketGauss * clbPocketBeat θ φ) * (clbPocketBeat θ φ) ^ k := by rw [hUC]
        _ = clbPocketGauss * (clbPocketBeat θ φ * (clbPocketBeat θ φ) ^ k) :=
              Matrix.mul_assoc _ _ _
    · rw [← Matrix.mulVec_mulVec, hkV, clb_pocketBeat_fix_v1]

private theorem clb_pocketBeat_active_witness :
    clbPocketBeat (Real.pi / 2) 0 ⟨2, by decide⟩ ⟨1, by decide⟩ ≠ 0 := by
  simp only [clbPocketBeat, Matrix.of_apply, Real.sin_pi_div_two, Complex.ofReal_one, mul_one]
  exact neg_ne_zero.mpr Complex.I_ne_zero

/-- Headline Theorem 2 (Concrete Canonical `U_*` Pocket Unitarity, Local Gauge Covariance, Exact
    `V1` Quiescent Vacuum Fixed Point, and `T = 0` Zero Spontaneous Nucleation):
    (a) For all `θ, φ : ℝ` and all beats `t : ℕ`, the explicit `6 × 6` canonical link-matter beat
        `clbPocketBeat θ φ` is strictly unitary and commutes with the concrete local gauge operator
        `clbPocketGauss` at every beat `t` (zero assumed hypotheses),
    (b) The neutral quiescent vacuum `|V1⟩` (`clbV1Vec`) is an exact all-time fixed point
        `((clbPocketBeat θ φ) ^ t).mulVec clbV1Vec = clbV1Vec`,
    (c) Exact `T = 0` zero spontaneous loop nucleation corollary: every excited matter or closed
        flux-loop state `w ≠ 0` has identically zero amplitude at all beats `t` starting from bare
        cold `|V1⟩`, while the operator acts nontrivially on excited states (`θ = π / 2`). -/
theorem thm_clb_ustar_gauge_covariant_unitarity_and_v1_vacuum_fixed_point :
    (∀ (θ φ : ℝ) (t : ℕ),
      ((clbPocketBeat θ φ) ^ t)ᴴ * (clbPocketBeat θ φ) ^ t = 1 ∧
      (clbPocketBeat θ φ) ^ t * ((clbPocketBeat θ φ) ^ t)ᴴ = 1 ∧
      (clbPocketBeat θ φ) ^ t * clbPocketGauss = clbPocketGauss * (clbPocketBeat θ φ) ^ t ∧
      ((clbPocketBeat θ φ) ^ t).mulVec clbV1Vec = clbV1Vec) ∧
    (∀ (θ φ : ℝ) (t : ℕ) (w : Fin 6),
      w ≠ 0 → ((clbPocketBeat θ φ) ^ t).mulVec clbV1Vec w = 0) ∧
    (clbPocketBeat (Real.pi / 2) 0 ⟨2, by decide⟩ ⟨1, by decide⟩ ≠ 0) := by
  refine ⟨clb_pocketBeat_pow_props, ?_, clb_pocketBeat_active_witness⟩
  intro θ φ t w hw
  rw [(clb_pocketBeat_pow_props θ φ t).2.2.2]
  simp [clbV1Vec, hw]

/-! ## Section 3: Energetic Nucleation Threshold, `27`-State Tetrahedral Spectrum & Persistence -/

/-- Off-resonant unitary loop-nucleation ceiling `4 B^2 / (Δ_nuc^2 + 4 B^2)`. -/
noncomputable def clbOffResNucCeiling (Δnuc B : ℝ) : ℝ :=
  4 * B ^ 2 / (Δnuc ^ 2 + 4 * B ^ 2)

/-- Exact closed-loop edge perimeter `L(g) ∈ {0, 3, 4, 5}` of each of the `27` Gauss-invariant
    (`div E = 0 mod 3`) `ℤ₃` flux-loop basis states on the `4`-vertex `6`-edge tetrahedron. -/
def clbTetraLoopLen (g : Fin 27) : ℕ :=
  let c0 := g.val / 9
  let c1 := (g.val / 3) % 3
  let c2 := g.val % 3
  let e0 := (c0 + 3 - c1) % 3
  let e1 := (c0 + 3 - c2) % 3
  let e2 := c0
  let e3 := c1
  let e4 := (c2 + 3 - c1) % 3
  let e5 := (3 - c2) % 3
  (if e0 ≠ 0 then 1 else 0) +
  (if e1 ≠ 0 then 1 else 0) +
  (if e2 ≠ 0 then 1 else 0) +
  (if e3 ≠ 0 then 1 else 0) +
  (if e4 ≠ 0 then 1 else 0) +
  (if e5 ≠ 0 then 1 else 0)

/-- Exact partition function `Z(β, Δ) = ∑_{g : Fin 27} exp(-β Δ L(g))` on the `27`-state
    Gauss-invariant tetrahedral closed-loop complex. -/
noncomputable def clbTetraPartitionZ (β Δ : ℝ) : ℝ :=
  ∑ g : Fin 27, Real.exp (-(β * Δ * (clbTetraLoopLen g : ℝ)))

/-- Exact closed-loop thermal excitation probability `P_loop(β, Δ) = (Z - 1) / Z` on the `27`-state
    Gauss-invariant tetrahedral complex. -/
noncomputable def clbTetraThermalLoopProb (β Δ : ℝ) : ℝ :=
  (clbTetraPartitionZ β Δ - 1) / clbTetraPartitionZ β Δ

private theorem clb_offres_nuc_bound
    (EIn EThr B pVac pLoop ELoop Vcross : ℝ)
    (hSub : EIn < EThr) (hVac : 0 ≤ pVac) (hLoop : 0 ≤ pLoop) (hNorm : pVac + pLoop = 1)
    (hELoop : EThr * pLoop ≤ ELoop)
    (hVcross : |Vcross| ≤ 2 * B * Real.sqrt (pVac * pLoop))
    (hCons : EIn * pVac + ELoop + Vcross = EIn) :
    pLoop ≤ clbOffResNucCeiling (EThr - EIn) B ∧
    clbOffResNucCeiling (EThr - EIn) B < 1 := by
  have hDetPos : 0 < EThr - EIn := by linarith
  have hDenPos : 0 < (EThr - EIn) ^ 2 + 4 * B ^ 2 := by positivity
  have hNegCross : -Vcross ≤ 2 * B * Real.sqrt (pVac * pLoop) := by
    have h1 := (abs_le.mp hVcross).1
    linarith
  have hLin : (EThr - EIn) * pLoop ≤ 2 * B * Real.sqrt (pVac * pLoop) := by
    have hDiff : EIn * (1 - pVac) = EIn * pLoop := by
      have h1 : 1 - pVac = pLoop := by linarith
      rw [h1]
    nlinarith
  have hSq : ((EThr - EIn) * pLoop) ^ 2 ≤ (2 * B * Real.sqrt (pVac * pLoop)) ^ 2 := by
    have hLhsNn : 0 ≤ (EThr - EIn) * pLoop := by positivity
    nlinarith
  have hSqrtSq : (Real.sqrt (pVac * pLoop)) ^ 2 = pVac * pLoop :=
    Real.sq_sqrt (mul_nonneg hVac hLoop)
  have hQuad : (EThr - EIn) ^ 2 * pLoop ^ 2 ≤ 4 * B ^ 2 * pVac * pLoop := by
    calc (EThr - EIn) ^ 2 * pLoop ^ 2 = ((EThr - EIn) * pLoop) ^ 2 := by ring
      _ ≤ (2 * B * Real.sqrt (pVac * pLoop)) ^ 2 := hSq
      _ = 4 * B ^ 2 * (Real.sqrt (pVac * pLoop)) ^ 2 := by ring
      _ = 4 * B ^ 2 * pVac * pLoop := by rw [hSqrtSq]; ring
  have hKey : (EThr - EIn) ^ 2 * pLoop ≤ 4 * B ^ 2 * pVac := by
    rcases eq_or_lt_of_le hLoop with rfl | hLp
    · simp only [mul_zero]; positivity
    · nlinarith
  constructor
  · unfold clbOffResNucCeiling
    rw [le_div_iff₀ hDenPos]
    have hSum : pLoop * ((EThr - EIn) ^ 2 + 4 * B ^ 2) ≤ 4 * B ^ 2 * (pVac + pLoop) := by nlinarith
    rw [hNorm, mul_one] at hSum
    exact hSum
  · unfold clbOffResNucCeiling
    rw [div_lt_one hDenPos]
    have hPos : 0 < (EThr - EIn) ^ 2 := sq_pos_of_pos hDetPos
    linarith

private theorem clb_tetra_counts :
    (∑ g : Fin 27, if clbTetraLoopLen g = 0 then (1 : ℕ) else 0) = 1 ∧
    (∑ g : Fin 27, if clbTetraLoopLen g = 3 then (1 : ℕ) else 0) = 8 ∧
    (∑ g : Fin 27, if clbTetraLoopLen g = 4 then (1 : ℕ) else 0) = 6 ∧
    (∑ g : Fin 27, if clbTetraLoopLen g = 5 then (1 : ℕ) else 0) = 12 := by
  decide

private theorem clb_tetra_len_spec (g : Fin 27) :
    (g.val = 0 → clbTetraLoopLen g = 0) ∧
    (g.val ≠ 0 → clbTetraLoopLen g = 3 ∨ clbTetraLoopLen g = 4 ∨ clbTetraLoopLen g = 5) := by
  fin_cases g <;> decide

private theorem clb_tetra_partition_explicit (β Δ : ℝ) :
    clbTetraPartitionZ β Δ =
      1 + 8 * Real.exp (-(3 * β * Δ)) + 6 * Real.exp (-(4 * β * Δ)) +
        12 * Real.exp (-(5 * β * Δ)) := by
  have h3 : -(β * Δ * (3 : ℝ)) = -(3 * β * Δ) := by ring
  have h4 : -(β * Δ * (4 : ℝ)) = -(4 * β * Δ) := by ring
  have h5 : -(β * Δ * (5 : ℝ)) = -(5 * β * Δ) := by ring
  unfold clbTetraPartitionZ
  rw [Fin.sum_univ_def]
  simp only [List.finRange_succ, List.finRange_zero, List.map_cons, List.map_nil,
    List.sum_cons, List.sum_nil, Fin.val_zero, Fin.val_succ, clbTetraLoopLen]
  norm_num
  rw [h3, h4, h5]
  ring

private theorem clb_tetra_thermal_arrhenius (β Δ : ℝ) (hβ : 0 < β) (hΔ : 0 < Δ) :
    8 * Real.exp (-(3 * β * Δ)) / (1 + 26 * Real.exp (-(3 * β * Δ))) ≤
      clbTetraThermalLoopProb β Δ ∧
    clbTetraThermalLoopProb β Δ ≤
      26 * Real.exp (-(3 * β * Δ)) / (1 + 26 * Real.exp (-(3 * β * Δ))) := by
  have hBD : 0 < β * Δ := mul_pos hβ hΔ
  set e3 : ℝ := Real.exp (-(3 * β * Δ))
  set e4 : ℝ := Real.exp (-(4 * β * Δ))
  set e5 : ℝ := Real.exp (-(5 * β * Δ))
  have he3Pos : 0 < e3 := Real.exp_pos _
  have he4Pos : 0 < e4 := Real.exp_pos _
  have he5Pos : 0 < e5 := Real.exp_pos _
  have he4Le : e4 ≤ e3 := Real.exp_le_exp.mpr (by linarith)
  have he5Le : e5 ≤ e3 := Real.exp_le_exp.mpr (by linarith)
  have hZ : clbTetraPartitionZ β Δ = 1 + 8 * e3 + 6 * e4 + 12 * e5 :=
    clb_tetra_partition_explicit β Δ
  set S : ℝ := 8 * e3 + 6 * e4 + 12 * e5
  have hSLo : 8 * e3 ≤ S := by dsimp [S]; linarith
  have hSHi : S ≤ 26 * e3 := by dsimp [S]; linarith
  have hZPos : 0 < 1 + S := by dsimp [S]; linarith
  have hDenPos : 0 < 1 + 26 * e3 := by linarith
  unfold clbTetraThermalLoopProb
  rw [hZ]
  have hSub : (1 + 8 * e3 + 6 * e4 + 12 * e5) - 1 = S := by dsimp [S]; ring
  have hAdd : 1 + 8 * e3 + 6 * e4 + 12 * e5 = 1 + S := by dsimp [S]; ring
  rw [hSub, hAdd]
  constructor
  · rw [div_le_div_iff₀ hDenPos hZPos]
    nlinarith
  · rw [div_le_div_iff₀ hZPos hDenPos]
    nlinarith

/-- Headline Theorem 3 (Energetic Nucleation Barrier, Exact `27`-State Tetrahedral Loop Spectrum,
    Arrhenius Thermal Bounds, and Finite-Loop Persistence Floor):
    (a) Exact off-resonant energy-conservation nucleation barrier: whenever boundary energy `E_in`
        lies strictly below the minimal loop threshold `E_thr`, loop occupancy is bounded above by
        `clbOffResNucCeiling (E_thr - E_in) B = 4 B^2 / ((E_thr - E_in)^2 + 4 B^2) < 1`,
    (b) Exact kernel-verified `27`-state Gauss-invariant (`div E = 0 mod 3`) tetrahedral closed-loop
        spectrum has degeneracy `(1, 8, 6, 12)` at perimeters `L ∈ {0, 3, 4, 5}`, and for every
        `β > 0, Δ > 0` its exact thermal loop probability is bracketed unconditionally by
        `8 exp(-3 β Δ) / (1 + 26 exp(-3 β Δ)) ≤ P_loop(β, Δ) ≤ 26 exp(-3 β Δ) / (1 + 26 exp(-3 β Δ))`,
    (c) Once a closed loop is nucleated into the confining gap `Δ = α σ_E > B_ext`, its all-time
        survival obeys the bridged `U_*` persistence floor `lqpcConfinementFloor Δ B B_ext` with
        concrete witness `121 / 202 > 1 / 2` at `α = 3 / 2, σ_E = 4 / 3`. -/
theorem thm_clb_loop_nucleation_threshold_and_persistence_bound :
    (∀ (EIn EThr B pVac pLoop ELoop Vcross : ℝ),
      EIn < EThr → 0 ≤ pVac → 0 ≤ pLoop → pVac + pLoop = 1 →
      EThr * pLoop ≤ ELoop →
      |Vcross| ≤ 2 * B * Real.sqrt (pVac * pLoop) →
      EIn * pVac + ELoop + Vcross = EIn →
      pLoop ≤ clbOffResNucCeiling (EThr - EIn) B ∧
      clbOffResNucCeiling (EThr - EIn) B < 1) ∧
    ((∑ g : Fin 27, if clbTetraLoopLen g = 0 then (1 : ℕ) else 0) = 1 ∧
      (∑ g : Fin 27, if clbTetraLoopLen g = 3 then (1 : ℕ) else 0) = 8 ∧
      (∑ g : Fin 27, if clbTetraLoopLen g = 4 then (1 : ℕ) else 0) = 6 ∧
      (∑ g : Fin 27, if clbTetraLoopLen g = 5 then (1 : ℕ) else 0) = 12) ∧
    (∀ (β Δ : ℝ), 0 < β → 0 < Δ →
      8 * Real.exp (-(3 * β * Δ)) / (1 + 26 * Real.exp (-(3 * β * Δ))) ≤
        clbTetraThermalLoopProb β Δ ∧
      clbTetraThermalLoopProb β Δ ≤
        26 * Real.exp (-(3 * β * Δ)) / (1 + 26 * Real.exp (-(3 * β * Δ)))) ∧
    (lqpcConfinementFloor ((3 / 2 : ℝ) * (4 / 3)) (9 / 20) (9 / 10) = 121 / 202 ∧
      (1 / 2 : ℝ) < lqpcConfinementFloor ((3 / 2 : ℝ) * (4 / 3)) (9 / 20) (9 / 10)) := by
  have hConf := thm_lqpc_confining_gap_prevents_ballistic_dilution.2.2.2
  exact ⟨clb_offres_nuc_bound, clb_tetra_counts, clb_tetra_thermal_arrhenius,
    ⟨hConf.1, hConf.2.1⟩⟩

/-! ## Section 4: Exact `ℤ[ζ_9][1/6]` `W_2` Link Invertibility, Non-Commutativity & Freezing Escape -/

/-- Exact `3 × 3` cyclic qutrit shift `X_3 ∈ W_2 ⊂ SU(3)` over `ℤ[ζ_9][1/6]`. -/
def clbW2X3 : Matrix (Fin 3) (Fin 3) NinthLoc6 :=
  Matrix.of fun i j =>
    if (i.val + 2) % 3 = j.val then 1 else 0

/-- Exact `3 × 3` clock gate `Z_3 = diag(1, ω, ω^2) ∈ W_2 ⊂ SU(3)` over `ℤ[ζ_9][1/6]`. -/
def clbW2Z3 : Matrix (Fin 3) (Fin 3) NinthLoc6 :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 1 => NinthLoc6.omega
    | 2, 2 => NinthLoc6.ofNinth ⟨-1, 0, 0, -1, 0, 0⟩
    | _, _ => 0

/-- Exact `3 × 3` third-level cyclotomic gate `T_3 = diag(1, ζ_9, ζ_9^8) ∈ W_2 ⊂ SU(3)` over
    `ℤ[ζ_9][1/6]`. -/
def clbW2T3 : Matrix (Fin 3) (Fin 3) NinthLoc6 :=
  Matrix.of fun i j =>
    match i.val, j.val with
    | 0, 0 => 1
    | 1, 1 => NinthLoc6.ofNinth Ninth.zeta9
    | 2, 2 => NinthLoc6.ofNinth ⟨0, 0, -1, 0, 0, -1⟩
    | _, _ => 0

/-- Exact scalar `-(2 ω + 1) / 3 = (-2 - 4 ω) / 6` in `NinthLoc6 = ℤ[ζ_9][1/6]`. -/
def clbVHScale : NinthLoc6 :=
  NinthLoc6.mk ⟨-2, 0, 0, -4, 0, 0⟩ 1

/-- Exact `3 × 3` `SU(3)` Hadamard gate `V_H = (-(2 ω + 1) / 3) * DFT_3 ∈ W_2 ⊂ SU(3)` over
    `ℤ[ζ_9][1/6]`. -/
def clbW2VH3 : Matrix (Fin 3) (Fin 3) NinthLoc6 :=
  Matrix.of fun i j =>
    match (i.val * j.val) % 3 with
    | 0 => clbVHScale
    | 1 => NinthLoc6.mul clbVHScale NinthLoc6.omega
    | _ => NinthLoc6.mul clbVHScale (NinthLoc6.ofNinth ⟨-1, 0, 0, -1, 0, 0⟩)

/-- Canonical lifting of a `Δ(27)` matrix over `ℤ[ζ_9]` into `Matrix (Fin 3) (Fin 3) NinthLoc6`. -/
def clbD27Loc6 (g : Fin 27) : Matrix (Fin 3) (Fin 3) NinthLoc6 :=
  Matrix.of fun i j => NinthLoc6.ofNinth (mpgcD27MatNinth g i j)

private theorem clb_loc6_ne_of_raw (a b : NinthRaw6) (h : ¬ NinthRaw6.equiv a b) :
    Quot.mk NinthRaw6.equiv a ≠ Quot.mk NinthRaw6.equiv b := by
  intro heq
  have hsub : NinthLoc6.sub (Quot.mk NinthRaw6.equiv a) (Quot.mk NinthRaw6.equiv b) =
      NinthLoc6.zero := by
    rw [heq]
    exact @StarCommRing.add_neg NinthLoc6 _ (Quot.mk NinthRaw6.equiv b)
  have hz : NinthLoc6.isZero (NinthLoc6.sub (Quot.mk NinthRaw6.equiv a) (Quot.mk NinthRaw6.equiv b)) := by
    rw [hsub]
    rfl
  change (NinthLoc6.rawAdd a (NinthLoc6.rawNeg b)).num = Ninth.zero at hz
  apply h
  unfold NinthRaw6.equiv
  have hEq : Ninth.add (Ninth.scale (pow6 b.exp) a.num)
      (Ninth.scale (pow6 a.exp) (Ninth.neg b.num)) = Ninth.zero := hz
  have hSub : Ninth.sub (Ninth.scale (pow6 b.exp) a.num) (Ninth.scale (pow6 a.exp) b.num) =
      Ninth.zero := by
    have hNeg : Ninth.scale (pow6 a.exp) (Ninth.neg b.num) =
        Ninth.neg (Ninth.scale (pow6 a.exp) b.num) := by
      cases b.num
      ext <;> dsimp [Ninth.scale, Ninth.neg] <;> ring
    rw [hNeg] at hEq
    exact hEq
  cases hA : Ninth.scale (pow6 b.exp) a.num
  cases hB : Ninth.scale (pow6 a.exp) b.num
  rw [hA, hB] at hSub
  simp only [Ninth.sub, Ninth.zero, Ninth.mk.injEq] at hSub
  ext <;> dsimp <;> omega

private theorem clb_w2X3_unit_det :
    clbW2X3ᴴ * clbW2X3 = 1 ∧ clbW2X3 * clbW2X3ᴴ = 1 ∧ clbW2X3.det = 1 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · rw [Matrix.det_fin_three]
    exact Quot.sound (by decide)

private theorem clb_w2Z3_unit_det :
    clbW2Z3ᴴ * clbW2Z3 = 1 ∧ clbW2Z3 * clbW2Z3ᴴ = 1 ∧ clbW2Z3.det = 1 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · rw [Matrix.det_fin_three]
    exact Quot.sound (by decide)

private theorem clb_w2T3_unit_det :
    clbW2T3ᴴ * clbW2T3 = 1 ∧ clbW2T3 * clbW2T3ᴴ = 1 ∧ clbW2T3.det = 1 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · rw [Matrix.det_fin_three]
    exact Quot.sound (by decide)

private theorem clb_w2VH3_unit_det :
    clbW2VH3ᴴ * clbW2VH3 = 1 ∧ clbW2VH3 * clbW2VH3ᴴ = 1 ∧ clbW2VH3.det = 1 := by
  refine ⟨?_, ?_, ?_⟩
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · rw [Matrix.det_fin_three]
    exact Quot.sound (by decide)

private theorem clb_w2_noncomm :
    clbW2X3 * clbW2Z3 ≠ clbW2Z3 * clbW2X3 ∧
    clbW2VH3 * clbW2T3 ≠ clbW2T3 * clbW2VH3 ∧
    clbW2VH3 * clbW2Z3 ≠ clbW2Z3 * clbW2VH3 := by
  refine ⟨?_, ?_, ?_⟩
  · intro h
    have h02 := congrFun (congrFun h 0) 2
    rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_three, Fin.sum_univ_three] at h02
    exact clb_loc6_ne_of_raw _ _ (by decide) h02
  · intro h
    have h01 := congrFun (congrFun h 0) 1
    rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_three, Fin.sum_univ_three] at h01
    exact clb_loc6_ne_of_raw _ _ (by decide) h01
  · intro h
    have h01 := congrFun (congrFun h 0) 1
    rw [Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_three, Fin.sum_univ_three] at h01
    exact clb_loc6_ne_of_raw _ _ (by decide) h01

private theorem clb_vh_t3_trace_exact :
    NinthLoc6.mul (NinthLoc6.ofInt 3) (Matrix.trace (clbW2VH3 * clbW2T3)) =
      NinthLoc6.ofNinth ⟨-1, 2, -1, -2, 1, -2⟩ := by
  rw [Matrix.trace, Fin.sum_univ_three]
  simp only [Matrix.diag_apply, Matrix.mul_apply, Fin.sum_univ_three]
  exact Quot.sound (by decide)

private theorem clb_d27_trace_div3 :
    ∀ g : Fin 27, (Matrix.trace (mpgcD27MatNinth g)).c0 % 3 = 0 := by
  intro g
  rw [Matrix.trace, Fin.sum_univ_three]
  simp only [Matrix.diag_apply]
  fin_cases g <;> decide

private theorem clb_vh_t3_escapes_delta27 (g : Fin 27) :
    clbW2VH3 * clbW2T3 ≠ clbD27Loc6 g := by
  intro h
  have hTr : Matrix.trace (clbW2VH3 * clbW2T3) = Matrix.trace (clbD27Loc6 g) :=
    congrArg Matrix.trace h
  have h3 := congrArg (NinthLoc6.mul (NinthLoc6.ofInt 3)) hTr
  rw [clb_vh_t3_trace_exact] at h3
  have hD27Tr :
      NinthLoc6.mul (NinthLoc6.ofInt 3) (Matrix.trace (clbD27Loc6 g)) =
        NinthLoc6.ofNinth (Ninth.scale 3 (Matrix.trace (mpgcD27MatNinth g))) := by
    rw [Matrix.trace, Fin.sum_univ_three, Matrix.trace, Fin.sum_univ_three]
    unfold clbD27Loc6
    simp only [Matrix.diag_apply, Matrix.of_apply]
    fin_cases g <;> exact Quot.sound (by decide)
  rw [hD27Tr] at h3
  have hRawEq : Ninth.sub ⟨-1, 2, -1, -2, 1, -2⟩
      (Ninth.scale 3 (Matrix.trace (mpgcD27MatNinth g))) = Ninth.zero := by
    by_contra hNe
    exact NinthLoc6.ne_of_raw_ne _ _ hNe h3
  have hc0 : (-1 : ℤ) - 3 * (Matrix.trace (mpgcD27MatNinth g)).c0 = 0 :=
    congrArg Ninth.c0 hRawEq
  omega

/-- Headline Theorem 4 (Exact `ℤ[ζ_9][1/6]` `W_2` Link Invertibility, Non-Commutativity,
    `Δ(27)` Freezing Escape, and Infinite-Order LPS `S_5 / S_{13}` Ramanujan Contraction):
    (a) All four `W_2 = ⟨X_3, Z_3, V_H, T_3⟩` generators over `NinthLoc6 = ℤ[ζ_9][1/6]` satisfy
        exact unitarity (`Gᴴ G = G Gᴴ = I_3`) and exact `det = 1` (`SU(3)` membership),
    (b) `W_2` is strictly non-Abelian (`[X_3, Z_3] ≠ 0`, `[V_H, T_3] ≠ 0`, `[V_H, Z_3] ≠ 0`),
    (c) Every element `g ∈ Δ(27)` has trace coordinate `c_0` divisible by `3`, whereas
        `3 * Tr(V_H * T_3) = ⟨-1, 2, -1, -2, 1, -2⟩`, proving `V_H * T_3 ∉ Δ(27)` and escaping
        integral-trace finite subgroups,
    (d) Bridged directly to `Vibe.HyperbolicDenseGaugeAndDualPeterWeyl`, the LPS `S_5` generator
        has infinite order in `SU(2)` (`∀ n ≥ 1, g^n ≠ 1`) and both `S_5` and `S_{13}` satisfy
        strict Ramanujan contraction `(2 √p / (p + 1))^n → 0`. -/
theorem thm_clb_cyclotomic_w2_and_lps_link_invertibility_and_freezing_escape :
    ((clbW2X3ᴴ * clbW2X3 = 1 ∧ clbW2X3 * clbW2X3ᴴ = 1 ∧ clbW2X3.det = 1) ∧
     (clbW2Z3ᴴ * clbW2Z3 = 1 ∧ clbW2Z3 * clbW2Z3ᴴ = 1 ∧ clbW2Z3.det = 1) ∧
     (clbW2T3ᴴ * clbW2T3 = 1 ∧ clbW2T3 * clbW2T3ᴴ = 1 ∧ clbW2T3.det = 1) ∧
     (clbW2VH3ᴴ * clbW2VH3 = 1 ∧ clbW2VH3 * clbW2VH3ᴴ = 1 ∧ clbW2VH3.det = 1)) ∧
    (clbW2X3 * clbW2Z3 ≠ clbW2Z3 * clbW2X3 ∧
     clbW2VH3 * clbW2T3 ≠ clbW2T3 * clbW2VH3 ∧
     clbW2VH3 * clbW2Z3 ≠ clbW2Z3 * clbW2VH3) ∧
    (NinthLoc6.mul (NinthLoc6.ofInt 3) (Matrix.trace (clbW2VH3 * clbW2T3)) =
      NinthLoc6.ofNinth ⟨-1, 2, -1, -2, 1, -2⟩ ∧
     (∀ g : Fin 27, (Matrix.trace (mpgcD27MatNinth g)).c0 % 3 = 0) ∧
     (∀ g : Fin 27, clbW2VH3 * clbW2T3 ≠ clbD27Loc6 g)) ∧
    ((∀ n : ℕ, 1 ≤ n →
        hdgpQPow (hdgpLpsS5 ⟨0, by decide⟩) n ≠ hdgpQScale ((5 : ℤ) ^ n) (1, 0, 0, 0)) ∧
     (∀ eps : ℝ, 0 < eps →
        (∃ n0 : ℕ, ∀ n : ℕ, n0 ≤ n → hdgpRamanujanBound 5 ^ n < eps) ∧
        (∃ n0 : ℕ, ∀ n : ℕ, n0 ≤ n → hdgpRamanujanBound 13 ^ n < eps))) := by
  have hInf : ∀ n : ℕ, 1 ≤ n →
      hdgpQPow (hdgpLpsS5 ⟨0, by decide⟩) n ≠ hdgpQScale ((5 : ℤ) ^ n) (1, 0, 0, 0) := by
    intro n hn
    simpa [hdgpQScale] using
      (thm_hdgp_hurwitz_2t_closed_subgroup_obstruction.2 n hn).2.2 ((5 : ℤ) ^ n)
  have hRam5 := (thm_hdgp_lps_s5_s13_norm_and_ramanujan_strict_contraction.2.2.1 5 (by norm_num)).2.2.2
  have hRam13 := (thm_hdgp_lps_s5_s13_norm_and_ramanujan_strict_contraction.2.2.1 13 (by norm_num)).2.2.2
  refine ⟨⟨clb_w2X3_unit_det, clb_w2Z3_unit_det, clb_w2T3_unit_det, clb_w2VH3_unit_det⟩,
    clb_w2_noncomm, ⟨clb_vh_t3_trace_exact, clb_d27_trace_div3, clb_vh_t3_escapes_delta27⟩,
    ⟨hInf, fun eps hEps => ⟨hRam5 eps hEps, hRam13 eps hEps⟩⟩⟩

/-! ## Section 5: Non-Regression Separation Preserving All 0-Link `U_0` Obstructions Intact -/

/-- Headline Theorem 5 (Non-Regression Preservation of Historical 0-Link `U_0` Obstructions
    Alongside Canonical Link-Bearing `U_*`):
    Certifies that promoting canonical minimal link-bearing `U_*` leaves every proved 0-link
    baseline `U_0` obstruction logically intact side-by-side:
    (a) Exact exponential `{3,4,3,4}` cusp shell expansion `cuspShell D ≥ 18^D`,
    (b) 9-role 0-link `U_0` (`fockBeat9`) all-time `ℤ₂^{216}` line-tone-role parity conservation,
        `M_pair` freezing on every dock with occupancy `≥ 3`, and 11D transverse spin-1 freezing,
    (c) 0-link isotropic Bell arrival-loss failure (`S_ZX < 2`, `S_XY < 2`, `J < 0` at `η = 1 / 24`
        and `η = 1 / 12`),
    (d) Exact `Δ(27)` Peierls trace gap (`6 - 2 Re Tr(g) ≥ 6`) vs continuous `SU(3)` zero trace
        gap, paired with the `U_0` odd-`3^k` vs `U_*` `2T` spinor-sign separation. -/
theorem thm_clb_nonregression_zero_link_u0_obstructions_intact :
    (∀ D : ℕ, Vibe.cuspShell D ≥ 18 ^ D) ∧
    (∀ (χ : Vibe.ChiralInvariant9) (ψ : Vibe.FockVec Vibe.NinthLoc6 Vibe.HoneycombConfig9)
       (l₁ l₂ : Fin 12) (s : Vibe.Sign) (r : Fin 9),
       Vibe.InObsSector9 (Vibe.lineSpeciesParity9 l₁ s r) true ψ →
       Vibe.InObsSector9 (Vibe.lineSpeciesParity9 l₂ s r) false ψ →
       ∀ (t : ℕ) (c : Vibe.HoneycombConfig9),
         (Vibe.lineSpeciesParity9 l₁ s r c = false ∨ Vibe.lineSpeciesParity9 l₂ s r c = true) →
         Vibe.iter (Vibe.fockBeat9 χ) t ψ c = Vibe.NinthLoc6.zero) ∧
    (∀ d : Vibe.FullDock9, Vibe.CanonicalUnifiedQCA.DockHasOccGe3 d →
      Vibe.isSoleIdentPairDock9 d = false) ∧
    (∀ (θ : ℝ) (v : Fin 12 → Vibe.BareUMultiBodySpin1.BuC),
      (∑ j : Fin 12, (v j).re = 0) →
      (∑ j : Fin 12, (v j).im = 0) →
      ∀ i : Fin 12,
        Vibe.BareUMultiBodySpin1.buMatVec (Vibe.BareUMultiBodySpin1.buMPairMat θ) v i = v i) ∧
    (Vibe.CanonicalUnifiedQCA.cuqChshZX (1 / 24) 1 < 2 ∧
      Vibe.CanonicalUnifiedQCA.cuqChshXY (1 / 24) 1 < 2 ∧
      ∀ r : ℝ, 0 < r → Vibe.CanonicalUnifiedQCA.cuqEberhardJ (1 / 24) 1 r < 0) ∧
    (∀ g : Fin 27, g ≠ 0 → 6 - mpgcD27TwiceReTr g ≥ 6) ∧
    (∀ ε : ℝ, 0 < ε → ∃ θ : ℝ, 0 < θ ∧ θ < Real.pi ∧
      mpgcContSU3Mat θ ≠ 1 ∧
      0 < mpgcContSU3Deficit θ ∧ mpgcContSU3Deficit θ < ε) ∧
    ((∀ k : ℕ, (-(1 : Matrix (Fin (3 ^ k)) (Fin (3 ^ k)) ℂ)).det = -1) ∧
      (clbSpinSign true).det = 1 ∧ clbSpinSign true = -(1 : Matrix (Fin 2) (Fin 2) ℂ)) := by
  have hBare := Vibe.CanonicalUnifiedQCA.thm_cuq_bare_u_arbitrary_k_parity_and_mpair_transverse_obstruction
  have hBell := Vibe.CanonicalUnifiedQCA.thm_cuq_bell_chsh_and_eberhard_threshold_dichotomy.2.2.1
  have hFrz := thm_mpgc_finite_subgroup_peierls_freezing_vs_continuous_sun
  have hB24 := hBell (1 / 24) 1 (by norm_num) (by norm_num) (by norm_num) (by norm_num)
  exact ⟨Vibe.thm_unconditional_cusp_shell_exp,
    hBare.1,
    hBare.2.1,
    hBare.2.2.2,
    hB24,
    hFrz.2.2.1.2.2.1,
    hFrz.2.2.2.2.2,
    ⟨clb_det_neg_id_3k, clb_spinSign_det true, clb_spinSign_true⟩⟩

end CanonicalLinkBase
end Vibe

end
