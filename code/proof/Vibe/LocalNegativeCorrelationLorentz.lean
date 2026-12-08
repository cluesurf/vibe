module

public import Vibe.Algebra
public import Vibe.AsynchronousCovariantQCABounds
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Basic.Real.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Fintype.Perm
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.GroupTheory.Perm.Basic

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Order.BigOperators.GroupWithZero.Finset
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Local Negative-Correlation Lorentz Balancing and Finite-Range Horizon Walls

Scope: Exact 12-frame `W(F_4)` traceless quadrupole zero-sum cancellation, inter-frame Frobenius
inner products (`3/4`, `-1/4`, `0`), and off-diagonal pair sum `-9` (mean `-3/44`), exact `O(1/T)`
and sharp `3 / T^2` (1-boundary) and `12 / T^2` (2-boundary) deterministic Frobenius bounds for
purely local zero-global-clock 12-bit urn-depletion schedules at arbitrary horizons, exact `S_12`
permutation-group expectations `(3/44) r (12 - r)` (`13/8` 1-boundary and `13/4` 2-boundary with
vanishing cross-term), exact symbolic quadratic horizon compression `T_iid / T_urn = (C_2 / C_1) / delta`
exceeding `10^10 x` at Crab synchrotron scale `delta <= 10^(-11)`, exact finite-`T` geometric
autocorrelation closed form and `W(F_4)` 1-step Markov spectral floor `rho = p_same - p_orth >= -1/3`
proving `((1 + rho) / (1 - rho)) * v / T` variance reduction (`-1 < rho < 0`), sticky blowup
(`0 < rho < 1`), and all-`T` persistence of `O(T^(-1/2))` scaling for every fixed `-1 < rho <= 0`,
exact diagonal static local rate-bias tensor `diag(9/11, -3/11, -3/11, -3/11) eps` with spread
`(12/11) |eps|` and Frobenius floor `(108 / 121) eps^2` unerasable by any `O(1/T)` temporal
averaging, and exact `1/M` multi-dock spatial variance reduction together with sharp metric-graph
and concrete `Vibe.Ninth` spacelike no-signaling for inhomogeneous multi-dock local urn schedules.
Does not prove: Microscopic unitary derivation of local 12-bit urn depletion from pure interaction
dynamics without a local counter, interacting 1-loop or multi-loop radiative cancellation under
spatially inhomogeneous local urn phases, dynamical symmetry protection forcing static bias
`|eps| < 8.32e-12`, or Ostrowski logarithmic discrepancy constants for irrational Weyl rotations.

Lean `4.35.0` + Mathlib `v4.35.0` formalization of five substantive public headline theorems paired
with `code/compute/physics/local-negcorr-lorentz-rust/` and
`test/verify/local-negative-correlation-lorentz.ts`:

1. `Vibe.LocalNegativeCorrelationLorentz.thm_lncl_urn_depletion_zero_sum_and_inv_t_bound`
2. `Vibe.LocalNegativeCorrelationLorentz.thm_lncl_quadratic_horizon_compression`
3. `Vibe.LocalNegativeCorrelationLorentz.thm_lncl_markov_negative_correlation_variance`
4. `Vibe.LocalNegativeCorrelationLorentz.thm_lncl_static_rate_bias_floor`
5. `Vibe.LocalNegativeCorrelationLorentz.thm_lncl_multidock_causal_independence_and_variance`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace LocalNegativeCorrelationLorentz

open Matrix
open Vibe.AsynchronousCovariantQCABounds

/-! ## Section 1: Exact 12-Frame Zero-Sum Balance and Local 12-Bit Urn-Depletion `O(1/T)` Bound -/

/-- Exact Frobenius inner product `⟨Q_a, Q_b⟩_F` between two traceless `W(F_4)` quadrupole frames. -/
noncomputable def lnclQuadInner (a b : Fin 12) : ℝ :=
  acqbFrobInner4 (acqbFrameTraceless a) (acqbFrameTraceless b)

/-- Sum of traceless `4 x 4` quadrupole tensors across one complete 12-frame urn cycle `π`. -/
noncomputable def lnclUrnCycleSum (π : Equiv.Perm (Fin 12)) : Matrix (Fin 4) (Fin 4) ℝ :=
  ∑ j : Fin 12, acqbFrameTraceless (π j)

/-- Partial sum over the first `r <= 12` distinct frames of a permutation `π`. -/
noncomputable def lnclUrnRemSum (r : ℕ) (hr : r ≤ 12) (π : Equiv.Perm (Fin 12)) :
    Matrix (Fin 4) (Fin 4) ℝ :=
  ∑ j : Fin r, acqbFrameTraceless (π ⟨j.val, by omega⟩)

/-- Cumulative traceless tensor sum over `q` complete 12-frame cycles plus `r < 12` tail draws. -/
noncomputable def lnclUrnFullSum (q r : ℕ) (hr : r < 12)
    (πs : Fin q → Equiv.Perm (Fin 12)) (π_tail : Equiv.Perm (Fin 12)) :
    Matrix (Fin 4) (Fin 4) ℝ :=
  (∑ c : Fin q, lnclUrnCycleSum (πs c)) + lnclUrnRemSum r (Nat.le_of_lt hr) π_tail

/-- Running time-averaged traceless `4 x 4` tensor at arbitrary horizon `T = 12 q + r`. -/
noncomputable def lnclUrnRunningAvg (q r : ℕ) (hr : r < 12)
    (πs : Fin q → Equiv.Perm (Fin 12)) (π_tail : Equiv.Perm (Fin 12)) :
    Matrix (Fin 4) (Fin 4) ℝ :=
  (1 / ((12 * q + r : ℕ) : ℝ)) • lnclUrnFullSum q r hr πs π_tail

/-- Unsynchronized 2-boundary window traceless sum over a head partial cycle (`r_head <= 12`),
    `q` complete interior 12-frame cycles `πs`, and a tail partial cycle (`r_tail <= 12`). -/
noncomputable def lnclTwoBoundarySum (q r_head r_tail : ℕ)
    (hh : r_head ≤ 12) (ht : r_tail ≤ 12)
    (π_head : Equiv.Perm (Fin 12)) (πs : Fin q → Equiv.Perm (Fin 12))
    (π_tail : Equiv.Perm (Fin 12)) : Matrix (Fin 4) (Fin 4) ℝ :=
  lnclUrnRemSum r_head hh π_head +
    (∑ c : Fin q, lnclUrnCycleSum (πs c)) +
    lnclUrnRemSum r_tail ht π_tail

/-- Indicator weight (`0` or `1`) of frame `f` inside the first `r <= 12` draws of `π`. -/
def lnclRemIndicator (r : ℕ) (hr : r ≤ 12) (π : Equiv.Perm (Fin 12)) (f : Fin 12) : ℝ :=
  ∑ j : Fin r, if π ⟨j.val, by omega⟩ = f then (1 : ℝ) else 0

private def lnclFrameVec2 (f : Fin 12) : Fin 4 → ℤ :=
  match f.val with
  | 0 => ![2, 0, 0, 0]
  | 1 => ![0, 2, 0, 0]
  | 2 => ![0, 0, 2, 0]
  | 3 => ![0, 0, 0, 2]
  | 4 => ![1, 1, 1, 1]
  | 5 => ![1, -1, 1, -1]
  | 6 => ![1, 1, -1, -1]
  | 7 => ![1, -1, -1, 1]
  | 8 => ![1, 1, 1, -1]
  | 9 => ![1, -1, 1, 1]
  | 10 => ![1, 1, -1, 1]
  | _ => ![1, -1, -1, -1]

private def lnclFrameVec2Dot (a b : Fin 12) : ℤ :=
  lnclFrameVec2 a 0 * lnclFrameVec2 b 0 +
  lnclFrameVec2 a 1 * lnclFrameVec2 b 1 +
  lnclFrameVec2 a 2 * lnclFrameVec2 b 2 +
  lnclFrameVec2 a 3 * lnclFrameVec2 b 3

private theorem lncl_frameVec_eq_div2 (f : Fin 12) (i : Fin 4) :
    acqbFrameVec f i = (lnclFrameVec2 f i : ℝ) / 2 := by
  fin_cases f <;> fin_cases i <;> simp [acqbFrameVec, lnclFrameVec2]

private theorem lncl_frameVec2_norm_sq :
    ∀ a : Fin 12, lnclFrameVec2Dot a a = 4 := by
  decide

private theorem lncl_frameVec2_dot_sq :
    ∀ a b : Fin 12,
      (lnclFrameVec2Dot a b) ^ 2 =
        if a = b then (16 : ℤ)
        else if a.val / 4 = b.val / 4 then 0
        else 4 := by
  decide

private theorem lncl_frameVec_unit (a : Fin 12) :
    (acqbFrameVec a 0) ^ 2 + (acqbFrameVec a 1) ^ 2 +
      (acqbFrameVec a 2) ^ 2 + (acqbFrameVec a 3) ^ 2 = 1 := by
  rw [lncl_frameVec_eq_div2 a 0, lncl_frameVec_eq_div2 a 1,
    lncl_frameVec_eq_div2 a 2, lncl_frameVec_eq_div2 a 3]
  have hAlg :
      ((lnclFrameVec2 a 0 : ℝ) / 2) ^ 2 + ((lnclFrameVec2 a 1 : ℝ) / 2) ^ 2 +
        ((lnclFrameVec2 a 2 : ℝ) / 2) ^ 2 + ((lnclFrameVec2 a 3 : ℝ) / 2) ^ 2 =
      ((lnclFrameVec2Dot a a : ℤ) : ℝ) / 4 := by
    unfold lnclFrameVec2Dot
    simp only [Int.cast_add, Int.cast_mul]
    ring
  rw [hAlg, lncl_frameVec2_norm_sq a]
  simp only [Int.cast_ofNat]
  norm_num

private theorem lncl_frobInner_outer_traceless (u v : Fin 4 → ℝ)
    (hu : (u 0) ^ 2 + (u 1) ^ 2 + (u 2) ^ 2 + (u 3) ^ 2 = 1)
    (hv : (v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2 = 1) :
    acqbFrobInner4
      (Matrix.of (fun i j => u i * u j) - (1 / 4 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ))
      (Matrix.of (fun i j => v i * v j) - (1 / 4 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) =
    (u 0 * v 0 + u 1 * v 1 + u 2 * v 2 + u 3 * v 3) ^ 2 - 1 / 4 := by
  have hExpand :
      acqbFrobInner4
        (Matrix.of (fun i j => u i * u j) - (1 / 4 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ))
        (Matrix.of (fun i j => v i * v j) - (1 / 4 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) =
      (u 0 * v 0 + u 1 * v 1 + u 2 * v 2 + u 3 * v 3) ^ 2 -
        (1 / 4 : ℝ) * ((u 0) ^ 2 + (u 1) ^ 2 + (u 2) ^ 2 + (u 3) ^ 2) -
        (1 / 4 : ℝ) * ((v 0) ^ 2 + (v 1) ^ 2 + (v 2) ^ 2 + (v 3) ^ 2) + 1 / 4 := by
    unfold acqbFrobInner4
    simp only [Fin.sum_univ_four, Matrix.sub_apply, Matrix.of_apply, Matrix.smul_apply,
      Matrix.one_apply, smul_eq_mul]
    simp
    ring
  rw [hExpand, hu, hv]
  ring

private theorem lncl_sum_fin12 (g : Fin 12 → ℝ) :
    (∑ f : Fin 12, g f) =
      g 0 + g 1 + g 2 + g 3 + g 4 + g 5 + g 6 + g 7 + g 8 + g 9 + g 10 + g 11 := by
  simp [Fin.sum_univ_succ]
  ring

private theorem lncl_sum_frameTraceless_zero :
    (∑ f : Fin 12, acqbFrameTraceless f) = 0 := by
  ext i j
  simp only [Matrix.sum_apply, Matrix.zero_apply, acqbFrameTraceless, acqbFrameOuter,
    Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, Matrix.of_apply, Matrix.one_apply]
  rw [lncl_sum_fin12]
  fin_cases i <;> fin_cases j <;> simp [acqbFrameVec] <;> norm_num

private theorem lncl_urnCycleSum_zero (π : Equiv.Perm (Fin 12)) :
    lnclUrnCycleSum π = 0 := by
  unfold lnclUrnCycleSum
  rw [Equiv.sum_comp π acqbFrameTraceless]
  exact lncl_sum_frameTraceless_zero

private theorem lncl_quad_inner_exact (a b : Fin 12) :
    lnclQuadInner a b =
      if a = b then (3 / 4 : ℝ)
      else if a.val / 4 = b.val / 4 then -(1 / 4 : ℝ)
      else 0 := by
  unfold lnclQuadInner acqbFrameTraceless acqbFrameOuter
  rw [lncl_frobInner_outer_traceless (acqbFrameVec a) (acqbFrameVec b)
    (lncl_frameVec_unit a) (lncl_frameVec_unit b)]
  rw [lncl_frameVec_eq_div2 a 0, lncl_frameVec_eq_div2 a 1,
    lncl_frameVec_eq_div2 a 2, lncl_frameVec_eq_div2 a 3,
    lncl_frameVec_eq_div2 b 0, lncl_frameVec_eq_div2 b 1,
    lncl_frameVec_eq_div2 b 2, lncl_frameVec_eq_div2 b 3]
  have hDotEq :
      ((lnclFrameVec2 a 0 : ℝ) / 2 * ((lnclFrameVec2 b 0 : ℝ) / 2) +
        (lnclFrameVec2 a 1 : ℝ) / 2 * ((lnclFrameVec2 b 1 : ℝ) / 2) +
        (lnclFrameVec2 a 2 : ℝ) / 2 * ((lnclFrameVec2 b 2 : ℝ) / 2) +
        (lnclFrameVec2 a 3 : ℝ) / 2 * ((lnclFrameVec2 b 3 : ℝ) / 2)) ^ 2 =
      (((lnclFrameVec2Dot a b) ^ 2 : ℤ) : ℝ) / 16 := by
    unfold lnclFrameVec2Dot
    simp only [Int.cast_pow, Int.cast_add, Int.cast_mul]
    ring
  rw [hDotEq, lncl_frameVec2_dot_sq a b]
  by_cases h1 : a = b
  · simp only [h1, ↓reduceIte, Int.cast_ofNat]
    norm_num
  · by_cases h2 : a.val / 4 = b.val / 4
    · simp only [h1, h2, ↓reduceIte, Int.cast_zero]
      norm_num
    · simp only [h1, h2, ↓reduceIte, Int.cast_ofNat]
      norm_num

private theorem lncl_frobInner_sum_right {ι : Type*} (s : Finset ι)
    (A : Matrix (Fin 4) (Fin 4) ℝ) (B : ι → Matrix (Fin 4) (Fin 4) ℝ) :
    acqbFrobInner4 A (∑ k ∈ s, B k) = ∑ k ∈ s, acqbFrobInner4 A (B k) := by
  unfold acqbFrobInner4
  calc
    ∑ i : Fin 4, ∑ j : Fin 4, A i j * (∑ k ∈ s, B k) i j
        = ∑ i : Fin 4, ∑ j : Fin 4, ∑ k ∈ s, A i j * B k i j := by
          refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
          rw [Matrix.sum_apply, Finset.mul_sum]
    _ = ∑ i : Fin 4, ∑ k ∈ s, ∑ j : Fin 4, A i j * B k i j :=
          Finset.sum_congr rfl fun i _ => Finset.sum_comm
    _ = ∑ k ∈ s, ∑ i : Fin 4, ∑ j : Fin 4, A i j * B k i j :=
          Finset.sum_comm

private theorem lncl_frobInner_sum_left {ι : Type*} (s : Finset ι)
    (A : ι → Matrix (Fin 4) (Fin 4) ℝ) (B : Matrix (Fin 4) (Fin 4) ℝ) :
    acqbFrobInner4 (∑ k ∈ s, A k) B = ∑ k ∈ s, acqbFrobInner4 (A k) B := by
  unfold acqbFrobInner4
  calc
    ∑ i : Fin 4, ∑ j : Fin 4, (∑ k ∈ s, A k) i j * B i j
        = ∑ i : Fin 4, ∑ j : Fin 4, ∑ k ∈ s, A k i j * B i j := by
          refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
          rw [Matrix.sum_apply, Finset.sum_mul]
    _ = ∑ i : Fin 4, ∑ k ∈ s, ∑ j : Fin 4, A k i j * B i j :=
          Finset.sum_congr rfl fun i _ => Finset.sum_comm
    _ = ∑ k ∈ s, ∑ i : Fin 4, ∑ j : Fin 4, A k i j * B i j :=
          Finset.sum_comm

private theorem lncl_frobInner_zero_right (A : Matrix (Fin 4) (Fin 4) ℝ) :
    acqbFrobInner4 A 0 = 0 := by
  unfold acqbFrobInner4
  simp

private theorem lncl_frobInner_zero_left (B : Matrix (Fin 4) (Fin 4) ℝ) :
    acqbFrobInner4 0 B = 0 := by
  unfold acqbFrobInner4
  simp

private theorem lncl_offdiag_row_sum (a : Fin 12) :
    (∑ b : Fin 12, if a ≠ b then lnclQuadInner a b else 0) = -(3 / 4 : ℝ) := by
  have hTot : (∑ b : Fin 12, lnclQuadInner a b) = 0 := by
    unfold lnclQuadInner
    rw [← lncl_frobInner_sum_right Finset.univ (acqbFrameTraceless a) acqbFrameTraceless,
      lncl_sum_frameTraceless_zero, lncl_frobInner_zero_right]
  have hSplit :
      (∑ b : Fin 12, lnclQuadInner a b) =
        lnclQuadInner a a + ∑ b : Fin 12, if a ≠ b then lnclQuadInner a b else 0 := by
    have hAdd :
        (∑ b : Fin 12, lnclQuadInner a b) =
          (∑ b : Fin 12, if a = b then lnclQuadInner a b else 0) +
            ∑ b : Fin 12, if a ≠ b then lnclQuadInner a b else 0 := by
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun b _ => ?_
      by_cases hab : a = b
      · simp [hab]
      · simp [hab]
    rw [hAdd]
    congr 1
    rw [Finset.sum_eq_single a]
    · simp
    · intro b _ hne
      simp [Ne.symm hne]
    · intro hAbs
      exact absurd (Finset.mem_univ a) hAbs
  have hDiag : lnclQuadInner a a = 3 / 4 := by
    rw [lncl_quad_inner_exact a a]
    simp only [↓reduceIte]
  linarith

private theorem lncl_offdiag_pair_sum :
    (∑ a : Fin 12, ∑ b : Fin 12, if a ≠ b then lnclQuadInner a b else 0) = -9 := by
  simp_rw [lncl_offdiag_row_sum]
  rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
  norm_num

private def lnclSwapFin12 (a b : Fin 12) : Equiv.Perm (Fin 12) where
  toFun x := if x = a then b else if x = b then a else x
  invFun x := if x = a then b else if x = b then a else x
  left_inv x := by
    by_cases ha : x = a
    · subst ha
      by_cases hbx : b = x <;> simp [hbx]
    · by_cases hb : x = b
      · subst hb; simp [ha]
      · simp [ha, hb]
  right_inv x := by
    by_cases ha : x = a
    · subst ha
      by_cases hbx : b = x <;> simp [hbx]
    · by_cases hb : x = b
      · subst hb; simp [ha]
      · simp [ha, hb]

private theorem lncl_swapFin12_left (a b : Fin 12) : lnclSwapFin12 a b a = b := by
  change (if a = a then b else if a = b then a else a) = b
  simp

private theorem lncl_swapFin12_other (a b x : Fin 12) (hxa : x ≠ a) (hxb : x ≠ b) :
    lnclSwapFin12 a b x = x := by
  change (if x = a then b else if x = b then a else x) = x
  simp [hxa, hxb]

private theorem lncl_map_pair (k l i j : Fin 12) (hkl : k ≠ l) (hij : i ≠ j) :
    ∃ σ : Equiv.Perm (Fin 12), σ k = i ∧ σ l = j := by
  let τ1 : Equiv.Perm (Fin 12) := lnclSwapFin12 k i
  have hτ1k : τ1 k = i := lncl_swapFin12_left k i
  let m : Fin 12 := τ1 l
  have hmi : m ≠ i := by
    intro hEq
    have hklEq : l = k := τ1.injective (hEq.trans hτ1k.symm)
    exact hkl hklEq.symm
  let τ2 : Equiv.Perm (Fin 12) := lnclSwapFin12 m j
  refine ⟨τ2 * τ1, ?_, ?_⟩
  · rw [Equiv.Perm.mul_apply, hτ1k]
    exact lncl_swapFin12_other m j i (Ne.symm hmi) hij
  · rw [Equiv.Perm.mul_apply]
    exact lncl_swapFin12_left m j

private def lnclPermRightMul (σ : Equiv.Perm (Fin 12)) :
    Equiv.Perm (Fin 12) ≃ Equiv.Perm (Fin 12) where
  toFun π := π * σ
  invFun π := π * σ⁻¹
  left_inv π := by dsimp only; rw [mul_assoc, mul_inv_cancel, mul_one]
  right_inv π := by dsimp only; rw [mul_assoc, inv_mul_cancel, mul_one]

private theorem lncl_perm12_card_pos :
    (0 : ℝ) < (Fintype.card (Equiv.Perm (Fin 12)) : ℝ) := by
  have hNat : 0 < Fintype.card (Equiv.Perm (Fin 12)) := by
    rw [Fintype.card_perm, Fintype.card_fin]
    exact Nat.factorial_pos 12
  exact_mod_cast hNat

private theorem lncl_perm12_sum_frame_zero (i : Fin 12) :
    (∑ π : Equiv.Perm (Fin 12), acqbFrameTraceless (π i)) = 0 := by
  have hConst : ∀ k : Fin 12,
      (∑ π : Equiv.Perm (Fin 12), acqbFrameTraceless (π k)) =
        ∑ π : Equiv.Perm (Fin 12), acqbFrameTraceless (π i) := by
    intro k
    let σ : Equiv.Perm (Fin 12) := lnclSwapFin12 k i
    have hReidx :=
      Equiv.sum_comp (lnclPermRightMul σ) (fun π => acqbFrameTraceless (π k))
    have hEq :
        (∑ π : Equiv.Perm (Fin 12), acqbFrameTraceless ((lnclPermRightMul σ π) k)) =
          ∑ π : Equiv.Perm (Fin 12), acqbFrameTraceless (π i) := by
      refine Finset.sum_congr rfl fun π _ => ?_
      change acqbFrameTraceless ((π * σ) k) = acqbFrameTraceless (π i)
      rw [Equiv.Perm.mul_apply, lncl_swapFin12_left]
    rw [← hEq, hReidx]
  have hSum12 :
      (12 : ℕ) • (∑ π : Equiv.Perm (Fin 12), acqbFrameTraceless (π i)) = 0 := by
    calc
      (12 : ℕ) • (∑ π : Equiv.Perm (Fin 12), acqbFrameTraceless (π i))
          = ∑ _k : Fin 12, ∑ π : Equiv.Perm (Fin 12), acqbFrameTraceless (π i) := by
            rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin]
      _ = ∑ k : Fin 12, ∑ π : Equiv.Perm (Fin 12), acqbFrameTraceless (π k) :=
            Finset.sum_congr rfl fun k _ => (hConst k).symm
      _ = ∑ π : Equiv.Perm (Fin 12), ∑ k : Fin 12, acqbFrameTraceless (π k) :=
            Finset.sum_comm
      _ = ∑ π : Equiv.Perm (Fin 12), lnclUrnCycleSum π := rfl
      _ = 0 := Finset.sum_eq_zero fun π _ => lncl_urnCycleSum_zero π
  ext a b
  have hEntry := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℝ => M a b) hSum12
  simp only [Matrix.smul_apply, Matrix.zero_apply, nsmul_eq_mul, Nat.cast_ofNat] at hEntry
  simp only [Matrix.zero_apply]
  linarith

private theorem lncl_perm12_sum_rem_zero (r : ℕ) (hr : r ≤ 12) :
    (∑ π : Equiv.Perm (Fin 12), lnclUrnRemSum r hr π) = 0 := by
  unfold lnclUrnRemSum
  rw [Finset.sum_comm]
  exact Finset.sum_eq_zero fun j _ => lncl_perm12_sum_frame_zero ⟨j.val, by omega⟩

private theorem lncl_perm12_pair_sum (i j : Fin 12) (hij : i ≠ j) :
    (∑ π : Equiv.Perm (Fin 12), lnclQuadInner (π i) (π j)) =
      -(3 / 44 : ℝ) * (Fintype.card (Equiv.Perm (Fin 12)) : ℝ) := by
  have hConst : ∀ k l : Fin 12, k ≠ l →
      (∑ π : Equiv.Perm (Fin 12), lnclQuadInner (π k) (π l)) =
        ∑ π : Equiv.Perm (Fin 12), lnclQuadInner (π i) (π j) := by
    intro k l hkl
    obtain ⟨σ, hσk, hσl⟩ := lncl_map_pair k l i j hkl hij
    have hReidx :=
      Equiv.sum_comp (lnclPermRightMul σ) (fun π => lnclQuadInner (π k) (π l))
    have hEq :
        (∑ π : Equiv.Perm (Fin 12),
          lnclQuadInner ((lnclPermRightMul σ π) k) ((lnclPermRightMul σ π) l)) =
          ∑ π : Equiv.Perm (Fin 12), lnclQuadInner (π i) (π j) := by
      refine Finset.sum_congr rfl fun π _ => ?_
      change lnclQuadInner ((π * σ) k) ((π * σ) l) = lnclQuadInner (π i) (π j)
      rw [Equiv.Perm.mul_apply, Equiv.Perm.mul_apply, hσk, hσl]
    rw [← hEq, hReidx]
  let S := ∑ π : Equiv.Perm (Fin 12), lnclQuadInner (π i) (π j)
  have hLhs :
      (∑ k : Fin 12, ∑ l : Fin 12, if k ≠ l then
          ∑ π : Equiv.Perm (Fin 12), lnclQuadInner (π k) (π l) else 0) =
        132 * S := by
    have hReplace :
        (∑ k : Fin 12, ∑ l : Fin 12, if k ≠ l then
            ∑ π : Equiv.Perm (Fin 12), lnclQuadInner (π k) (π l) else 0) =
          ∑ k : Fin 12, ∑ l : Fin 12, if k ≠ l then S else 0 := by
      refine Finset.sum_congr rfl fun k _ => Finset.sum_congr rfl fun l _ => ?_
      split_ifs with hkl
      · exact hConst k l hkl
      · rfl
    rw [hReplace]
    have hRow : ∀ k : Fin 12, (∑ l : Fin 12, if k ≠ l then S else 0) = 11 * S := by
      intro k
      have hTot : (∑ _l : Fin 12, S) =
          (∑ l : Fin 12, if k = l then S else 0) + ∑ l : Fin 12, if k ≠ l then S else 0 := by
        rw [← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun l _ => ?_
        by_cases hkl : k = l
        · simp [hkl]
        · simp [hkl]
      have hDiag : (∑ l : Fin 12, if k = l then S else 0) = S := by
        rw [Finset.sum_eq_single k]
        · simp
        · intro l _ hne; simp [Ne.symm hne]
        · intro hAbs; exact absurd (Finset.mem_univ k) hAbs
      have hAll : (∑ _l : Fin 12, S) = 12 * S := by
        rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, Nat.cast_ofNat]
      linarith
    simp_rw [hRow]
    rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, Nat.cast_ofNat]
    ring
  have hRhs :
      (∑ k : Fin 12, ∑ l : Fin 12, if k ≠ l then
          ∑ π : Equiv.Perm (Fin 12), lnclQuadInner (π k) (π l) else 0) =
        -9 * (Fintype.card (Equiv.Perm (Fin 12)) : ℝ) := by
    have hPush :
        (∑ k : Fin 12, ∑ l : Fin 12, if k ≠ l then
            ∑ π : Equiv.Perm (Fin 12), lnclQuadInner (π k) (π l) else 0) =
          ∑ k : Fin 12, ∑ l : Fin 12, ∑ π : Equiv.Perm (Fin 12),
            if k ≠ l then lnclQuadInner (π k) (π l) else 0 := by
      refine Finset.sum_congr rfl fun k _ => Finset.sum_congr rfl fun l _ => ?_
      by_cases hkl : k ≠ l
      · simp [hkl]
      · simp [hkl]
    rw [hPush]
    calc
      ∑ k : Fin 12, ∑ l : Fin 12, ∑ π : Equiv.Perm (Fin 12),
          (if k ≠ l then lnclQuadInner (π k) (π l) else 0)
          = ∑ k : Fin 12, ∑ π : Equiv.Perm (Fin 12), ∑ l : Fin 12,
              (if k ≠ l then lnclQuadInner (π k) (π l) else 0) :=
            Finset.sum_congr rfl fun k _ => Finset.sum_comm
      _ = ∑ π : Equiv.Perm (Fin 12), ∑ k : Fin 12, ∑ l : Fin 12,
              (if k ≠ l then lnclQuadInner (π k) (π l) else 0) :=
            Finset.sum_comm
      _ = ∑ _π : Equiv.Perm (Fin 12), (-9 : ℝ) := by
            refine Finset.sum_congr rfl fun π _ => ?_
            have hStep1 :
                (∑ k : Fin 12, ∑ l : Fin 12, if k ≠ l then lnclQuadInner (π k) (π l) else 0) =
                  ∑ k : Fin 12, ∑ b : Fin 12, if π k ≠ b then lnclQuadInner (π k) b else 0 := by
              refine Finset.sum_congr rfl fun k _ => ?_
              have hInner :
                  (∑ l : Fin 12, if k ≠ l then lnclQuadInner (π k) (π l) else 0) =
                    ∑ l : Fin 12, if π k ≠ π l then lnclQuadInner (π k) (π l) else 0 := by
                refine Finset.sum_congr rfl fun l _ => ?_
                by_cases hkl : k = l
                · subst hkl; simp
                · have hp : π k ≠ π l := fun h => hkl (π.injective h)
                  simp [hkl, hp]
              rw [hInner]
              exact Equiv.sum_comp π (fun b => if π k ≠ b then lnclQuadInner (π k) b else 0)
            rw [hStep1]
            rw [Equiv.sum_comp π (fun a => ∑ b : Fin 12, if a ≠ b then lnclQuadInner a b else 0)]
            exact lncl_offdiag_pair_sum
      _ = -9 * (Fintype.card (Equiv.Perm (Fin 12)) : ℝ) := by
            rw [Finset.sum_const, Finset.card_univ, nsmul_eq_mul]
            ring
  linarith

private theorem lncl_frobSq_sum_eq {r : ℕ} (A : Fin r → Matrix (Fin 4) (Fin 4) ℝ) :
    acqbFrobSq4 (∑ j : Fin r, A j) = ∑ j : Fin r, ∑ k : Fin r, acqbFrobInner4 (A j) (A k) := by
  unfold acqbFrobSq4 acqbFrobInner4
  calc
    ∑ i : Fin 4, ∑ j : Fin 4, ((∑ k : Fin r, A k) i j) ^ 2
        = ∑ i : Fin 4, ∑ j : Fin 4, ∑ s : Fin r, ∑ t : Fin r, A s i j * A t i j := by
          refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
          rw [Matrix.sum_apply, sq, Finset.sum_mul]
          refine Finset.sum_congr rfl fun s _ => ?_
          rw [Finset.mul_sum]
    _ = ∑ i : Fin 4, ∑ s : Fin r, ∑ j : Fin 4, ∑ t : Fin r, A s i j * A t i j :=
          Finset.sum_congr rfl fun i _ => Finset.sum_comm
    _ = ∑ s : Fin r, ∑ i : Fin 4, ∑ j : Fin 4, ∑ t : Fin r, A s i j * A t i j :=
          Finset.sum_comm
    _ = ∑ s : Fin r, ∑ i : Fin 4, ∑ t : Fin r, ∑ j : Fin 4, A s i j * A t i j :=
          Finset.sum_congr rfl fun s _ => Finset.sum_congr rfl fun i _ => Finset.sum_comm
    _ = ∑ s : Fin r, ∑ t : Fin r, ∑ i : Fin 4, ∑ j : Fin 4, A s i j * A t i j :=
          Finset.sum_congr rfl fun s _ => Finset.sum_comm

private theorem lncl_urnRemSum_perm12_sum (r : ℕ) (hr : r ≤ 12) :
    (∑ π : Equiv.Perm (Fin 12), acqbFrobSq4 (lnclUrnRemSum r hr π)) =
      ((3 / 44 : ℝ) * (r : ℝ) * (12 - (r : ℝ))) * (Fintype.card (Equiv.Perm (Fin 12)) : ℝ) := by
  have hExpand : ∀ π : Equiv.Perm (Fin 12),
      acqbFrobSq4 (lnclUrnRemSum r hr π) =
        ∑ j : Fin r, ∑ k : Fin r,
          lnclQuadInner (π ⟨j.val, by omega⟩) (π ⟨k.val, by omega⟩) := by
    intro π
    unfold lnclUrnRemSum lnclQuadInner
    exact lncl_frobSq_sum_eq fun j : Fin r => acqbFrameTraceless (π ⟨j.val, by omega⟩)
  simp_rw [hExpand]
  calc
    ∑ π : Equiv.Perm (Fin 12), ∑ j : Fin r, ∑ k : Fin r,
        lnclQuadInner (π ⟨j.val, by omega⟩) (π ⟨k.val, by omega⟩)
        = ∑ j : Fin r, ∑ π : Equiv.Perm (Fin 12), ∑ k : Fin r,
            lnclQuadInner (π ⟨j.val, by omega⟩) (π ⟨k.val, by omega⟩) :=
          Finset.sum_comm
    _ = ∑ j : Fin r, ∑ k : Fin r, ∑ π : Equiv.Perm (Fin 12),
            lnclQuadInner (π ⟨j.val, by omega⟩) (π ⟨k.val, by omega⟩) :=
          Finset.sum_congr rfl fun j _ => Finset.sum_comm
    _ = ∑ j : Fin r, ∑ k : Fin r,
            ((-(3 / 44 : ℝ) * (Fintype.card (Equiv.Perm (Fin 12)) : ℝ)) +
              if j = k then
                ((3 / 4 : ℝ) - -(3 / 44 : ℝ)) * (Fintype.card (Equiv.Perm (Fin 12)) : ℝ)
              else 0) := by
          refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun k _ => ?_
          by_cases hjk : j = k
          · subst hjk
            simp only [↓reduceIte]
            have hDiag : ∀ π : Equiv.Perm (Fin 12),
                lnclQuadInner (π ⟨j.val, by omega⟩) (π ⟨j.val, by omega⟩) = 3 / 4 := by
              intro π
              rw [lncl_quad_inner_exact]
              simp only [↓reduceIte]
            simp_rw [hDiag]
            rw [Finset.sum_const, Finset.card_univ, nsmul_eq_mul]
            ring
          · simp only [hjk, ↓reduceIte, add_zero]
            have hNe12 : (⟨j.val, by omega⟩ : Fin 12) ≠ ⟨k.val, by omega⟩ := by
              intro hEq
              apply hjk
              exact Fin.ext (congrArg (fun x : Fin 12 => x.val) hEq)
            exact lncl_perm12_pair_sum ⟨j.val, by omega⟩ ⟨k.val, by omega⟩ hNe12
    _ = ∑ _j : Fin r,
            ((r : ℝ) * (-(3 / 44 : ℝ) * (Fintype.card (Equiv.Perm (Fin 12)) : ℝ)) +
              ((3 / 4 : ℝ) - -(3 / 44 : ℝ)) * (Fintype.card (Equiv.Perm (Fin 12)) : ℝ)) := by
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [Finset.sum_add_distrib]
          have hConst :
              (∑ _k : Fin r, -(3 / 44 : ℝ) * (Fintype.card (Equiv.Perm (Fin 12)) : ℝ)) =
                (r : ℝ) * (-(3 / 44 : ℝ) * (Fintype.card (Equiv.Perm (Fin 12)) : ℝ)) := by
            rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
          have hSingle :
              (∑ k : Fin r, if j = k then
                  ((3 / 4 : ℝ) - -(3 / 44 : ℝ)) * (Fintype.card (Equiv.Perm (Fin 12)) : ℝ)
                else 0) =
                ((3 / 4 : ℝ) - -(3 / 44 : ℝ)) * (Fintype.card (Equiv.Perm (Fin 12)) : ℝ) := by
            rw [Finset.sum_eq_single j]
            · simp only [↓reduceIte]
            · intro k _ hne; simp only [Ne.symm hne, ↓reduceIte]
            · intro hAbs; exact absurd (Finset.mem_univ j) hAbs
          rw [hConst, hSingle]
    _ = ((3 / 44 : ℝ) * (r : ℝ) * (12 - (r : ℝ))) * (Fintype.card (Equiv.Perm (Fin 12)) : ℝ) := by
          rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
          ring

private theorem lncl_urnRemSum_perm12_expectation (r : ℕ) (hr : r ≤ 12) :
    (∑ π : Equiv.Perm (Fin 12), acqbFrobSq4 (lnclUrnRemSum r hr π)) /
        (Fintype.card (Equiv.Perm (Fin 12)) : ℝ) =
      (3 / 44 : ℝ) * (r : ℝ) * (12 - (r : ℝ)) := by
  rw [lncl_urnRemSum_perm12_sum r hr]
  exact mul_div_cancel_right₀ _ (ne_of_gt lncl_perm12_card_pos)

private theorem lncl_frobSq_add_eq (A B : Matrix (Fin 4) (Fin 4) ℝ) :
    acqbFrobSq4 (A + B) = acqbFrobSq4 A + 2 * acqbFrobInner4 A B + acqbFrobSq4 B := by
  unfold acqbFrobSq4 acqbFrobInner4
  have hPt : ∀ i j : Fin 4,
      ((A + B) i j) ^ 2 = (A i j) ^ 2 + 2 * (A i j * B i j) + (B i j) ^ 2 := by
    intro i j
    rw [Matrix.add_apply]
    ring
  simp_rw [hPt]
  simp only [Finset.sum_add_distrib, ← Finset.mul_sum]

private theorem lncl_frobSq_add_le (A B : Matrix (Fin 4) (Fin 4) ℝ) :
    acqbFrobSq4 (A + B) ≤ 2 * acqbFrobSq4 A + 2 * acqbFrobSq4 B := by
  unfold acqbFrobSq4
  have hPt : ∀ i j : Fin 4, ((A + B) i j) ^ 2 ≤ 2 * (A i j) ^ 2 + 2 * (B i j) ^ 2 := by
    intro i j
    have hId :
        2 * (A i j) ^ 2 + 2 * (B i j) ^ 2 - ((A + B) i j) ^ 2 = (A i j - B i j) ^ 2 := by
      rw [Matrix.add_apply]
      ring
    have hSq : 0 ≤ (A i j - B i j) ^ 2 := sq_nonneg _
    linarith
  calc
    ∑ i : Fin 4, ∑ j : Fin 4, ((A + B) i j) ^ 2
        ≤ ∑ i : Fin 4, ∑ j : Fin 4, (2 * (A i j) ^ 2 + 2 * (B i j) ^ 2) :=
          Finset.sum_le_sum fun i _ => Finset.sum_le_sum fun j _ => hPt i j
    _ = 2 * (∑ i : Fin 4, ∑ j : Fin 4, (A i j) ^ 2) +
          2 * (∑ i : Fin 4, ∑ j : Fin 4, (B i j) ^ 2) := by
          simp only [Finset.sum_add_distrib, ← Finset.mul_sum]

private theorem lncl_twoBoundary_cross_zero
    (r_head r_tail : ℕ) (hh : r_head ≤ 12) (ht : r_tail ≤ 12) :
    (∑ π_head : Equiv.Perm (Fin 12), ∑ π_tail : Equiv.Perm (Fin 12),
      acqbFrobInner4 (lnclUrnRemSum r_head hh π_head) (lnclUrnRemSum r_tail ht π_tail)) = 0 := by
  rw [Finset.sum_comm]
  refine Finset.sum_eq_zero fun π_tail _ => ?_
  rw [← lncl_frobInner_sum_left Finset.univ
    (fun π_head => lnclUrnRemSum r_head hh π_head) (lnclUrnRemSum r_tail ht π_tail)]
  rw [lncl_perm12_sum_rem_zero r_head hh, lncl_frobInner_zero_left]

private theorem lncl_twoBoundary_perm12_expectation
    (r_head r_tail : ℕ) (hh : r_head ≤ 12) (ht : r_tail ≤ 12) :
    (∑ π_head : Equiv.Perm (Fin 12), ∑ π_tail : Equiv.Perm (Fin 12),
      acqbFrobSq4 (lnclUrnRemSum r_head hh π_head + lnclUrnRemSum r_tail ht π_tail)) /
      ((Fintype.card (Equiv.Perm (Fin 12)) : ℝ) ^ 2) =
    (3 / 44 : ℝ) * (r_head : ℝ) * (12 - (r_head : ℝ)) +
      (3 / 44 : ℝ) * (r_tail : ℝ) * (12 - (r_tail : ℝ)) := by
  let N : ℝ := (Fintype.card (Equiv.Perm (Fin 12)) : ℝ)
  have hNNe : N ≠ 0 := ne_of_gt lncl_perm12_card_pos
  have hNum :
      (∑ π_head : Equiv.Perm (Fin 12), ∑ π_tail : Equiv.Perm (Fin 12),
        acqbFrobSq4 (lnclUrnRemSum r_head hh π_head + lnclUrnRemSum r_tail ht π_tail)) =
      ((3 / 44 : ℝ) * (r_head : ℝ) * (12 - (r_head : ℝ)) +
        (3 / 44 : ℝ) * (r_tail : ℝ) * (12 - (r_tail : ℝ))) * N ^ 2 := by
    have hSplit :
        (∑ π_head : Equiv.Perm (Fin 12), ∑ π_tail : Equiv.Perm (Fin 12),
          acqbFrobSq4 (lnclUrnRemSum r_head hh π_head + lnclUrnRemSum r_tail ht π_tail)) =
        (∑ π_head : Equiv.Perm (Fin 12), ∑ _π_tail : Equiv.Perm (Fin 12),
          acqbFrobSq4 (lnclUrnRemSum r_head hh π_head)) +
        2 * (∑ π_head : Equiv.Perm (Fin 12), ∑ π_tail : Equiv.Perm (Fin 12),
          acqbFrobInner4 (lnclUrnRemSum r_head hh π_head) (lnclUrnRemSum r_tail ht π_tail)) +
        (∑ _π_head : Equiv.Perm (Fin 12), ∑ π_tail : Equiv.Perm (Fin 12),
          acqbFrobSq4 (lnclUrnRemSum r_tail ht π_tail)) := by
      simp_rw [lncl_frobSq_add_eq]
      simp only [Finset.sum_add_distrib, ← Finset.mul_sum]
    have hHead :
        (∑ π_head : Equiv.Perm (Fin 12), ∑ _π_tail : Equiv.Perm (Fin 12),
          acqbFrobSq4 (lnclUrnRemSum r_head hh π_head)) =
        ((3 / 44 : ℝ) * (r_head : ℝ) * (12 - (r_head : ℝ))) * N ^ 2 := by
      have hInner : ∀ π_head : Equiv.Perm (Fin 12),
          (∑ _π_tail : Equiv.Perm (Fin 12), acqbFrobSq4 (lnclUrnRemSum r_head hh π_head)) =
            N * acqbFrobSq4 (lnclUrnRemSum r_head hh π_head) := by
        intro π_head
        rw [Finset.sum_const, Finset.card_univ, nsmul_eq_mul]
      simp_rw [hInner]
      rw [← Finset.mul_sum, lncl_urnRemSum_perm12_sum r_head hh]
      ring
    have hTail :
        (∑ _π_head : Equiv.Perm (Fin 12), ∑ π_tail : Equiv.Perm (Fin 12),
          acqbFrobSq4 (lnclUrnRemSum r_tail ht π_tail)) =
        ((3 / 44 : ℝ) * (r_tail : ℝ) * (12 - (r_tail : ℝ))) * N ^ 2 := by
      rw [Finset.sum_const, Finset.card_univ, nsmul_eq_mul, lncl_urnRemSum_perm12_sum r_tail ht]
      ring
    rw [hSplit, hHead, hTail, lncl_twoBoundary_cross_zero r_head r_tail hh ht]
    ring
  rw [hNum]
  exact mul_div_cancel_right₀ _ (pow_ne_zero 2 hNNe)

private theorem lncl_urnFullSum_eq_rem (q r : ℕ) (hr : r < 12)
    (πs : Fin q → Equiv.Perm (Fin 12)) (π_tail : Equiv.Perm (Fin 12)) :
    lnclUrnFullSum q r hr πs π_tail = lnclUrnRemSum r (Nat.le_of_lt hr) π_tail := by
  unfold lnclUrnFullSum
  simp [lncl_urnCycleSum_zero]

private theorem lncl_twoBoundarySum_eq_add (q r_head r_tail : ℕ)
    (hh : r_head ≤ 12) (ht : r_tail ≤ 12)
    (π_head : Equiv.Perm (Fin 12)) (πs : Fin q → Equiv.Perm (Fin 12))
    (π_tail : Equiv.Perm (Fin 12)) :
    lnclTwoBoundarySum q r_head r_tail hh ht π_head πs π_tail =
      lnclUrnRemSum r_head hh π_head + lnclUrnRemSum r_tail ht π_tail := by
  unfold lnclTwoBoundarySum
  simp [lncl_urnCycleSum_zero]

private theorem lncl_frobSq_smul (c : ℝ) (M : Matrix (Fin 4) (Fin 4) ℝ) :
    acqbFrobSq4 (c • M) = c ^ 2 * acqbFrobSq4 M := by
  unfold acqbFrobSq4
  calc
    ∑ i : Fin 4, ∑ j : Fin 4, ((c • M) i j) ^ 2
        = ∑ i : Fin 4, ∑ j : Fin 4, c ^ 2 * (M i j) ^ 2 := by
          refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
          simp only [Matrix.smul_apply, smul_eq_mul]
          ring
    _ = c ^ 2 * ∑ i : Fin 4, ∑ j : Fin 4, (M i j) ^ 2 := by
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [Finset.mul_sum]

private theorem lncl_sq_sum_le {r : ℕ} (x : Fin r → ℝ) :
    (∑ j : Fin r, x j) ^ 2 ≤ (r : ℝ) * ∑ j : Fin r, (x j) ^ 2 := by
  have hNonneg : 0 ≤ ∑ j : Fin r, ∑ k : Fin r, (x j - x k) ^ 2 :=
    Finset.sum_nonneg fun j _ => Finset.sum_nonneg fun k _ => sq_nonneg _
  have hExpand :
      ∑ j : Fin r, ∑ k : Fin r, (x j - x k) ^ 2 =
        2 * (r : ℝ) * (∑ j : Fin r, (x j) ^ 2) - 2 * (∑ j : Fin r, x j) ^ 2 := by
    have hInner : ∀ j : Fin r,
        ∑ k : Fin r, (x j - x k) ^ 2 =
          (r : ℝ) * (x j) ^ 2 - 2 * x j * (∑ k : Fin r, x k) + ∑ k : Fin r, (x k) ^ 2 := by
      intro j
      have hSub :
          ∑ k : Fin r, (x j - x k) ^ 2 =
            ∑ k : Fin r, ((x j) ^ 2 - 2 * x j * x k + (x k) ^ 2) :=
        Finset.sum_congr rfl fun k _ => by ring
      rw [hSub, Finset.sum_add_distrib, Finset.sum_sub_distrib]
      have hConst : (∑ _k : Fin r, (x j) ^ 2) = (r : ℝ) * (x j) ^ 2 := by
        simp [Finset.sum_const, Finset.card_univ, Fintype.card_fin]
      have hMid : (∑ k : Fin r, 2 * x j * x k) = 2 * x j * ∑ k : Fin r, x k := by
        rw [Finset.mul_sum]
      rw [hConst, hMid]
    simp_rw [hInner]
    rw [Finset.sum_add_distrib, Finset.sum_sub_distrib, ← Finset.mul_sum]
    have hConst2 : (∑ _j : Fin r, ∑ k : Fin r, (x k) ^ 2) =
        (r : ℝ) * ∑ k : Fin r, (x k) ^ 2 := by
      simp [Finset.sum_const, Finset.card_univ, Fintype.card_fin]
    have hCross :
        (∑ j : Fin r, 2 * x j * ∑ k : Fin r, x k) = 2 * (∑ j : Fin r, x j) ^ 2 := by
      rw [← Finset.sum_mul, ← Finset.mul_sum]
      ring
    rw [hConst2, hCross]
    ring
  linarith

private theorem lncl_frobSq_sum_le {r : ℕ} (A : Fin r → Matrix (Fin 4) (Fin 4) ℝ) :
    acqbFrobSq4 (∑ j : Fin r, A j) ≤ (r : ℝ) * ∑ j : Fin r, acqbFrobSq4 (A j) := by
  unfold acqbFrobSq4
  have hPt : ∀ i j : Fin 4,
      ((∑ k : Fin r, A k) i j) ^ 2 ≤ (r : ℝ) * ∑ k : Fin r, (A k i j) ^ 2 := by
    intro i j
    rw [Matrix.sum_apply]
    exact lncl_sq_sum_le fun k => A k i j
  calc
    ∑ i : Fin 4, ∑ j : Fin 4, ((∑ k : Fin r, A k) i j) ^ 2
        ≤ ∑ i : Fin 4, ∑ j : Fin 4, (r : ℝ) * ∑ k : Fin r, (A k i j) ^ 2 :=
          Finset.sum_le_sum fun i _ => Finset.sum_le_sum fun j _ => hPt i j
    _ = (r : ℝ) * ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin r, (A k i j) ^ 2 := by
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [Finset.mul_sum]
    _ = (r : ℝ) * ∑ k : Fin r, ∑ i : Fin 4, ∑ j : Fin 4, (A k i j) ^ 2 := by
          congr 1
          calc
            ∑ i : Fin 4, ∑ j : Fin 4, ∑ k : Fin r, (A k i j) ^ 2
                = ∑ i : Fin 4, ∑ k : Fin r, ∑ j : Fin 4, (A k i j) ^ 2 :=
                  Finset.sum_congr rfl fun i _ => Finset.sum_comm
            _ = ∑ k : Fin r, ∑ i : Fin 4, ∑ j : Fin 4, (A k i j) ^ 2 := Finset.sum_comm

private theorem lncl_remIndicator_binary (r : ℕ) (hr : r ≤ 12)
    (π : Equiv.Perm (Fin 12)) (f : Fin 12) :
    lnclRemIndicator r hr π f = 0 ∨ lnclRemIndicator r hr π f = 1 := by
  unfold lnclRemIndicator
  by_cases hLt : (π.symm f).val < r
  · right
    let j0 : Fin r := ⟨(π.symm f).val, hLt⟩
    rw [Finset.sum_eq_single j0]
    · have hEq : π ⟨j0.val, by omega⟩ = f := by
        have hFin : (⟨j0.val, by omega⟩ : Fin 12) = π.symm f := by
          apply Fin.ext
          rfl
        rw [hFin, π.apply_symm_apply]
      simp [hEq]
    · intro j _ hne
      have hNe : π ⟨j.val, by omega⟩ ≠ f := by
        intro hEq
        apply hne
        have hSym : (⟨j.val, by omega⟩ : Fin 12) = π.symm f := by
          calc
            (⟨j.val, by omega⟩ : Fin 12) = π.symm (π ⟨j.val, by omega⟩) :=
              (π.symm_apply_apply _).symm
            _ = π.symm f := by rw [hEq]
        apply Fin.ext
        have hVal := congrArg Fin.val hSym
        exact hVal
      simp [hNe]
    · intro hAbs
      exact absurd (Finset.mem_univ j0) hAbs
  · left
    refine Finset.sum_eq_zero fun j _ => ?_
    have hNe : π ⟨j.val, by omega⟩ ≠ f := by
      intro hEq
      have hSym : (⟨j.val, by omega⟩ : Fin 12) = π.symm f := by
        calc
          (⟨j.val, by omega⟩ : Fin 12) = π.symm (π ⟨j.val, by omega⟩) :=
            (π.symm_apply_apply _).symm
          _ = π.symm f := by rw [hEq]
      have hVal : j.val = (π.symm f).val := congrArg Fin.val hSym
      omega
    simp [hNe]

private theorem lncl_urnRemSum_eq_traceless (r : ℕ) (hr : r ≤ 12) (π : Equiv.Perm (Fin 12)) :
    lnclUrnRemSum r hr π = acqbTracelessTensor (lnclRemIndicator r hr π) := by
  ext a b
  simp only [lnclUrnRemSum, acqbTracelessTensor, lnclRemIndicator, Matrix.sum_apply,
    Matrix.smul_apply, smul_eq_mul]
  calc
    ∑ j : Fin r, acqbFrameTraceless (π ⟨j.val, by omega⟩) a b
        = ∑ j : Fin r, ∑ f : Fin 12,
            (if π ⟨j.val, by omega⟩ = f then (1 : ℝ) else 0) * acqbFrameTraceless f a b := by
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [Finset.sum_eq_single (π ⟨j.val, by omega⟩)]
          · simp
          · intro f _ hne
            simp [Ne.symm hne]
          · intro hAbs
            exact absurd (Finset.mem_univ _) hAbs
    _ = ∑ f : Fin 12, ∑ j : Fin r,
            (if π ⟨j.val, by omega⟩ = f then (1 : ℝ) else 0) * acqbFrameTraceless f a b :=
          Finset.sum_comm
    _ = ∑ f : Fin 12,
            (∑ j : Fin r, if π ⟨j.val, by omega⟩ = f then (1 : ℝ) else 0) *
              acqbFrameTraceless f a b := by
          refine Finset.sum_congr rfl fun f _ => ?_
          rw [Finset.sum_mul]

private theorem lncl_binary_four_var_le_one (c0 c1 c2 c3 : ℝ)
    (h0 : c0 = 0 ∨ c0 = 1) (h1 : c1 = 0 ∨ c1 = 1)
    (h2 : c2 = 0 ∨ c2 = 1) (h3 : c3 = 0 ∨ c3 = 1) :
    (c0 - (c0 + c1 + c2 + c3) / 4) ^ 2 +
      (c1 - (c0 + c1 + c2 + c3) / 4) ^ 2 +
      (c2 - (c0 + c1 + c2 + c3) / 4) ^ 2 +
      (c3 - (c0 + c1 + c2 + c3) / 4) ^ 2 ≤ 1 := by
  rcases h0 with rfl | rfl <;>
    rcases h1 with rfl | rfl <;>
    rcases h2 with rfl | rfl <;>
    rcases h3 with rfl | rfl <;>
    norm_num

private theorem lncl_urnRemSum_frobSq_le_three (r : ℕ) (hr : r ≤ 12) (π : Equiv.Perm (Fin 12)) :
    acqbFrobSq4 (lnclUrnRemSum r hr π) ≤ 3 := by
  rw [lncl_urnRemSum_eq_traceless r hr π,
    thm_acqb_balanced_permutation_epoch_zero_imbalance.2.2.1 (lnclRemIndicator r hr π)]
  have hTri : ∀ t : Fin 3,
      (∑ a : Fin 4,
        (lnclRemIndicator r hr π ⟨4 * t.val + a.val, by omega⟩ -
          acqbTriWeight (lnclRemIndicator r hr π) t / 4) ^ 2) ≤ 1 := by
    intro t
    unfold acqbTriWeight
    simp only [Fin.sum_univ_four]
    exact lncl_binary_four_var_le_one _ _ _ _
      (lncl_remIndicator_binary r hr π _)
      (lncl_remIndicator_binary r hr π _)
      (lncl_remIndicator_binary r hr π _)
      (lncl_remIndicator_binary r hr π _)
  calc
    ∑ t : Fin 3, ∑ a : Fin 4,
        (lnclRemIndicator r hr π ⟨4 * t.val + a.val, by omega⟩ -
          acqbTriWeight (lnclRemIndicator r hr π) t / 4) ^ 2
        ≤ ∑ _t : Fin 3, (1 : ℝ) := Finset.sum_le_sum fun t _ => hTri t
    _ = 3 := by
          rw [Fin.sum_univ_three]
          norm_num

/-- Headline Theorem 1 (Exact 12-Frame Zero-Sum Balance and Local 12-Bit Urn-Depletion `O(1/T)` Bound):
    1. Exact 12-frame zero-sum balance `∑_{f : Fin 12} Q_f = 0`, permutation-cycle cancellation
       `∑_{j : Fin 12} Q_{π(j)} = 0`, exact inter-frame Frobenius inner products
       `lnclQuadInner a b ∈ {3/4, -1/4, 0}`, and exact off-diagonal pair sum `-9` (mean `-3 / 44`).
    2. For ANY 1-boundary horizon `T = 12 q + r > 0` (`r < 12`), all `q` complete cycles cancel
       identically, yielding `acqbFrobSq4 (lnclUrnRunningAvg ...) <= (3 / 4) * r^2 / T^2 < 108 / T^2`
       and the sharp deterministic worst-case ceiling `<= 3 / T^2`.
    3. Exact `S_12` permutation-group expectation for ANY `r <= 12`:
       `E_{π ∈ S_12}[||R_r(π)||_F^2] = (3 / 44) * r * (12 - r)` derived directly from the `-3 / 44`
       off-diagonal pair mean, with exact uniform 1-boundary phase average `13 / 8`.
    4. Exact 2-boundary unsynchronized window `R_head + R_tail`: all interior cycles cancel,
       deterministic worst-case `||R_head + R_tail||_F^2 <= 12` (time-averaged `<= 12 / T^2`,
       directly feeding Theorem 2), exact vanishing cross-term under independent `(π_head, π_tail)`,
       exact 2-boundary expectation `(3/44) r_head (12 - r_head) + (3/44) r_tail (12 - r_tail)`,
       and exact uniform 2-boundary random-phase average `13 / 8 + 13 / 8 = 13 / 4`. -/
theorem thm_lncl_urn_depletion_zero_sum_and_inv_t_bound :
    ((∑ f : Fin 12, acqbFrameTraceless f) = 0 ∧
      (∀ π : Equiv.Perm (Fin 12), lnclUrnCycleSum π = 0) ∧
      (∀ a b : Fin 12,
        lnclQuadInner a b =
          if a = b then (3 / 4 : ℝ)
          else if a.val / 4 = b.val / 4 then -(1 / 4 : ℝ)
          else 0) ∧
      (∑ a : Fin 12, ∑ b : Fin 12, if a ≠ b then lnclQuadInner a b else 0) = -9 ∧
      (∑ a : Fin 12, ∑ b : Fin 12, if a ≠ b then lnclQuadInner a b else 0) / (12 * 11 : ℝ) =
        -(3 / 44 : ℝ)) ∧
    (∀ (q r : ℕ) (hr : r < 12) (_hT : 0 < 12 * q + r)
      (πs : Fin q → Equiv.Perm (Fin 12)) (π_tail : Equiv.Perm (Fin 12)),
      lnclUrnRunningAvg q r hr πs π_tail =
        (1 / ((12 * q + r : ℕ) : ℝ)) • lnclUrnRemSum r (Nat.le_of_lt hr) π_tail ∧
      acqbFrobSq4 (lnclUrnRunningAvg q r hr πs π_tail) ≤
        ((3 / 4 : ℝ) * (r : ℝ) ^ 2) / ((12 * q + r : ℕ) : ℝ) ^ 2 ∧
      acqbFrobSq4 (lnclUrnRunningAvg q r hr πs π_tail) <
        ((3 / 4 : ℝ) * 144) / ((12 * q + r : ℕ) : ℝ) ^ 2 ∧
      acqbFrobSq4 (lnclUrnRunningAvg q r hr πs π_tail) ≤
        3 / ((12 * q + r : ℕ) : ℝ) ^ 2) ∧
    ((∀ (r : ℕ) (hr : r ≤ 12),
      (∑ π : Equiv.Perm (Fin 12), acqbFrobSq4 (lnclUrnRemSum r hr π)) /
          (Fintype.card (Equiv.Perm (Fin 12)) : ℝ) =
        (3 / 44 : ℝ) * (r : ℝ) * (12 - (r : ℝ))) ∧
      (∑ r : Fin 12,
        (∑ π : Equiv.Perm (Fin 12),
          acqbFrobSq4 (lnclUrnRemSum r.val (Nat.le_of_lt r.isLt) π)) /
          (Fintype.card (Equiv.Perm (Fin 12)) : ℝ)) / 12 = 13 / 8) ∧
    ((∀ (q r_head r_tail : ℕ) (hh : r_head ≤ 12) (ht : r_tail ≤ 12) (T : ℝ),
      0 < T →
      ∀ (π_head : Equiv.Perm (Fin 12)) (πs : Fin q → Equiv.Perm (Fin 12))
        (π_tail : Equiv.Perm (Fin 12)),
      lnclTwoBoundarySum q r_head r_tail hh ht π_head πs π_tail =
        lnclUrnRemSum r_head hh π_head + lnclUrnRemSum r_tail ht π_tail ∧
      acqbFrobSq4 (lnclUrnRemSum r_head hh π_head + lnclUrnRemSum r_tail ht π_tail) ≤ 12 ∧
      acqbFrobSq4 ((1 / T) • lnclTwoBoundarySum q r_head r_tail hh ht π_head πs π_tail) ≤
        12 / T ^ 2) ∧
      (∀ (r_head r_tail : ℕ) (hh : r_head ≤ 12) (ht : r_tail ≤ 12),
        (∑ π_head : Equiv.Perm (Fin 12), ∑ π_tail : Equiv.Perm (Fin 12),
          acqbFrobInner4 (lnclUrnRemSum r_head hh π_head) (lnclUrnRemSum r_tail ht π_tail)) = 0 ∧
        (∑ π_head : Equiv.Perm (Fin 12), ∑ π_tail : Equiv.Perm (Fin 12),
          acqbFrobSq4 (lnclUrnRemSum r_head hh π_head + lnclUrnRemSum r_tail ht π_tail)) /
            ((Fintype.card (Equiv.Perm (Fin 12)) : ℝ) ^ 2) =
          (3 / 44 : ℝ) * (r_head : ℝ) * (12 - (r_head : ℝ)) +
            (3 / 44 : ℝ) * (r_tail : ℝ) * (12 - (r_tail : ℝ))) ∧
      (∑ r_head : Fin 12, ∑ r_tail : Fin 12,
        (∑ π_head : Equiv.Perm (Fin 12), ∑ π_tail : Equiv.Perm (Fin 12),
          acqbFrobSq4 (lnclUrnRemSum r_head.val (Nat.le_of_lt r_head.isLt) π_head +
            lnclUrnRemSum r_tail.val (Nat.le_of_lt r_tail.isLt) π_tail)) /
          ((Fintype.card (Equiv.Perm (Fin 12)) : ℝ) ^ 2)) / 144 = 13 / 4) := by
  have hPairMean :
      (∑ a : Fin 12, ∑ b : Fin 12, if a ≠ b then lnclQuadInner a b else 0) / (12 * 11 : ℝ) =
        -(3 / 44 : ℝ) := by
    rw [lncl_offdiag_pair_sum]
    norm_num
  refine ⟨⟨lncl_sum_frameTraceless_zero, lncl_urnCycleSum_zero, lncl_quad_inner_exact,
    lncl_offdiag_pair_sum, hPairMean⟩, ?_, ?_, ?_⟩
  · intro q r hr hT πs π_tail
    have hrLe : r ≤ 12 := Nat.le_of_lt hr
    have hEq : lnclUrnRunningAvg q r hr πs π_tail =
        (1 / ((12 * q + r : ℕ) : ℝ)) • lnclUrnRemSum r hrLe π_tail := by
      unfold lnclUrnRunningAvg
      rw [lncl_urnFullSum_eq_rem]
    have hTPos : (0 : ℝ) < ((12 * q + r : ℕ) : ℝ) := by exact_mod_cast hT
    have hTSqPos : (0 : ℝ) < ((12 * q + r : ℕ) : ℝ) ^ 2 := sq_pos_of_pos hTPos
    have hFrobRewrite :
        acqbFrobSq4 (lnclUrnRunningAvg q r hr πs π_tail) =
          acqbFrobSq4 (lnclUrnRemSum r hrLe π_tail) / ((12 * q + r : ℕ) : ℝ) ^ 2 := by
      rw [hEq, lncl_frobSq_smul]
      ring
    have hRemCS : acqbFrobSq4 (lnclUrnRemSum r hrLe π_tail) ≤ (3 / 4 : ℝ) * (r : ℝ) ^ 2 := by
      have hStep := lncl_frobSq_sum_le (fun j : Fin r => acqbFrameTraceless (π_tail ⟨j.val, by omega⟩))
      have hEach : ∀ j : Fin r, acqbFrobSq4 (acqbFrameTraceless (π_tail ⟨j.val, by omega⟩)) = 3 / 4 :=
        fun j => (thm_acqb_iid_martingale_variance_and_crab_horizon.1 _).2
      have hSum :
          (∑ j : Fin r, acqbFrobSq4 (acqbFrameTraceless (π_tail ⟨j.val, by omega⟩))) =
            (r : ℝ) * (3 / 4 : ℝ) := by
        simp [hEach, Finset.sum_const, Finset.card_univ, Fintype.card_fin]
      rw [hSum] at hStep
      have hAlg : (r : ℝ) * ((r : ℝ) * (3 / 4 : ℝ)) = (3 / 4 : ℝ) * (r : ℝ) ^ 2 := by ring
      unfold lnclUrnRemSum
      linarith
    have hRlt : (r : ℝ) < 12 := by exact_mod_cast hr
    have hRnn : (0 : ℝ) ≤ (r : ℝ) := Nat.cast_nonneg r
    have hRSqLt : (r : ℝ) ^ 2 < 144 := by nlinarith
    have hSharp := lncl_urnRemSum_frobSq_le_three r hrLe π_tail
    refine ⟨hEq, ?_, ?_, ?_⟩
    · rw [hFrobRewrite]
      exact div_le_div_of_nonneg_right hRemCS (le_of_lt hTSqPos)
    · rw [hFrobRewrite]
      have hNumLt : acqbFrobSq4 (lnclUrnRemSum r hrLe π_tail) < (3 / 4 : ℝ) * 144 := by linarith
      exact div_lt_div_of_pos_right hNumLt hTSqPos
    · rw [hFrobRewrite]
      exact div_le_div_of_nonneg_right hSharp (le_of_lt hTSqPos)
  · refine ⟨lncl_urnRemSum_perm12_expectation, ?_⟩
    simp_rw [lncl_urnRemSum_perm12_expectation]
    rw [lncl_sum_fin12]
    simp
    norm_num
  · refine ⟨?_, ?_, ?_⟩
    · intro q r_head r_tail hh ht T hT π_head πs π_tail
      have hEq := lncl_twoBoundarySum_eq_add q r_head r_tail hh ht π_head πs π_tail
      have hTwelve :
          acqbFrobSq4 (lnclUrnRemSum r_head hh π_head + lnclUrnRemSum r_tail ht π_tail) ≤ 12 := by
        have hAdd := lncl_frobSq_add_le
          (lnclUrnRemSum r_head hh π_head) (lnclUrnRemSum r_tail ht π_tail)
        have h1 := lncl_urnRemSum_frobSq_le_three r_head hh π_head
        have h2 := lncl_urnRemSum_frobSq_le_three r_tail ht π_tail
        linarith
      refine ⟨hEq, hTwelve, ?_⟩
      rw [hEq, lncl_frobSq_smul]
      have hTSqPos : 0 < T ^ 2 := sq_pos_of_pos hT
      have hRewrite :
          (1 / T) ^ 2 *
            acqbFrobSq4 (lnclUrnRemSum r_head hh π_head + lnclUrnRemSum r_tail ht π_tail) =
          acqbFrobSq4 (lnclUrnRemSum r_head hh π_head + lnclUrnRemSum r_tail ht π_tail) / T ^ 2 := by
        ring
      rw [hRewrite]
      exact div_le_div_of_nonneg_right hTwelve (le_of_lt hTSqPos)
    · intro r_head r_tail hh ht
      exact ⟨lncl_twoBoundary_cross_zero r_head r_tail hh ht,
        lncl_twoBoundary_perm12_expectation r_head r_tail hh ht⟩
    · simp_rw [lncl_twoBoundary_perm12_expectation]
      have hSum12Val :
          (∑ r : Fin 12, (3 / 44 : ℝ) * (r.val : ℝ) * (12 - (r.val : ℝ))) = 39 / 2 := by
        rw [lncl_sum_fin12]
        simp
        norm_num
      have hSplit2 :
          (∑ r_head : Fin 12, ∑ r_tail : Fin 12,
            ((3 / 44 : ℝ) * (r_head.val : ℝ) * (12 - (r_head.val : ℝ)) +
              (3 / 44 : ℝ) * (r_tail.val : ℝ) * (12 - (r_tail.val : ℝ)))) =
          (∑ r_head : Fin 12, ∑ _r_tail : Fin 12,
            (3 / 44 : ℝ) * (r_head.val : ℝ) * (12 - (r_head.val : ℝ))) +
          (∑ _r_head : Fin 12, ∑ r_tail : Fin 12,
            (3 / 44 : ℝ) * (r_tail.val : ℝ) * (12 - (r_tail.val : ℝ))) := by
        simp only [Finset.sum_add_distrib]
      rw [hSplit2]
      have hPart1 :
          (∑ r_head : Fin 12, ∑ _r_tail : Fin 12,
            (3 / 44 : ℝ) * (r_head.val : ℝ) * (12 - (r_head.val : ℝ))) = 12 * (39 / 2) := by
        have hIn : ∀ r_head : Fin 12,
            (∑ _r_tail : Fin 12, (3 / 44 : ℝ) * (r_head.val : ℝ) * (12 - (r_head.val : ℝ))) =
              12 * ((3 / 44 : ℝ) * (r_head.val : ℝ) * (12 - (r_head.val : ℝ))) := by
          intro r_head
          rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, Nat.cast_ofNat]
        simp_rw [hIn]
        rw [← Finset.mul_sum, hSum12Val]
      have hPart2 :
          (∑ _r_head : Fin 12, ∑ r_tail : Fin 12,
            (3 / 44 : ℝ) * (r_tail.val : ℝ) * (12 - (r_tail.val : ℝ))) = 12 * (39 / 2) := by
        rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, Nat.cast_ofNat,
          hSum12Val]
      rw [hPart1, hPart2]
      norm_num

/-! ## Section 2: Exact Symbolic Quadratic Horizon Compression (`O(1/T)` vs `O(T^{-1/2})`) -/

/-- Headline Theorem 2 (Exact Quadratic Horizon Compression):
    1. For ANY constants `C1 > 0`, `C2 > 0`, and ANY target ceiling `delta > 0`, comparing the
       `O(1/T)` horizon `T_urn = C1 / delta` against the `O(T^{-1/2})` horizon `T_iid = C2 / delta^2`
       yields the exact symbolic compression factor `T_iid / T_urn = (C2 / C1) / delta`, with
       `C1 / T_urn = delta` and `C2 / T_iid = delta^2`.
    2. For ANY target compression ratio `K > 0`, `delta <= C2 / (K * C1)` implies `K * T_urn <= T_iid`.
    3. At Crab synchrotron scale (`0 < delta <= 10^(-11)`), BOTH the 1-boundary worst-case urn
       ceiling (`T_urn1 = 2 / delta`, clearing `3 / T_urn1^2 < delta^2`) AND the 2-boundary
       unsynchronized worst-case urn ceiling (`T_urn2 = 4 / delta`, clearing `12 / T_urn2^2 < delta^2`)
       compress the i.i.d. Frobenius RMS horizon `T_iid = (3 / 4) / delta^2` by strictly more than
       `10^10 x`. -/
theorem thm_lncl_quadratic_horizon_compression :
    (∀ (C1 C2 delta : ℝ),
      0 < C1 → 0 < C2 → 0 < delta →
      (C2 / delta ^ 2) / (C1 / delta) = (C2 / C1) / delta ∧
      C1 / (C1 / delta) = delta ∧
      C2 / (C2 / delta ^ 2) = delta ^ 2) ∧
    (∀ (C1 C2 delta K : ℝ),
      0 < C1 → 0 < C2 → 0 < delta → 0 < K →
      delta ≤ C2 / (K * C1) →
      K * (C1 / delta) ≤ C2 / delta ^ 2) ∧
    (∀ (delta : ℝ),
      0 < delta → delta ≤ 1 / (10 : ℝ) ^ 11 →
      (3 / (2 / delta) ^ 2 < delta ^ 2 ∧
        (10 : ℝ) ^ 10 * (2 / delta) < (3 / 4 : ℝ) / delta ^ 2) ∧
      (12 / (4 / delta) ^ 2 < delta ^ 2 ∧
        (10 : ℝ) ^ 10 * (4 / delta) < (3 / 4 : ℝ) / delta ^ 2)) := by
  refine ⟨?_, ?_, ?_⟩
  · intro C1 C2 delta hC1 hC2 hd
    have hC1Ne : C1 ≠ 0 := ne_of_gt hC1
    have hC2Ne : C2 ≠ 0 := ne_of_gt hC2
    have hdNe : delta ≠ 0 := ne_of_gt hd
    refine ⟨?_, ?_, ?_⟩
    · field_simp [hC1Ne, hdNe]
    · field_simp [hC1Ne, hdNe]
    · field_simp [hC2Ne, hdNe]
  · intro C1 C2 delta K hC1 hC2 hd hK hDel
    have hKC1 : 0 < K * C1 := mul_pos hK hC1
    have hMul : delta * (K * C1) ≤ C2 := (le_div_iff₀ hKC1).mp hDel
    have hdSqPos : 0 < delta ^ 2 := sq_pos_of_pos hd
    have hdNe : delta ≠ 0 := ne_of_gt hd
    have hLhs : K * (C1 / delta) = (delta * (K * C1)) / delta ^ 2 := by
      field_simp [hdNe]
    rw [hLhs]
    exact div_le_div_of_nonneg_right hMul (le_of_lt hdSqPos)
  · intro delta hd hDel
    have hdSqPos : 0 < delta ^ 2 := sq_pos_of_pos hd
    have hdNe : delta ≠ 0 := ne_of_gt hd
    have h1 : 3 / (2 / delta) ^ 2 = (3 / 4 : ℝ) * delta ^ 2 := by field_simp [hdNe]; ring
    have h2 : 12 / (4 / delta) ^ 2 = (3 / 4 : ℝ) * delta ^ 2 := by field_simp [hdNe]; ring
    have hDelMul : delta * (10 : ℝ) ^ 11 ≤ 1 := by
      have h10Pos : (0 : ℝ) < (10 : ℝ) ^ 11 := by positivity
      exact (le_div_iff₀ h10Pos).mp hDel
    refine ⟨⟨?_, ?_⟩, ⟨?_, ?_⟩⟩
    · rw [h1]; linarith
    · have hRewrite : (10 : ℝ) ^ 10 * (2 / delta) = (2 * (10 : ℝ) ^ 10 * delta) / delta ^ 2 := by
        field_simp [hdNe]
      rw [hRewrite]
      apply div_lt_div_of_pos_right _ hdSqPos
      nlinarith
    · rw [h2]; linarith
    · have hRewrite : (10 : ℝ) ^ 10 * (4 / delta) = (4 * (10 : ℝ) ^ 10 * delta) / delta ^ 2 := by
        field_simp [hdNe]
      rw [hRewrite]
      apply div_lt_div_of_pos_right _ hdSqPos
      nlinarith

/-! ## Section 3: Exact Finite-`T` Markov Negative-Correlation Variance & `W(F_4)` Spectral Floor -/

/-- Exact finite-`T` geometric autocorrelation sum `∑_{s, t : Fin T} ρ^{|s - t|}`. -/
def lnclGeoCorrSum (T : ℕ) (ρ : ℝ) : ℝ :=
  ∑ s : Fin T, ∑ t : Fin T, ρ ^ (if s.val ≤ t.val then t.val - s.val else s.val - t.val)

private theorem lncl_tail_geo (T : ℕ) (ρ : ℝ) :
    (1 - ρ) * (∑ s : Fin T, ρ ^ (T - s.val)) = ρ - ρ ^ (T + 1) := by
  induction T with
  | zero =>
    simp
  | succ n ih =>
    have hSplit :
        (∑ s : Fin (n + 1), ρ ^ (n + 1 - s.val)) =
          (∑ s : Fin n, ρ ^ (n - s.val)) * ρ + ρ := by
      rw [Fin.sum_univ_castSucc]
      have hLast : ρ ^ (n + 1 - (Fin.last n).val) = ρ := by
        simp only [Fin.val_last]
        have hOne : n + 1 - n = 1 := by omega
        rw [hOne, pow_one]
      have hBody :
          (∑ s : Fin n, ρ ^ (n + 1 - (s.castSucc).val)) =
            (∑ s : Fin n, ρ ^ (n - s.val)) * ρ := by
        rw [Finset.sum_mul]
        refine Finset.sum_congr rfl fun s _ => ?_
        simp only [Fin.val_castSucc]
        have hExp : n + 1 - s.val = (n - s.val) + 1 := by omega
        rw [hExp, pow_succ]
      rw [hBody, hLast]
    rw [hSplit]
    calc
      (1 - ρ) * ((∑ s : Fin n, ρ ^ (n - s.val)) * ρ + ρ)
          = ((1 - ρ) * ∑ s : Fin n, ρ ^ (n - s.val)) * ρ + (1 - ρ) * ρ := by ring
      _ = (ρ - ρ ^ (n + 1)) * ρ + (1 - ρ) * ρ := by rw [ih]
      _ = ρ - ρ ^ (n + 2) := by simp only [pow_succ]; ring

private theorem lncl_geoCorrSum_succ (T : ℕ) (ρ : ℝ) :
    lnclGeoCorrSum (T + 1) ρ =
      lnclGeoCorrSum T ρ + 2 * (∑ s : Fin T, ρ ^ (T - s.val)) + 1 := by
  unfold lnclGeoCorrSum
  rw [Fin.sum_univ_castSucc]
  have hTop :
      (∑ s : Fin T, ∑ t : Fin (T + 1),
        ρ ^ (if (s.castSucc).val ≤ t.val then t.val - (s.castSucc).val else (s.castSucc).val - t.val)) =
        (∑ s : Fin T, ∑ t : Fin T, ρ ^ (if s.val ≤ t.val then t.val - s.val else s.val - t.val)) +
          ∑ s : Fin T, ρ ^ (T - s.val) := by
    have hEach : ∀ s : Fin T,
        (∑ t : Fin (T + 1),
          ρ ^ (if (s.castSucc).val ≤ t.val then t.val - (s.castSucc).val else (s.castSucc).val - t.val)) =
          (∑ t : Fin T, ρ ^ (if s.val ≤ t.val then t.val - s.val else s.val - t.val)) +
            ρ ^ (T - s.val) := by
      intro s
      rw [Fin.sum_univ_castSucc]
      simp only [Fin.val_castSucc, Fin.val_last]
      have hLe : s.val ≤ T := Nat.le_of_lt s.isLt
      simp [hLe]
    simp_rw [hEach]
    rw [Finset.sum_add_distrib]
  have hBot :
      (∑ t : Fin (T + 1),
        ρ ^ (if (Fin.last T).val ≤ t.val then t.val - (Fin.last T).val else (Fin.last T).val - t.val)) =
        (∑ t : Fin T, ρ ^ (T - t.val)) + 1 := by
    rw [Fin.sum_univ_castSucc]
    have hCorner :
        ρ ^ (if (Fin.last T).val ≤ (Fin.last T).val then (Fin.last T).val - (Fin.last T).val
          else (Fin.last T).val - (Fin.last T).val) = 1 := by
      simp
    rw [hCorner]
    congr 1
    refine Finset.sum_congr rfl fun t _ => ?_
    simp only [Fin.val_castSucc, Fin.val_last]
    have hNotLe : ¬ T ≤ t.val := Nat.not_le_of_gt t.isLt
    simp [hNotLe]
  rw [hTop, hBot]
  ring

private theorem lncl_geoCorrSum_closed (T : ℕ) (ρ : ℝ) :
    (1 - ρ) ^ 2 * lnclGeoCorrSum T ρ = (T : ℝ) * (1 - ρ ^ 2) - 2 * ρ * (1 - ρ ^ T) := by
  induction T with
  | zero =>
    unfold lnclGeoCorrSum
    simp
  | succ n ih =>
    rw [lncl_geoCorrSum_succ]
    calc
      (1 - ρ) ^ 2 * (lnclGeoCorrSum n ρ + 2 * (∑ s : Fin n, ρ ^ (n - s.val)) + 1)
          = (1 - ρ) ^ 2 * lnclGeoCorrSum n ρ +
              2 * (1 - ρ) * ((1 - ρ) * ∑ s : Fin n, ρ ^ (n - s.val)) + (1 - ρ) ^ 2 := by ring
      _ = ((n : ℝ) * (1 - ρ ^ 2) - 2 * ρ * (1 - ρ ^ n)) +
            2 * (1 - ρ) * (ρ - ρ ^ (n + 1)) + (1 - ρ) ^ 2 := by rw [ih, lncl_tail_geo]
      _ = ((n + 1 : ℕ) : ℝ) * (1 - ρ ^ 2) - 2 * ρ * (1 - ρ ^ (n + 1)) := by
            simp only [Nat.cast_add, Nat.cast_one, pow_succ]
            ring

private theorem lncl_pow_bounds_of_unit (ρ : ℝ) (hLo : -1 ≤ ρ) (hHi : ρ ≤ 1) :
    ∀ n : ℕ, -1 ≤ ρ ^ n ∧ ρ ^ n ≤ 1 := by
  intro n
  induction n with
  | zero =>
    simp
  | succ k ih =>
    obtain ⟨hkLo, hkHi⟩ := ih
    rw [pow_succ]
    have h1 : 0 ≤ (1 - ρ ^ k) * (1 - ρ) := mul_nonneg (by linarith) (by linarith)
    have h2 : 0 ≤ (1 + ρ ^ k) * (1 + ρ) := mul_nonneg (by linarith) (by linarith)
    have h3 : 0 ≤ (1 - ρ ^ k) * (1 + ρ) := mul_nonneg (by linarith) (by linarith)
    have h4 : 0 ≤ (1 + ρ ^ k) * (1 - ρ) := mul_nonneg (by linarith) (by linarith)
    constructor <;> linarith

private theorem lncl_frobSq_matTimeAvg_expand {T S : ℕ}
    (M : Fin T → Fin S → Matrix (Fin 4) (Fin 4) ℝ) (hT : 0 < T) (hS : 0 < S) :
    acqbSampleMean (fun ω => acqbFrobSq4 (acqbMatTimeAvg M ω)) =
      (∑ s : Fin T, ∑ t : Fin T,
        acqbSampleMean (fun ω => acqbFrobInner4 (M s ω) (M t ω))) / ((T : ℝ) ^ 2) := by
  have hTNe : (T : ℝ) ≠ 0 := by exact_mod_cast (ne_of_gt hT)
  have hSNe : (S : ℝ) ≠ 0 := by exact_mod_cast (ne_of_gt hS)
  have hExpand : ∀ ω : Fin S,
      acqbFrobSq4 (∑ t : Fin T, M t ω) =
        ∑ s : Fin T, ∑ t : Fin T, acqbFrobInner4 (M s ω) (M t ω) := by
    intro ω
    unfold acqbFrobSq4 acqbFrobInner4
    calc
      ∑ i : Fin 4, ∑ j : Fin 4, ((∑ t : Fin T, M t ω) i j) ^ 2
          = ∑ i : Fin 4, ∑ j : Fin 4, ∑ s : Fin T, ∑ t : Fin T, M s ω i j * M t ω i j := by
            refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
            rw [Matrix.sum_apply, sq, Finset.sum_mul]
            refine Finset.sum_congr rfl fun s _ => ?_
            rw [Finset.mul_sum]
      _ = ∑ i : Fin 4, ∑ s : Fin T, ∑ j : Fin 4, ∑ t : Fin T, M s ω i j * M t ω i j :=
            Finset.sum_congr rfl fun i _ => Finset.sum_comm
      _ = ∑ s : Fin T, ∑ i : Fin 4, ∑ j : Fin 4, ∑ t : Fin T, M s ω i j * M t ω i j :=
            Finset.sum_comm
      _ = ∑ s : Fin T, ∑ i : Fin 4, ∑ t : Fin T, ∑ j : Fin 4, M s ω i j * M t ω i j :=
            Finset.sum_congr rfl fun s _ => Finset.sum_congr rfl fun i _ => Finset.sum_comm
      _ = ∑ s : Fin T, ∑ t : Fin T, ∑ i : Fin 4, ∑ j : Fin 4, M s ω i j * M t ω i j :=
            Finset.sum_congr rfl fun s _ => Finset.sum_comm
  unfold acqbSampleMean acqbMatTimeAvg
  have hPull :
      (∑ ω : Fin S, acqbFrobSq4 ((1 / (T : ℝ)) • ∑ t : Fin T, M t ω)) =
        (∑ s : Fin T, ∑ t : Fin T, ∑ ω : Fin S, acqbFrobInner4 (M s ω) (M t ω)) / ((T : ℝ) ^ 2) := by
    have hScal :
        (∑ ω : Fin S, acqbFrobSq4 ((1 / (T : ℝ)) • ∑ t : Fin T, M t ω)) =
          (∑ ω : Fin S, acqbFrobSq4 (∑ t : Fin T, M t ω)) / ((T : ℝ) ^ 2) := by
      have hStep :
          (∑ ω : Fin S, acqbFrobSq4 ((1 / (T : ℝ)) • ∑ t : Fin T, M t ω)) =
            (1 / (T : ℝ)) ^ 2 * ∑ ω : Fin S, acqbFrobSq4 (∑ t : Fin T, M t ω) := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun ω _ => ?_
        exact lncl_frobSq_smul (1 / (T : ℝ)) (∑ t : Fin T, M t ω)
      rw [hStep]
      ring
    rw [hScal]
    congr 1
    calc
      ∑ ω : Fin S, acqbFrobSq4 (∑ t : Fin T, M t ω)
          = ∑ ω : Fin S, ∑ s : Fin T, ∑ t : Fin T, acqbFrobInner4 (M s ω) (M t ω) :=
            Finset.sum_congr rfl fun ω _ => hExpand ω
      _ = ∑ s : Fin T, ∑ ω : Fin S, ∑ t : Fin T, acqbFrobInner4 (M s ω) (M t ω) := Finset.sum_comm
      _ = ∑ s : Fin T, ∑ t : Fin T, ∑ ω : Fin S, acqbFrobInner4 (M s ω) (M t ω) :=
            Finset.sum_congr rfl fun s _ => Finset.sum_comm
  have hDivS :
      (∑ s : Fin T, ∑ t : Fin T, (∑ ω : Fin S, acqbFrobInner4 (M s ω) (M t ω)) / (S : ℝ)) =
        (∑ s : Fin T, ∑ t : Fin T, ∑ ω : Fin S, acqbFrobInner4 (M s ω) (M t ω)) / (S : ℝ) := by
    rw [div_eq_mul_inv, Finset.sum_mul]
    refine Finset.sum_congr rfl fun s _ => ?_
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl fun t _ => ?_
    rw [div_eq_mul_inv]
  rw [hPull, hDivS]
  field_simp [hTNe, hSNe]

private theorem lncl_triality_sum_zero (t : Fin 3) :
    (∑ g : Fin 12, if g.val / 4 = t.val then acqbFrameTraceless g else 0) = 0 := by
  ext i j
  simp only [Matrix.sum_apply, Matrix.zero_apply]
  have hPt :
      (∑ g : Fin 12, (if g.val / 4 = t.val then acqbFrameTraceless g else 0) i j) =
        ∑ g : Fin 12, if g.val / 4 = t.val then acqbFrameTraceless g i j else 0 := by
    refine Finset.sum_congr rfl fun g _ => ?_
    by_cases h : g.val / 4 = t.val <;> simp [h]
  rw [hPt, lncl_sum_fin12]
  unfold acqbFrameTraceless acqbFrameOuter
  fin_cases t <;> fin_cases i <;> fin_cases j <;>
    simp [acqbFrameVec] <;>
    norm_num

private theorem lncl_markov_quad_eigenvalue (p_same p_orth p_cross : ℝ) (f : Fin 12) :
    p_same • acqbFrameTraceless f +
      p_orth • (∑ g : Fin 12, if g ≠ f ∧ g.val / 4 = f.val / 4 then acqbFrameTraceless g else 0) +
      p_cross • (∑ g : Fin 12, if g.val / 4 ≠ f.val / 4 then acqbFrameTraceless g else 0) =
      (p_same - p_orth) • acqbFrameTraceless f := by
  have hTriF : (∑ g : Fin 12, if g.val / 4 = f.val / 4 then acqbFrameTraceless g else 0) = 0 :=
    lncl_triality_sum_zero ⟨f.val / 4, by omega⟩
  have hOrth :
      (∑ g : Fin 12, if g ≠ f ∧ g.val / 4 = f.val / 4 then acqbFrameTraceless g else 0) =
        -acqbFrameTraceless f := by
    have hSplit :
        (∑ g : Fin 12, if g.val / 4 = f.val / 4 then acqbFrameTraceless g else 0) =
          acqbFrameTraceless f +
            ∑ g : Fin 12, if g ≠ f ∧ g.val / 4 = f.val / 4 then acqbFrameTraceless g else 0 := by
      have hAdd :
          (∑ g : Fin 12, if g.val / 4 = f.val / 4 then acqbFrameTraceless g else 0) =
            (∑ g : Fin 12, if g = f then acqbFrameTraceless g else 0) +
              ∑ g : Fin 12, if g ≠ f ∧ g.val / 4 = f.val / 4 then acqbFrameTraceless g else 0 := by
        rw [← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun g _ => ?_
        by_cases hgf : g = f
        · subst hgf; simp
        · simp [hgf]
      rw [hAdd]
      congr 1
      rw [Finset.sum_eq_single f]
      · simp
      · intro g _ hne; simp [hne]
      · intro hAbs; exact absurd (Finset.mem_univ f) hAbs
    rw [hTriF] at hSplit
    ext i j
    have hEntry := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℝ => M i j) hSplit
    simp only [Matrix.zero_apply, Matrix.add_apply, Matrix.neg_apply] at hEntry ⊢
    linarith
  have hCross :
      (∑ g : Fin 12, if g.val / 4 ≠ f.val / 4 then acqbFrameTraceless g else 0) = 0 := by
    have hTot :
        (∑ g : Fin 12, acqbFrameTraceless g) =
          (∑ g : Fin 12, if g.val / 4 = f.val / 4 then acqbFrameTraceless g else 0) +
            ∑ g : Fin 12, if g.val / 4 ≠ f.val / 4 then acqbFrameTraceless g else 0 := by
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun g _ => ?_
      by_cases hq : g.val / 4 = f.val / 4 <;> simp [hq]
    rw [lncl_sum_frameTraceless_zero, hTriF, zero_add] at hTot
    exact hTot.symm
  rw [hOrth, hCross]
  ext i j
  simp only [Matrix.add_apply, Matrix.smul_apply, Matrix.neg_apply, Matrix.zero_apply, smul_eq_mul]
  ring

/-- Headline Theorem 3 (Exact Markov Negative-Correlation Variance Law and `W(F_4)` Spectral Floor):
    1. Exact all-`T` geometric-autocorrelation variance formula for any `4 x 4` matrix process with
       lag covariance `v * ρ^{|s - t|}` (`ρ ≠ 1`, `T >= 1`):
       `E[||avg_T||_F^2] = ((1 + ρ) / (1 - ρ)) * (v / T) - (2 ρ (1 - ρ^T)) / ((1 - ρ)^2 T^2) * v`.
    2. Strict variance reduction for `-1 < ρ < 0` (`0 < (1 + ρ) / (1 - ρ) < 1`) and strict blowup
       for sticky positive correlation `0 < ρ < 1` (`1 < (1 + ρ) / (1 - ρ)`, hitting `41 / 9 > 4`
       at `ρ = 64 / 100`).
    3. Exact `W(F_4)` triality-symmetric 1-step Markov operator action on `Q_f`: every valid
       transition `(p_same, p_orth, p_cross)` acts with exact eigenvalue `ρ = p_same - p_orth`,
       forcing `ρ >= -1 / 3` and 1-step variance reduction floor `(1 + ρ) / (1 - ρ) >= 1 / 2`.
    4. Non-asymptotic all-`T` persistence of `O(T^{-1/2})` scaling: for EVERY fixed `-1 < ρ <= 0`,
       `v > 0`, and EVERY `T >= 1`, `E[||avg_T||_F^2] >= ((1 + ρ) / (1 - ρ)) * (v / T)`
       unconditionally, forcing `T >= ((1 + ρ) / (1 - ρ)) * v / eps^2`. -/
theorem thm_lncl_markov_negative_correlation_variance :
    (∀ {T S : ℕ} (M : Fin T → Fin S → Matrix (Fin 4) (Fin 4) ℝ) (v ρ : ℝ),
      0 < T → 0 < S → ρ ≠ 1 →
      (∀ s t : Fin T,
        acqbSampleMean (fun ω => acqbFrobInner4 (M s ω) (M t ω)) =
          v * ρ ^ (if s.val ≤ t.val then t.val - s.val else s.val - t.val)) →
      acqbSampleMean (fun ω => acqbFrobSq4 (acqbMatTimeAvg M ω)) =
        ((1 + ρ) / (1 - ρ)) * (v / (T : ℝ)) -
          ((2 * ρ * (1 - ρ ^ T)) / ((1 - ρ) ^ 2 * (T : ℝ) ^ 2)) * v) ∧
    ((∀ ρ : ℝ, -1 < ρ → ρ < 0 → 0 < (1 + ρ) / (1 - ρ) ∧ (1 + ρ) / (1 - ρ) < 1) ∧
      (∀ ρ : ℝ, 0 < ρ → ρ < 1 → 1 < (1 + ρ) / (1 - ρ)) ∧
      ((1 + (64 / 100 : ℝ)) / (1 - (64 / 100 : ℝ)) = 41 / 9 ∧ (4 : ℝ) < 41 / 9)) ∧
    (∀ (p_same p_orth p_cross : ℝ),
      0 ≤ p_same → 0 ≤ p_orth → 0 ≤ p_cross →
      p_same + 3 * p_orth + 8 * p_cross = 1 →
      (∀ f : Fin 12,
        p_same • acqbFrameTraceless f +
          p_orth • (∑ g : Fin 12, if g ≠ f ∧ g.val / 4 = f.val / 4 then acqbFrameTraceless g else 0) +
          p_cross • (∑ g : Fin 12, if g.val / 4 ≠ f.val / 4 then acqbFrameTraceless g else 0) =
          (p_same - p_orth) • acqbFrameTraceless f) ∧
      -(1 / 3 : ℝ) ≤ p_same - p_orth ∧
      (p_same - p_orth < 1 → (1 / 2 : ℝ) ≤ (1 + (p_same - p_orth)) / (1 - (p_same - p_orth)))) ∧
    (∀ (T : ℕ) (v ρ eps : ℝ),
      0 < T → 0 < v → -1 < ρ → ρ ≤ 0 → 0 < eps →
      ((1 + ρ) / (1 - ρ)) * (v / (T : ℝ)) ≤ v * lnclGeoCorrSum T ρ / ((T : ℝ) ^ 2) ∧
      (v * lnclGeoCorrSum T ρ / ((T : ℝ) ^ 2) ≤ eps ^ 2 →
        ((1 + ρ) / (1 - ρ)) * (v / eps ^ 2) ≤ (T : ℝ))) := by
  refine ⟨?_, ⟨?_, ?_, ?_⟩, ?_, ?_⟩
  · intro T S M v ρ hT hS hRhoNe hCov
    rw [lncl_frobSq_matTimeAvg_expand M hT hS]
    have hSum :
        (∑ s : Fin T, ∑ t : Fin T, acqbSampleMean (fun ω => acqbFrobInner4 (M s ω) (M t ω))) =
          v * lnclGeoCorrSum T ρ := by
      unfold lnclGeoCorrSum
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun s _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun t _ => hCov s t
    rw [hSum]
    have hOneM : (1 - ρ) ≠ 0 := sub_ne_zero.mpr (Ne.symm hRhoNe)
    have hTNe : (T : ℝ) ≠ 0 := by exact_mod_cast (ne_of_gt hT)
    have hClosed := lncl_geoCorrSum_closed T ρ
    have hGeoEq :
        lnclGeoCorrSum T ρ =
          ((T : ℝ) * (1 - ρ ^ 2) - 2 * ρ * (1 - ρ ^ T)) / (1 - ρ) ^ 2 := by
      have hSqNe : (1 - ρ) ^ 2 ≠ 0 := pow_ne_zero 2 hOneM
      rw [eq_div_iff hSqNe, mul_comm]
      exact hClosed
    rw [hGeoEq]
    field_simp [hOneM, hTNe]
    ring
  · intro ρ hLo hHi
    have hDenPos : 0 < 1 - ρ := by linarith
    constructor
    · exact div_pos (by linarith) hDenPos
    · rw [div_lt_one hDenPos]; linarith
  · intro ρ hLo hHi
    have hDenPos : 0 < 1 - ρ := by linarith
    rw [one_lt_div hDenPos]; linarith
  · constructor <;> norm_num
  · intro p_same p_orth p_cross hPs hPo hPc hSum
    have hFloor : -(1 / 3 : ℝ) ≤ p_same - p_orth := by linarith
    refine ⟨lncl_markov_quad_eigenvalue p_same p_orth p_cross, hFloor, ?_⟩
    intro hLt1
    have hDenPos : 0 < 1 - (p_same - p_orth) := by linarith
    rw [le_div_iff₀ hDenPos]
    linarith
  · intro T v ρ eps hT hv hLo hHi heps
    have hOneMPos : 0 < 1 - ρ := by linarith
    have hOneMNe : (1 - ρ) ≠ 0 := ne_of_gt hOneMPos
    have hTPos : (0 : ℝ) < (T : ℝ) := by exact_mod_cast hT
    have hTNe : (T : ℝ) ≠ 0 := ne_of_gt hTPos
    have hClosed := lncl_geoCorrSum_closed T ρ
    have hGeoEq :
        v * lnclGeoCorrSum T ρ / ((T : ℝ) ^ 2) =
          ((1 + ρ) / (1 - ρ)) * (v / (T : ℝ)) -
            ((2 * ρ * (1 - ρ ^ T)) / ((1 - ρ) ^ 2 * (T : ℝ) ^ 2)) * v := by
      have hSqNe : (1 - ρ) ^ 2 ≠ 0 := pow_ne_zero 2 hOneMNe
      have hG : lnclGeoCorrSum T ρ =
          ((T : ℝ) * (1 - ρ ^ 2) - 2 * ρ * (1 - ρ ^ T)) / (1 - ρ) ^ 2 := by
        rw [eq_div_iff hSqNe, mul_comm]
        exact hClosed
      rw [hG]
      field_simp [hOneMNe, hTNe]
      ring
    have hPowLe : ρ ^ T ≤ 1 := (lncl_pow_bounds_of_unit ρ (le_of_lt hLo) (by linarith) T).2
    have hTermNonpos :
        ((2 * ρ * (1 - ρ ^ T)) / ((1 - ρ) ^ 2 * (T : ℝ) ^ 2)) * v ≤ 0 := by
      have hNum : 2 * ρ * (1 - ρ ^ T) ≤ 0 :=
        mul_nonpos_of_nonpos_of_nonneg (by linarith) (by linarith)
      have hDen : 0 < (1 - ρ) ^ 2 * (T : ℝ) ^ 2 := mul_pos (sq_pos_of_pos hOneMPos) (sq_pos_of_pos hTPos)
      have hDiv : (2 * ρ * (1 - ρ ^ T)) / ((1 - ρ) ^ 2 * (T : ℝ) ^ 2) ≤ 0 :=
        div_nonpos_of_nonpos_of_nonneg hNum (le_of_lt hDen)
      exact mul_nonpos_of_nonpos_of_nonneg hDiv (le_of_lt hv)
    have hLower : ((1 + ρ) / (1 - ρ)) * (v / (T : ℝ)) ≤ v * lnclGeoCorrSum T ρ / ((T : ℝ) ^ 2) := by
      rw [hGeoEq]
      linarith
    refine ⟨hLower, ?_⟩
    intro hCeil
    have hTrans : ((1 + ρ) / (1 - ρ)) * (v / (T : ℝ)) ≤ eps ^ 2 := le_trans hLower hCeil
    have hEpsSqPos : 0 < eps ^ 2 := sq_pos_of_pos heps
    have hRewrite : (((1 + ρ) / (1 - ρ)) * v) / (T : ℝ) ≤ eps ^ 2 := by
      have hEq : ((1 + ρ) / (1 - ρ)) * (v / (T : ℝ)) = (((1 + ρ) / (1 - ρ)) * v) / (T : ℝ) := by ring
      linarith
    have hMul : ((1 + ρ) / (1 - ρ)) * v ≤ eps ^ 2 * (T : ℝ) := (div_le_iff₀ hTPos).mp hRewrite
    have hGoalEq : ((1 + ρ) / (1 - ρ)) * (v / eps ^ 2) = (((1 + ρ) / (1 - ρ)) * v) / eps ^ 2 := by ring
    rw [hGoalEq, div_le_iff₀ hEpsSqPos]
    linarith

/-! ## Section 4: Static Local Rate-Bias Floor Theorem (Unerasable by `O(1/T)` Cancellation) -/

/-- Static local rate-biased 12-frame distribution `w_0 = 1/12 + eps`, `w_{f>0} = 1/12 - eps/11`. -/
noncomputable def lnclBiasedWeights (eps : ℝ) (f : Fin 12) : ℝ :=
  if f.val = 0 then 1 / 12 + eps else 1 / 12 - eps / 11

private theorem lncl_frobSq_add_lower (A R : Matrix (Fin 4) (Fin 4) ℝ) :
    (1 / 2 : ℝ) * acqbFrobSq4 A - acqbFrobSq4 R ≤ acqbFrobSq4 (A + R) := by
  unfold acqbFrobSq4
  have hPt : ∀ i j : Fin 4,
      (1 / 2 : ℝ) * (A i j) ^ 2 - (R i j) ^ 2 ≤ ((A + R) i j) ^ 2 := by
    intro i j
    have hId :
        ((A + R) i j) ^ 2 - ((1 / 2 : ℝ) * (A i j) ^ 2 - (R i j) ^ 2) =
          (1 / 2 : ℝ) * (A i j + 2 * R i j) ^ 2 := by
      rw [Matrix.add_apply]
      ring
    have hSq : 0 ≤ (1 / 2 : ℝ) * (A i j + 2 * R i j) ^ 2 := by positivity
    linarith
  calc
    (1 / 2 : ℝ) * (∑ i : Fin 4, ∑ j : Fin 4, (A i j) ^ 2) -
        ∑ i : Fin 4, ∑ j : Fin 4, (R i j) ^ 2
        = ∑ i : Fin 4, ∑ j : Fin 4, ((1 / 2 : ℝ) * (A i j) ^ 2 - (R i j) ^ 2) := by
          rw [Finset.mul_sum, ← Finset.sum_sub_distrib]
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [Finset.mul_sum, ← Finset.sum_sub_distrib]
    _ ≤ ∑ i : Fin 4, ∑ j : Fin 4, ((A + R) i j) ^ 2 :=
          Finset.sum_le_sum fun i _ => Finset.sum_le_sum fun j _ => hPt i j

private theorem lncl_biased_traceless_diag (eps : ℝ) :
    acqbTracelessTensor (lnclBiasedWeights eps) =
      Matrix.diagonal ![(9 / 11 : ℝ) * eps, -(3 / 11 : ℝ) * eps,
        -(3 / 11 : ℝ) * eps, -(3 / 11 : ℝ) * eps] := by
  ext i j
  have hZero := congrArg (fun M : Matrix (Fin 4) (Fin 4) ℝ => M i j) lncl_sum_frameTraceless_zero
  simp only [Matrix.sum_apply, Matrix.zero_apply] at hZero
  have hEntry :
      acqbTracelessTensor (lnclBiasedWeights eps) i j =
        ((12 / 11 : ℝ) * eps) * acqbFrameTraceless 0 i j := by
    unfold acqbTracelessTensor
    simp only [Matrix.sum_apply, Matrix.smul_apply, smul_eq_mul]
    have hPoint : ∀ f : Fin 12,
        lnclBiasedWeights eps f * acqbFrameTraceless f i j =
          (1 / 12 - eps / 11 : ℝ) * acqbFrameTraceless f i j +
            (if f = 0 then ((12 / 11 : ℝ) * eps) * acqbFrameTraceless f i j else 0) := by
      intro f
      unfold lnclBiasedWeights
      by_cases hf : f = 0
      · subst hf
        simp only [Fin.val_zero, ↓reduceIte]
        ring
      · have hValNe : f.val ≠ 0 := fun h => hf (Fin.ext h)
        simp only [hf, hValNe, ↓reduceIte, add_zero]
    simp_rw [hPoint]
    rw [Finset.sum_add_distrib, ← Finset.mul_sum, hZero, mul_zero, zero_add]
    rw [Finset.sum_eq_single (0 : Fin 12)]
    · simp only [↓reduceIte]
    · intro f _ hne
      simp only [hne, ↓reduceIte]
    · intro hAbs
      exact absurd (Finset.mem_univ (0 : Fin 12)) hAbs
  rw [hEntry]
  simp only [acqbFrameTraceless, acqbFrameOuter, Matrix.sub_apply, Matrix.of_apply,
    Matrix.smul_apply, Matrix.diagonal_apply, smul_eq_mul]
  fin_cases i <;> fin_cases j <;> simp [acqbFrameVec] <;> ring

/-- Headline Theorem 4 (Static Local Rate-Bias Floor):
    1. The static rate-biased distribution `lnclBiasedWeights eps` sums to `1`, produces the exact
       diagonal traceless `4 x 4` tensor
       `Matrix.diagonal ![(9 / 11) * eps, -(3 / 11) * eps, -(3 / 11) * eps, -(3 / 11) * eps]`
       with exact eigenvalue spread `(9 / 11) * eps - (-(3 / 11) * eps) = (12 / 11) * eps`
       (`|(12 / 11) * eps| = (12 / 11) * |eps|`), and has exact traceless `4 x 4` Frobenius norm
       squared `(108 / 121) * eps^2` for every `eps : ℝ`.
    2. General lower bound: for ANY weight distribution `w : Fin 12 -> ℝ`, every triality-axis
       imbalance `(w_{4t+a} - p_t / 4)^2` lower-bounds `acqbFrobSq4 (acqbTracelessTensor w)`.
    3. Impossibility of erasing static bias by temporal averaging: for ANY static bias tensor `A`
       (`acqbFrobSq4 A >= B^2`, `B > 0`) and ANY `O(1/T)` decaying remainder `R` (`acqbFrobSq4 R <= (C/T)^2`),
       for EVERY horizon `T` with `2 * C <= B * T`, `acqbFrobSq4 (A + R) >= (1 / 4) * B^2 > 0`.
       In particular, for `lnclBiasedWeights eps` (`eps != 0`) and any remainder `acqbFrobSq4 R <= (27/121) eps^2`,
       `acqbFrobSq4 (acqbTracelessTensor (lnclBiasedWeights eps) + R) >= (27 / 121) * eps^2 > 0`. -/
theorem thm_lncl_static_rate_bias_floor :
    (∀ eps : ℝ,
      (∑ f : Fin 12, lnclBiasedWeights eps f) = 1 ∧
      acqbTracelessTensor (lnclBiasedWeights eps) =
        Matrix.diagonal ![(9 / 11 : ℝ) * eps, -(3 / 11 : ℝ) * eps,
          -(3 / 11 : ℝ) * eps, -(3 / 11 : ℝ) * eps] ∧
      (9 / 11 : ℝ) * eps - (-(3 / 11 : ℝ) * eps) = (12 / 11 : ℝ) * eps ∧
      |(12 / 11 : ℝ) * eps| = (12 / 11 : ℝ) * |eps| ∧
      acqbFrobSq4 (acqbTracelessTensor (lnclBiasedWeights eps)) = (108 / 121 : ℝ) * eps ^ 2) ∧
    (∀ (w : Fin 12 → ℝ) (t : Fin 3) (a : Fin 4),
      (w ⟨4 * t.val + a.val, by omega⟩ - acqbTriWeight w t / 4) ^ 2 ≤
        acqbFrobSq4 (acqbTracelessTensor w)) ∧
    (∀ (A R : Matrix (Fin 4) (Fin 4) ℝ) (B C T : ℝ),
      0 < B → 0 ≤ C → 0 < T →
      B ^ 2 ≤ acqbFrobSq4 A →
      acqbFrobSq4 R ≤ (C / T) ^ 2 →
      2 * C ≤ B * T →
      (1 / 4 : ℝ) * B ^ 2 ≤ acqbFrobSq4 (A + R)) ∧
    (∀ (eps : ℝ) (R : Matrix (Fin 4) (Fin 4) ℝ),
      acqbFrobSq4 R ≤ (27 / 121 : ℝ) * eps ^ 2 →
      (27 / 121 : ℝ) * eps ^ 2 ≤
        acqbFrobSq4 (acqbTracelessTensor (lnclBiasedWeights eps) + R)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro eps
    refine ⟨?_, lncl_biased_traceless_diag eps, ?_, ?_, ?_⟩
    · rw [lncl_sum_fin12]
      unfold lnclBiasedWeights
      simp
      ring
    · ring
    · rw [abs_mul, abs_of_pos (by norm_num : (0 : ℝ) < 12 / 11)]
    · rw [thm_acqb_balanced_permutation_epoch_zero_imbalance.2.2.1 (lnclBiasedWeights eps)]
      unfold acqbTriWeight lnclBiasedWeights
      simp [Fin.sum_univ_three, Fin.sum_univ_four]
      ring
  · intro w t a
    rw [thm_acqb_balanced_permutation_epoch_zero_imbalance.2.2.1 w]
    have hInner :
        (w ⟨4 * t.val + a.val, by omega⟩ - acqbTriWeight w t / 4) ^ 2 ≤
          ∑ a' : Fin 4, (w ⟨4 * t.val + a'.val, by omega⟩ - acqbTriWeight w t / 4) ^ 2 :=
      Finset.single_le_sum
        (f := fun a' : Fin 4 => (w ⟨4 * t.val + a'.val, by omega⟩ - acqbTriWeight w t / 4) ^ 2)
        (fun a' _ => sq_nonneg _)
        (Finset.mem_univ a)
    have hOuter :
        (∑ a' : Fin 4, (w ⟨4 * t.val + a'.val, by omega⟩ - acqbTriWeight w t / 4) ^ 2) ≤
          ∑ t' : Fin 3, ∑ a' : Fin 4,
            (w ⟨4 * t'.val + a'.val, by omega⟩ - acqbTriWeight w t' / 4) ^ 2 :=
      Finset.single_le_sum
        (f := fun t' : Fin 3 =>
          ∑ a' : Fin 4, (w ⟨4 * t'.val + a'.val, by omega⟩ - acqbTriWeight w t' / 4) ^ 2)
        (fun t' _ => Finset.sum_nonneg fun a' _ => sq_nonneg _)
        (Finset.mem_univ t)
    exact le_trans hInner hOuter
  · intro A R B C T hB hC hT hA hR hLarge
    have hLower := lncl_frobSq_add_lower A R
    have hCdiv : C / T ≤ B / 2 := by
      rw [div_le_iff₀ hT]
      linarith
    have hCnn : 0 ≤ C / T := div_nonneg hC (le_of_lt hT)
    have hRSq : (C / T) ^ 2 ≤ (1 / 4 : ℝ) * B ^ 2 := by nlinarith
    linarith
  · intro eps R hR
    have hLower := lncl_frobSq_add_lower (acqbTracelessTensor (lnclBiasedWeights eps)) R
    have hExact :
        acqbFrobSq4 (acqbTracelessTensor (lnclBiasedWeights eps)) = (108 / 121 : ℝ) * eps ^ 2 := by
      rw [thm_acqb_balanced_permutation_epoch_zero_imbalance.2.2.1 (lnclBiasedWeights eps)]
      unfold acqbTriWeight lnclBiasedWeights
      simp [Fin.sum_univ_three, Fin.sum_univ_four]
      ring
    linarith

/-! ## Section 5: Multi-Dock Spatial Variance Reduction & Spacelike Local-Urn Microcausality -/

/-- Spatial average of `M` dock-local `4 x 4` traceless tensor observables. -/
noncomputable def lnclSpatialAvg {M S : ℕ}
    (D : Fin M → Fin S → Matrix (Fin 4) (Fin 4) ℝ) (ω : Fin S) : Matrix (Fin 4) (Fin 4) ℝ :=
  (1 / (M : ℝ)) • (∑ m : Fin M, D m ω)

/-- Multi-dock inhomogeneous local-schedule QCA evolution: at step `k`, every dock `y` advances
    under its own independent local frame `sched k y : Fin 12`. -/
def lnclLocalSchedApply {V α : Type*} (G : (V → Fin 12) → (V → α) → (V → α))
    (sched : ℕ → V → Fin 12) : ℕ → (V → α) → (V → α)
  | 0, ψ => ψ
  | t + 1, ψ => G (sched t) (lnclLocalSchedApply G sched t ψ)

/-- Concrete 1D nearest-neighbor 2-component QCA over `ℤ` with `Vibe.Ninth` amplitudes and
    strictly site-local frame coins `acqbNinthPhase (f_cfg y)` (zero global clock). -/
def lnclLocalNinthQcaStep (f_cfg : ℤ → Fin 12) (ψ : ℤ → Fin 2 → Vibe.Ninth) (y : ℤ) :
    Fin 2 → Vibe.Ninth
  | ⟨0, _⟩ =>
      Vibe.Ninth.mul (acqbNinthPhase (f_cfg y))
        (Vibe.Ninth.add (ψ (y - 1) 0) (Vibe.Ninth.mul Vibe.Ninth.omega (ψ (y - 1) 1)))
  | ⟨1, _⟩ =>
      Vibe.Ninth.mul (Vibe.Ninth.conj (acqbNinthPhase (f_cfg y)))
        (Vibe.Ninth.sub (ψ (y + 1) 0) (Vibe.Ninth.mul Vibe.Ninth.omega (ψ (y + 1) 1)))

private theorem lncl_spacelike_no_signaling {V α : Type*} (d : V → V → ℕ)
    (hRefl : ∀ x : V, d x x = 0)
    (hTri : ∀ a b c : V, d a c ≤ d a b + d b c)
    (G : (V → Fin 12) → (V → α) → (V → α))
    (hLocal : ∀ (f₁ f₂ : V → Fin 12) (φ₁ φ₂ : V → α) (y : V),
      f₁ y = f₂ y → (∀ z : V, d z y ≤ 1 → φ₁ z = φ₂ z) → G f₁ φ₁ y = G f₂ φ₂ y)
    (sched₁ sched₂ : ℕ → V → Fin 12) (ψ₁ ψ₂ : V → α) (t : ℕ) :
    ∀ y : V,
      (∀ k : ℕ, k < t → ∀ z : V, d z y + (k + 1) ≤ t → sched₁ k z = sched₂ k z) →
      (∀ z : V, d z y ≤ t → ψ₁ z = ψ₂ z) →
      lnclLocalSchedApply G sched₁ t ψ₁ y = lnclLocalSchedApply G sched₂ t ψ₂ y := by
  induction t with
  | zero =>
    intro y _ hInit
    exact hInit y (by rw [hRefl])
  | succ n ih =>
    intro y hSched hInit
    simp only [lnclLocalSchedApply]
    apply hLocal
    · exact hSched n (Nat.lt_succ_self n) y (by rw [hRefl]; omega)
    · intro z hzy
      apply ih z
      · intro k hk w hw
        have hTriStep := hTri w z y
        exact hSched k (Nat.lt_succ_of_lt hk) w (by omega)
      · intro w hw
        have hTriStep := hTri w z y
        exact hInit w (by omega)

private theorem lncl_localNinthQcaStep_local (f₁ f₂ : ℤ → Fin 12)
    (φ₁ φ₂ : ℤ → Fin 2 → Vibe.Ninth) (y : ℤ)
    (hf : f₁ y = f₂ y) (hBall : ∀ z : ℤ, acqbIntDist z y ≤ 1 → φ₁ z = φ₂ z) :
    lnclLocalNinthQcaStep f₁ φ₁ y = lnclLocalNinthQcaStep f₂ φ₂ y := by
  have hL : φ₁ (y - 1) = φ₂ (y - 1) := hBall (y - 1) (by unfold acqbIntDist; omega)
  have hR : φ₁ (y + 1) = φ₂ (y + 1) := hBall (y + 1) (by unfold acqbIntDist; omega)
  funext c
  fin_cases c
  · change Vibe.Ninth.mul (acqbNinthPhase (f₁ y))
      (Vibe.Ninth.add (φ₁ (y - 1) 0) (Vibe.Ninth.mul Vibe.Ninth.omega (φ₁ (y - 1) 1))) =
      Vibe.Ninth.mul (acqbNinthPhase (f₂ y))
        (Vibe.Ninth.add (φ₂ (y - 1) 0) (Vibe.Ninth.mul Vibe.Ninth.omega (φ₂ (y - 1) 1)))
    rw [hf, hL]
  · change Vibe.Ninth.mul (Vibe.Ninth.conj (acqbNinthPhase (f₁ y)))
      (Vibe.Ninth.sub (φ₁ (y + 1) 0) (Vibe.Ninth.mul Vibe.Ninth.omega (φ₁ (y + 1) 1))) =
      Vibe.Ninth.mul (Vibe.Ninth.conj (acqbNinthPhase (f₂ y)))
        (Vibe.Ninth.sub (φ₂ (y + 1) 0) (Vibe.Ninth.mul Vibe.Ninth.omega (φ₂ (y + 1) 1)))
    rw [hf, hR]

private theorem lncl_localNinthQcaStep_zero (f_cfg : ℤ → Fin 12) (y : ℤ) :
    lnclLocalNinthQcaStep f_cfg (fun _ => 0) y = 0 := by
  funext c
  fin_cases c
  · change Vibe.Ninth.mul (acqbNinthPhase (f_cfg y))
      (Vibe.Ninth.add Vibe.Ninth.zero (Vibe.Ninth.mul Vibe.Ninth.omega Vibe.Ninth.zero)) =
      Vibe.Ninth.zero
    change acqbNinthPhase (f_cfg y) * (0 + Vibe.Ninth.omega * 0) = 0
    ring
  · change Vibe.Ninth.mul (Vibe.Ninth.conj (acqbNinthPhase (f_cfg y)))
      (Vibe.Ninth.sub Vibe.Ninth.zero (Vibe.Ninth.mul Vibe.Ninth.omega Vibe.Ninth.zero)) =
      Vibe.Ninth.zero
    change Vibe.Ninth.conj (acqbNinthPhase (f_cfg y)) * (0 - Vibe.Ninth.omega * 0) = 0
    ring

private theorem lncl_localNinthQcaApply_zero (sched : ℕ → ℤ → Fin 12) (t : ℕ) :
    lnclLocalSchedApply lnclLocalNinthQcaStep sched t (fun _ => 0) = fun _ => 0 := by
  induction t with
  | zero => rfl
  | succ n ih =>
    funext y
    simp only [lnclLocalSchedApply, ih]
    exact lncl_localNinthQcaStep_zero (sched n) y

/-- Headline Theorem 5 (Exact Multi-Dock Spatial Variance Reduction & Local-Urn Microcausality):
    1. Across `M >= 1` pairwise Frobenius-orthogonal spacelike docks each having second moment
       `v_dock`, spatial averaging cuts variance identically to `v_dock / M`, and combined with each
       dock's `3 / T^2` local-urn ceiling, spacetime-averaged Frobenius variance obeys `<= 3 / (M T^2)`.
    2. Exact spacelike no-signaling for inhomogeneous multi-dock local urns on ANY metric graph
       `(V, d)` (`d x x = 0`, triangle inequality): changing any dock's local urn permutation or
       initial field outside the backward light cone `{z : d z y + (k + 1) <= t}` has ZERO effect
       on site `y` at time `t`.
    3. Concrete instantiation on the 1D nearest-neighbor `Vibe.Ninth` multi-dock local-urn QCA
       `lnclLocalNinthQcaStep`: proves BOTH exact spacelike schedule-independence AND strict
       causal-diamond zero support outside radius `R + t` under arbitrary site-local urn schedules. -/
theorem thm_lncl_multidock_causal_independence_and_variance :
    (∀ {M S : ℕ} (D : Fin M → Fin S → Matrix (Fin 4) (Fin 4) ℝ) (v_dock T : ℝ),
      0 < M → 0 < S → 0 < T →
      (∀ m₁ m₂ : Fin M, m₁ ≠ m₂ → ∑ ω : Fin S, acqbFrobInner4 (D m₁ ω) (D m₂ ω) = 0) →
      (∀ m : Fin M, acqbSampleMean (fun ω => acqbFrobSq4 (D m ω)) = v_dock) →
      acqbSampleMean (fun ω => acqbFrobSq4 (lnclSpatialAvg D ω)) = v_dock / (M : ℝ) ∧
      (v_dock ≤ 3 / T ^ 2 →
        acqbSampleMean (fun ω => acqbFrobSq4 (lnclSpatialAvg D ω)) ≤ 3 / ((M : ℝ) * T ^ 2))) ∧
    (∀ {V α : Type*} (d : V → V → ℕ),
      (∀ x : V, d x x = 0) →
      (∀ a b c : V, d a c ≤ d a b + d b c) →
      ∀ (G : (V → Fin 12) → (V → α) → (V → α)),
      (∀ (f₁ f₂ : V → Fin 12) (φ₁ φ₂ : V → α) (y : V),
        f₁ y = f₂ y → (∀ z : V, d z y ≤ 1 → φ₁ z = φ₂ z) → G f₁ φ₁ y = G f₂ φ₂ y) →
      ∀ (sched₁ sched₂ : ℕ → V → Fin 12) (ψ₁ ψ₂ : V → α) (t : ℕ) (y : V),
        (∀ k : ℕ, k < t → ∀ z : V, d z y + (k + 1) ≤ t → sched₁ k z = sched₂ k z) →
        (∀ z : V, d z y ≤ t → ψ₁ z = ψ₂ z) →
        lnclLocalSchedApply G sched₁ t ψ₁ y = lnclLocalSchedApply G sched₂ t ψ₂ y) ∧
    (∀ (sched₁ sched₂ : ℕ → ℤ → Fin 12) (ψ₁ ψ₂ : ℤ → Fin 2 → Vibe.Ninth) (t : ℕ) (y : ℤ),
      (∀ k : ℕ, k < t → ∀ z : ℤ, acqbIntDist z y + (k + 1) ≤ t → sched₁ k z = sched₂ k z) →
      (∀ z : ℤ, acqbIntDist z y ≤ t → ψ₁ z = ψ₂ z) →
      lnclLocalSchedApply lnclLocalNinthQcaStep sched₁ t ψ₁ y =
        lnclLocalSchedApply lnclLocalNinthQcaStep sched₂ t ψ₂ y) ∧
    (∀ (sched : ℕ → ℤ → Fin 12) (x0 : ℤ) (R t : ℕ) (ψ : ℤ → Fin 2 → Vibe.Ninth),
      (∀ y : ℤ, R < acqbIntDist x0 y → ψ y = 0) →
      ∀ y : ℤ, R + t < acqbIntDist x0 y →
        lnclLocalSchedApply lnclLocalNinthQcaStep sched t ψ y = 0) := by
  have hIntRefl : ∀ x : ℤ, acqbIntDist x x = 0 := fun x => by unfold acqbIntDist; omega
  have hIntTri : ∀ a b c : ℤ, acqbIntDist a c ≤ acqbIntDist a b + acqbIntDist b c :=
    fun a b c => by unfold acqbIntDist; omega
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro M S D v_dock T hM hS hT hOrth hVar
    have hAvgEq : lnclSpatialAvg D = acqbMatTimeAvg D := rfl
    have hExact : acqbSampleMean (fun ω => acqbFrobSq4 (lnclSpatialAvg D ω)) = v_dock / (M : ℝ) := by
      rw [hAvgEq]
      exact thm_acqb_iid_martingale_variance_and_crab_horizon.2.2.1 D v_dock hM hS hOrth hVar
    refine ⟨hExact, ?_⟩
    intro hUrn
    rw [hExact]
    have hMPos : (0 : ℝ) < (M : ℝ) := by exact_mod_cast hM
    have hDiv := div_le_div_of_nonneg_right hUrn (le_of_lt hMPos)
    have hEq : (3 / T ^ 2) / (M : ℝ) = 3 / ((M : ℝ) * T ^ 2) := by
      have hMNe : (M : ℝ) ≠ 0 := ne_of_gt hMPos
      have hTNe : T ≠ 0 := ne_of_gt hT
      field_simp [hMNe, hTNe]
    linarith
  · intro V α d hRefl hTri G hLocal sched₁ sched₂ ψ₁ ψ₂ t y hSched hInit
    exact lncl_spacelike_no_signaling d hRefl hTri G hLocal sched₁ sched₂ ψ₁ ψ₂ t y hSched hInit
  · intro sched₁ sched₂ ψ₁ ψ₂ t y hSched hInit
    exact lncl_spacelike_no_signaling acqbIntDist hIntRefl hIntTri
      lnclLocalNinthQcaStep lncl_localNinthQcaStep_local sched₁ sched₂ ψ₁ ψ₂ t y hSched hInit
  · intro sched x0 R t ψ hSupp y hy
    have hEqZero := lncl_spacelike_no_signaling acqbIntDist hIntRefl hIntTri
      lnclLocalNinthQcaStep lncl_localNinthQcaStep_local sched sched ψ (fun _ => 0) t y
      (fun _ _ _ _ => rfl)
      (fun z hz => by
        have hTriStep := hIntTri x0 z y
        have hRlt : R < acqbIntDist x0 z := by omega
        exact hSupp z hRlt)
    rw [hEqZero, lncl_localNinthQcaApply_zero]

end LocalNegativeCorrelationLorentz
end Vibe

end
