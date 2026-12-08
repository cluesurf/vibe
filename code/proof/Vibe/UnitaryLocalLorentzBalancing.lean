module

public import Vibe.Algebra
public import Vibe.AsynchronousCovariantQCABounds
public import Vibe.LocalNegativeCorrelationLorentz
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Basic.Real.Basic
public import Mathlib.Data.Fintype.BigOperators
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
# Vibe Theory: Purely Unitary Local 12-Frame Lorentz Balancing and No-Go Floors

Scope: Formalizes the purely unitary local 12-state cyclic frame register extension
`H_dock = C^12 (x) H_matter` with zero classical bit-counter and zero global clock. Proves
exact matrix orthogonality and `Vibe.Ninth` (`Z[zeta_9]`) cyclotomic unitarity of the coupled
12-frame shift operator, exact two-sided bijection of arbitrary local shift-coupled reversible
steps, exact 12-beat epoch quadrupole cancellation and 4-beat aligned triality sub-block
cancellation starting from ANY arbitrary local offset `f_0 : Fin 12`, exact multi-dock and
bond-averaged epoch cancellation across arbitrary asynchronous dock offsets together with exact
coprime-stride invariance (`s in {1, 5, 7, 11}`), resonant non-coprime detuning no-go witnesses
(`s in {2, 3, 4, 6}`), and strict 1-hop spacelike no-signaling, exact partial-epoch `O(1/T)`
envelope `<= 2 / T^2` (tight witness at `f_0 = 2, r = 4`, uniform `(f_0, r)` mean `25 / 24`,
achieving exact `3.12x` variance gain and `6x` worst-case gain over unsynchronized 2-boundary
classical urns) paired with the exact `(3 / 4) sigma^2 / T` per-tick dwell-jitter variance
restoration floor, exact static unitary step-duration rate-bias floor `(108 / 121) eps^2` and
spread `(12 / 11) |eps|` unerasable by `O(1/T)` cyclic averaging, and the sharp separation
between fixed single-frame `O(1)` anisotropy (`3 / 4`), `O(T^{-1/2})` i.i.d. draws, classical
2-boundary urns, and the purely unitary 12-frame cyclic register.
Does not prove: Spontaneous dynamical derivation of 12-frame cyclic evolution from unmodified
bare 0-frame `U` without the local internal 12-state unitary register `H_frame = C^12`,
dynamical symmetry protection forcing static step-duration bias `|eps| < 8.32e-12`, or
cancellation of cross-dock 2-vertex mixed-frame phase-lock residuals at fixed uniform nonzero
bond offset `Delta != 0` without spatial bond-offset averaging.

Lean `4.35.0` + Mathlib `v4.35.0` formalization of five substantive public headline theorems paired
with `code/physics/unitary-local-lorentz-balancing.ts`,
`code/compute/physics/unitary-local-lorentz-rust/`, and
`test/verify/unitary-local-lorentz-balancing.ts`:

1. `Vibe.UnitaryLocalLorentzBalancing.thm_ullb_unitary_12frame_register_bijection_and_exact_epoch_cancel`
2. `Vibe.UnitaryLocalLorentzBalancing.thm_ullb_asynchronous_offset_invariance_across_docks`
3. `Vibe.UnitaryLocalLorentzBalancing.thm_ullb_partial_epoch_o_inv_t_envelope_bound`
4. `Vibe.UnitaryLocalLorentzBalancing.thm_ullb_static_rate_bias_nonvanishing_floor`
5. `Vibe.UnitaryLocalLorentzBalancing.thm_ullb_fixed_clock_vs_unitary_cycle_separation`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace UnitaryLocalLorentzBalancing

open Matrix
open Vibe.AsynchronousCovariantQCABounds
open Vibe.LocalNegativeCorrelationLorentz

/-! ## Section 1: Purely Unitary Local 12-Frame Shift Register & Exact Epoch Cancellation -/

/-- Local cyclic frame shift `f |-> (f + 1) mod 12` on the internal 12-state Hilbert register. -/
def ullbCycleShift (f : Fin 12) : Fin 12 :=
  ⟨(f.val + 1) % 12, Nat.mod_lt _ (by decide)⟩

/-- Exact inverse cyclic frame shift `f |-> (f + 11) mod 12`. -/
def ullbCycleShiftInv (f : Fin 12) : Fin 12 :=
  ⟨(f.val + 11) % 12, Nat.mod_lt _ (by decide)⟩

/-- Cyclic frame-register bijection `S_frame` as an element of `Equiv.Perm (Fin 12)`. -/
def ullbCyclePerm : Equiv.Perm (Fin 12) where
  toFun := ullbCycleShift
  invFun := ullbCycleShiftInv
  left_inv f := by
    apply Fin.ext
    change ((f.val + 1) % 12 + 11) % 12 = f.val
    omega
  right_inv f := by
    apply Fin.ext
    change ((f.val + 11) % 12 + 1) % 12 = f.val
    omega

/-- Real `12 x 12` unitary cyclic shift matrix `S_frame |f> = |f + 1 mod 12>`. -/
def ullbShiftMat : Matrix (Fin 12) (Fin 12) ℝ :=
  Matrix.of fun i j => if i = ullbCycleShift j then (1 : ℝ) else 0

/-- Concrete `12 x 12` cyclotomic `Vibe.Ninth` (`Z[zeta_9]`) phase-coupled shift operator
    `U_frame |f> = zeta_18^f |f + 1 mod 12>`. -/
def ullbNinthShiftMat (i j : Fin 12) : Vibe.Ninth :=
  if i = ullbCycleShift j then acqbNinthPhase j else Vibe.Ninth.zero

/-- Coupled local register-matter step `U_local |f, x> = |f + 1 mod 12, step f x>` with zero
    classical counter and zero global clock. -/
def ullbLocalStep {α : Type*} (step : Fin 12 → α → α) : Fin 12 × α → Fin 12 × α :=
  fun p => (ullbCycleShift p.1, step p.1 p.2)

/-- Exact inverse of `ullbLocalStep` when each frame-indexed matter step `step f` has inverse
    `invStep f`. -/
def ullbLocalStepInv {α : Type*} (invStep : Fin 12 → α → α) : Fin 12 × α → Fin 12 × α :=
  fun p => (ullbCycleShiftInv p.1, invStep (ullbCycleShiftInv p.1) p.2)

/-- Frame visited at beat `k : ℕ` by a dock starting from arbitrary local phase `f0 : Fin 12`. -/
def ullbOrbitFrame (f0 : Fin 12) (k : ℕ) : Fin 12 :=
  ⟨(f0.val + k) % 12, Nat.mod_lt _ (by decide)⟩

/-- Offset permutation `k |-> (f0 + k) mod 12` on `Fin 12`. -/
def ullbOrbitPerm (f0 : Fin 12) : Equiv.Perm (Fin 12) where
  toFun k := ullbOrbitFrame f0 k.val
  invFun f := ⟨(f.val + 12 - f0.val) % 12, Nat.mod_lt _ (by decide)⟩
  left_inv k := by
    apply Fin.ext
    change ((f0.val + k.val) % 12 + 12 - f0.val) % 12 = k.val
    omega
  right_inv f := by
    apply Fin.ext
    change (f0.val + (f.val + 12 - f0.val) % 12) % 12 = f.val
    omega

/-- Strided cyclic frame `k |-> (f0 + s * k) mod 12` for discrete stride detuning audit. -/
def ullbStrideFrame (f0 : Fin 12) (s : ℕ) (k : ℕ) : Fin 12 :=
  ⟨(f0.val + s * k) % 12, Nat.mod_lt _ (by decide)⟩

private theorem ullb_cycleShift_inj : Function.Injective ullbCycleShift :=
  ullbCyclePerm.injective

private theorem ullb_shiftMat_left_unitary : ullbShiftMatᵀ * ullbShiftMat = 1 := by
  ext i j
  rw [Matrix.mul_apply, Matrix.one_apply]
  simp only [Matrix.transpose_apply, ullbShiftMat, Matrix.of_apply]
  by_cases hij : i = j
  · subst hij
    rw [Finset.sum_eq_single (ullbCycleShift i)]
    · simp
    · intro k _ hne
      simp [hne]
    · intro hAbs
      exact absurd (Finset.mem_univ _) hAbs
  · simp only [hij, ↓reduceIte]
    refine Finset.sum_eq_zero fun k _ => ?_
    by_cases hki : k = ullbCycleShift i
    · subst hki
      have hne : ullbCycleShift i ≠ ullbCycleShift j := fun h => hij (ullb_cycleShift_inj h)
      simp [hne]
    · simp [hki]

private theorem ullb_shiftMat_right_unitary : ullbShiftMat * ullbShiftMatᵀ = 1 := by
  ext i j
  rw [Matrix.mul_apply, Matrix.one_apply]
  simp only [Matrix.transpose_apply, ullbShiftMat, Matrix.of_apply]
  by_cases hij : i = j
  · subst hij
    rw [Finset.sum_eq_single (ullbCycleShiftInv i)]
    · have hRight : ullbCycleShift (ullbCycleShiftInv i) = i := ullbCyclePerm.apply_symm_apply i
      simp [hRight]
    · intro k _ hne
      have hNeShift : i ≠ ullbCycleShift k := by
        intro hEq
        apply hne
        have hSym : ullbCycleShiftInv i = k := by
          rw [hEq]
          exact ullbCyclePerm.symm_apply_apply k
        exact hSym.symm
      simp [hNeShift]
    · intro hAbs
      exact absurd (Finset.mem_univ _) hAbs
  · simp only [hij, ↓reduceIte]
    refine Finset.sum_eq_zero fun k _ => ?_
    by_cases hik : i = ullbCycleShift k
    · have hjk : j ≠ ullbCycleShift k := fun h => hij (hik.trans h.symm)
      simp [hik, hjk]
    · simp [hik]

private theorem ullb_ninthPhase_unit_left (f : Fin 12) :
    Vibe.Ninth.mul (Vibe.Ninth.conj (acqbNinthPhase f)) (acqbNinthPhase f) = Vibe.Ninth.one := by
  revert f
  decide

private theorem ullb_ninthPhase_unit_right (f : Fin 12) :
    Vibe.Ninth.mul (acqbNinthPhase f) (Vibe.Ninth.conj (acqbNinthPhase f)) = Vibe.Ninth.one := by
  revert f
  decide

private theorem ullb_ninth_conj_zero : Vibe.Ninth.conj Vibe.Ninth.zero = Vibe.Ninth.zero := by
  decide

private theorem ullb_ninth_mul_zero (x : Vibe.Ninth) :
    Vibe.Ninth.mul x Vibe.Ninth.zero = Vibe.Ninth.zero := by
  change x * 0 = 0
  ring

private theorem ullb_ninth_zero_mul (x : Vibe.Ninth) :
    Vibe.Ninth.mul Vibe.Ninth.zero x = Vibe.Ninth.zero := by
  change 0 * x = 0
  ring

private theorem ullb_ninthShiftMat_left_unitary (i j : Fin 12) :
    (∑ k : Fin 12, Vibe.Ninth.mul (Vibe.Ninth.conj (ullbNinthShiftMat k i))
      (ullbNinthShiftMat k j)) = if i = j then Vibe.Ninth.one else Vibe.Ninth.zero := by
  by_cases hij : i = j
  · subst hij
    simp only [↓reduceIte]
    rw [Finset.sum_eq_single (ullbCycleShift i)]
    · unfold ullbNinthShiftMat
      simp only [↓reduceIte]
      exact ullb_ninthPhase_unit_left i
    · intro k _ hne
      unfold ullbNinthShiftMat
      simp only [hne, ↓reduceIte]
      rw [ullb_ninth_conj_zero, ullb_ninth_zero_mul]
      rfl
    · intro hAbs
      exact absurd (Finset.mem_univ _) hAbs
  · simp only [hij, ↓reduceIte]
    refine Finset.sum_eq_zero fun k _ => ?_
    unfold ullbNinthShiftMat
    by_cases hki : k = ullbCycleShift i
    · have hNe : ullbCycleShift i ≠ ullbCycleShift j := fun h => hij (ullb_cycleShift_inj h)
      simp only [hki, hNe, ↓reduceIte]
      rw [ullb_ninth_mul_zero]
      rfl
    · simp only [hki, ↓reduceIte]
      rw [ullb_ninth_conj_zero, ullb_ninth_zero_mul]
      rfl

private theorem ullb_ninthShiftMat_right_unitary (i j : Fin 12) :
    (∑ k : Fin 12, Vibe.Ninth.mul (ullbNinthShiftMat i k)
      (Vibe.Ninth.conj (ullbNinthShiftMat j k))) =
      if i = j then Vibe.Ninth.one else Vibe.Ninth.zero := by
  by_cases hij : i = j
  · subst hij
    simp only [↓reduceIte]
    rw [Finset.sum_eq_single (ullbCycleShiftInv i)]
    · unfold ullbNinthShiftMat
      have hRight : ullbCycleShift (ullbCycleShiftInv i) = i := ullbCyclePerm.apply_symm_apply i
      simp only [hRight, ↓reduceIte]
      exact ullb_ninthPhase_unit_right (ullbCycleShiftInv i)
    · intro k _ hne
      unfold ullbNinthShiftMat
      have hNeShift : i ≠ ullbCycleShift k := by
        intro hEq
        apply hne
        have hSym : ullbCycleShiftInv i = k := by
          rw [hEq]
          exact ullbCyclePerm.symm_apply_apply k
        exact hSym.symm
      simp only [hNeShift, ↓reduceIte]
      rw [ullb_ninth_zero_mul]
      rfl
    · intro hAbs
      exact absurd (Finset.mem_univ _) hAbs
  · simp only [hij, ↓reduceIte]
    refine Finset.sum_eq_zero fun k _ => ?_
    unfold ullbNinthShiftMat
    by_cases hik : i = ullbCycleShift k
    · have hjk : j ≠ ullbCycleShift k := fun h => hij (hik.trans h.symm)
      simp only [hik, hjk, ↓reduceIte]
      rw [ullb_ninth_conj_zero, ullb_ninth_mul_zero]
      rfl
    · simp only [hik, ↓reduceIte]
      rw [ullb_ninth_zero_mul]
      rfl

private theorem ullb_epoch12_sum_zero (f0 : Fin 12) :
    (∑ k : Fin 12, acqbFrameTraceless (ullbOrbitFrame f0 k.val)) = 0 := by
  have hPerm : (∑ k : Fin 12, acqbFrameTraceless (ullbOrbitPerm f0 k)) =
      ∑ f : Fin 12, acqbFrameTraceless f :=
    Equiv.sum_comp (ullbOrbitPerm f0) acqbFrameTraceless
  change (∑ k : Fin 12, acqbFrameTraceless (ullbOrbitPerm f0 k)) = 0
  rw [hPerm]
  exact thm_lncl_urn_depletion_zero_sum_and_inv_t_bound.1.1

private theorem ullb_fin_sum_split (a b : ℕ) (g : ℕ → Matrix (Fin 4) (Fin 4) ℝ) :
    (∑ t : Fin (a + b), g t.val) =
      (∑ t : Fin a, g t.val) + ∑ t : Fin b, g (a + t.val) := by
  rw [Fin.sum_univ_add]
  rfl

private theorem ullb_multi_epoch_sum_zero (f0 : Fin 12) (m : ℕ) :
    (∑ t : Fin (12 * m), acqbFrameTraceless (ullbOrbitFrame f0 t.val)) = 0 := by
  induction m with
  | zero =>
    simp
  | succ k ih =>
    have hMul : 12 * (k + 1) = 12 * k + 12 := by omega
    have hEq :
        (∑ t : Fin (12 * (k + 1)), acqbFrameTraceless (ullbOrbitFrame f0 t.val)) =
          ∑ t : Fin (12 * k + 12), acqbFrameTraceless (ullbOrbitFrame f0 t.val) := by
      cases hMul
      rfl
    rw [hEq, ullb_fin_sum_split (12 * k) 12 (fun n => acqbFrameTraceless (ullbOrbitFrame f0 n)),
      ih, zero_add]
    have hShift : ∀ j : Fin 12, ullbOrbitFrame f0 (12 * k + j.val) = ullbOrbitFrame f0 j.val := by
      intro j
      apply Fin.ext
      change (f0.val + (12 * k + j.val)) % 12 = (f0.val + j.val) % 12
      omega
    simp_rw [hShift]
    exact ullb_epoch12_sum_zero f0

private theorem ullb_triality_subblock_zero (t : Fin 3) :
    (∑ a : Fin 4, acqbFrameTraceless ⟨4 * t.val + a.val, by omega⟩) = 0 := by
  ext i j
  simp only [Matrix.sum_apply, Matrix.zero_apply, acqbFrameTraceless, acqbFrameOuter,
    Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, Matrix.of_apply, Matrix.one_apply,
    Fin.sum_univ_four]
  fin_cases t <;> fin_cases i <;> fin_cases j <;> simp [acqbFrameVec] <;> norm_num

/-- Headline Theorem 1 (Purely Unitary Local 12-Frame Register Bijection & Exact Epoch Cancellation):
    1. The `12 x 12` cyclic shift matrix `ullbShiftMat` is exactly unitary (`S^T S = I` and
       `S S^T = I`), and the exact cyclotomic `Vibe.Ninth` phase-coupled shift operator
       `ullbNinthShiftMat` (`U |f> = zeta_18^f |f + 1 mod 12>`) satisfies exact left and right
       adjoint unitarity over `Z[zeta_9]`.
    2. For ANY family of invertible local matter steps `step : Fin 12 -> α -> α` with inverses
       `invStep`, the coupled local step `ullbLocalStep step` on `Fin 12 × α` is an exact two-sided
       bijection with explicit inverse `ullbLocalStepInv invStep` (zero classical counter, zero
       global clock).
    3. Exact 12-beat periodicity (`ullbOrbitFrame f0 (k + 12) = ullbOrbitFrame f0 k`), exact
       12-beat epoch quadrupole cancellation `∑_{k : Fin 12} Q_{(f0 + k) mod 12} = 0`, and exact
       multi-epoch cancellation `∑_{t : Fin (12 m)} Q_{(f0 + t) mod 12} = 0` from EVERY arbitrary
       initial phase `f0 : Fin 12`.
    4. Exact 4-beat aligned Hurwitz triality sub-block quadrupole cancellation
       `∑_{a : Fin 4} Q_{4t + a} = 0` for every triality `t : Fin 3`. -/
theorem thm_ullb_unitary_12frame_register_bijection_and_exact_epoch_cancel :
    (ullbShiftMatᵀ * ullbShiftMat = 1 ∧
      ullbShiftMat * ullbShiftMatᵀ = 1 ∧
      (∀ i j : Fin 12,
        (∑ k : Fin 12, Vibe.Ninth.mul (Vibe.Ninth.conj (ullbNinthShiftMat k i))
          (ullbNinthShiftMat k j)) = if i = j then Vibe.Ninth.one else Vibe.Ninth.zero) ∧
      (∀ i j : Fin 12,
        (∑ k : Fin 12, Vibe.Ninth.mul (ullbNinthShiftMat i k)
          (Vibe.Ninth.conj (ullbNinthShiftMat j k))) =
          if i = j then Vibe.Ninth.one else Vibe.Ninth.zero)) ∧
    (∀ {α : Type*} (step invStep : Fin 12 → α → α),
      (∀ f x, invStep f (step f x) = x) →
      (∀ f x, step f (invStep f x) = x) →
      (∀ p : Fin 12 × α, ullbLocalStepInv invStep (ullbLocalStep step p) = p) ∧
      (∀ p : Fin 12 × α, ullbLocalStep step (ullbLocalStepInv invStep p) = p)) ∧
    (∀ (f0 : Fin 12) (k m : ℕ),
      ullbOrbitFrame f0 (k + 12) = ullbOrbitFrame f0 k ∧
      (∑ j : Fin 12, acqbFrameTraceless (ullbOrbitFrame f0 j.val)) = 0 ∧
      (∑ t : Fin (12 * m), acqbFrameTraceless (ullbOrbitFrame f0 t.val)) = 0) ∧
    (∀ t : Fin 3,
      (∑ a : Fin 4, acqbFrameTraceless ⟨4 * t.val + a.val, by omega⟩) = 0) := by
  refine ⟨⟨ullb_shiftMat_left_unitary, ullb_shiftMat_right_unitary,
    ullb_ninthShiftMat_left_unitary, ullb_ninthShiftMat_right_unitary⟩, ?_, ?_,
    ullb_triality_subblock_zero⟩
  · intro α step invStep hLeft hRight
    refine ⟨?_, ?_⟩
    · intro ⟨f, x⟩
      unfold ullbLocalStepInv ullbLocalStep
      have hInv : ullbCycleShiftInv (ullbCycleShift f) = f := ullbCyclePerm.symm_apply_apply f
      simp only [hInv, hLeft]
    · intro ⟨f, x⟩
      unfold ullbLocalStepInv ullbLocalStep
      have hFwd : ullbCycleShift (ullbCycleShiftInv f) = f := ullbCyclePerm.apply_symm_apply f
      simp only [hFwd, hRight]
  · intro f0 k m
    refine ⟨?_, ullb_epoch12_sum_zero f0, ullb_multi_epoch_sum_zero f0 m⟩
    apply Fin.ext
    change (f0.val + (k + 12)) % 12 = (f0.val + k) % 12
    omega

/-! ## Section 2: Asynchronous Offset Invariance Across Neighboring Docks & Stride Detuning -/

/-- Spatial-plus-temporal epoch sum over `M` docks with arbitrary asynchronous offsets `offsets`. -/
noncomputable def ullbPatchEpochSum {M : ℕ} (offsets : Fin M → Fin 12) (m : ℕ) :
    Matrix (Fin 4) (Fin 4) ℝ :=
  ∑ x : Fin M, ∑ t : Fin (12 * m), acqbFrameTraceless (ullbOrbitFrame (offsets x) t.val)

/-- Epoch-averaged bond traceless quadrupole sum across two neighboring docks with arbitrary
    independent initial phases `fx, fy : Fin 12`. -/
noncomputable def ullbBondEpochSum (fx fy : Fin 12) : Matrix (Fin 4) (Fin 4) ℝ :=
  ∑ k : Fin 12,
    (1 / 2 : ℝ) •
      (acqbFrameTraceless (ullbOrbitFrame fx k.val) +
        acqbFrameTraceless (ullbOrbitFrame fy k.val))

/-- Coprime-stride bijection on `Fin 12` when `s * invS ≡ 1 (mod 12)`. -/
private def ullbCoprimePerm (f0 : Fin 12) (s invS : ℕ) (hMod : (s * invS) % 12 = 1) :
    Equiv.Perm (Fin 12) where
  toFun k := ullbStrideFrame f0 s k.val
  invFun f := ⟨(invS * (f.val + 12 - f0.val)) % 12, Nat.mod_lt _ (by decide)⟩
  left_inv k := by
    apply Fin.ext
    change (invS * ((f0.val + s * k.val) % 12 + 12 - f0.val)) % 12 = k.val
    have h1 : ((f0.val + s * k.val) % 12 + 12 - f0.val) % 12 = (s * k.val) % 12 := by omega
    calc
      (invS * ((f0.val + s * k.val) % 12 + 12 - f0.val)) % 12
          = ((invS % 12) * (((f0.val + s * k.val) % 12 + 12 - f0.val) % 12)) % 12 :=
            Nat.mul_mod _ _ 12
      _ = ((invS % 12) * ((s * k.val) % 12)) % 12 := by rw [h1]
      _ = (invS * (s * k.val)) % 12 := (Nat.mul_mod _ _ 12).symm
      _ = ((s * invS) * k.val) % 12 := by rw [← mul_assoc, mul_comm invS s]
      _ = (((s * invS) % 12) * (k.val % 12)) % 12 := Nat.mul_mod _ _ 12
      _ = (1 * k.val) % 12 := by rw [hMod, Nat.mod_eq_of_lt k.isLt]
      _ = k.val := by rw [one_mul, Nat.mod_eq_of_lt k.isLt]
  right_inv f := by
    apply Fin.ext
    change (f0.val + s * ((invS * (f.val + 12 - f0.val)) % 12)) % 12 = f.val
    have h1 : (s * ((invS * (f.val + 12 - f0.val)) % 12)) % 12 = (f.val + 12 - f0.val) % 12 := by
      calc
        (s * ((invS * (f.val + 12 - f0.val)) % 12)) % 12
            = ((s % 12) * (((invS * (f.val + 12 - f0.val)) % 12) % 12)) % 12 := Nat.mul_mod _ _ 12
        _ = ((s % 12) * ((invS * (f.val + 12 - f0.val)) % 12)) % 12 := by rw [Nat.mod_mod]
        _ = (s * (invS * (f.val + 12 - f0.val))) % 12 := (Nat.mul_mod _ _ 12).symm
        _ = ((s * invS) * (f.val + 12 - f0.val)) % 12 := by rw [← mul_assoc]
        _ = (((s * invS) % 12) * ((f.val + 12 - f0.val) % 12)) % 12 := Nat.mul_mod _ _ 12
        _ = (1 * ((f.val + 12 - f0.val) % 12)) % 12 := by rw [hMod]
        _ = (f.val + 12 - f0.val) % 12 := by rw [one_mul, Nat.mod_mod]
    calc
      (f0.val + s * ((invS * (f.val + 12 - f0.val)) % 12)) % 12
          = (f0.val % 12 + (s * ((invS * (f.val + 12 - f0.val)) % 12)) % 12) % 12 :=
            Nat.add_mod _ _ 12
      _ = (f0.val % 12 + (f.val + 12 - f0.val) % 12) % 12 := by rw [h1]
      _ = (f0.val + (f.val + 12 - f0.val)) % 12 := (Nat.add_mod _ _ 12).symm
      _ = f.val := by omega

private theorem ullb_coprime_stride_sum_zero (f0 : Fin 12) (s invS : ℕ)
    (hMod : (s * invS) % 12 = 1) :
    (∑ k : Fin 12, acqbFrameTraceless (ullbStrideFrame f0 s k.val)) = 0 := by
  change (∑ k : Fin 12, acqbFrameTraceless (ullbCoprimePerm f0 s invS hMod k)) = 0
  rw [Equiv.sum_comp (ullbCoprimePerm f0 s invS hMod) acqbFrameTraceless]
  exact thm_lncl_urn_depletion_zero_sum_and_inv_t_bound.1.1

/-- Integer visit count of frame `f` over a 12-beat strided orbit `k |-> (s * k) mod 12`. -/
private def ullbStrideCountInt (s : ℕ) (f : Fin 12) : ℤ :=
  ∑ k : Fin 12, if ullbStrideFrame 0 s k.val = f then (1 : ℤ) else 0

/-- Exact integer `2304 * acqbFrobSq4 ((1/12) * sum_k Q_{(s*k) mod 12})`. -/
private def ullbStrideFrob2304 (s : ℕ) : ℤ :=
  ∑ t : Fin 3,
    let p : ℤ := ∑ a : Fin 4, ullbStrideCountInt s ⟨4 * t.val + a.val, by omega⟩
    ∑ a : Fin 4, (4 * ullbStrideCountInt s ⟨4 * t.val + a.val, by omega⟩ - p) ^ 2

private theorem ullb_stride_avg_eq_traceless (s : ℕ) :
    (1 / 12 : ℝ) • (∑ k : Fin 12, acqbFrameTraceless (ullbStrideFrame 0 s k.val)) =
      acqbTracelessTensor (fun f => (ullbStrideCountInt s f : ℝ) / 12) := by
  ext a b
  simp only [acqbTracelessTensor, ullbStrideCountInt, Matrix.smul_apply, Matrix.sum_apply,
    smul_eq_mul]
  calc
    (1 / 12 : ℝ) * ∑ k : Fin 12, acqbFrameTraceless (ullbStrideFrame 0 s k.val) a b
        = (1 / 12 : ℝ) * ∑ k : Fin 12, ∑ f : Fin 12,
            (if ullbStrideFrame 0 s k.val = f then (1 : ℝ) else 0) *
              acqbFrameTraceless f a b := by
          congr 1
          refine Finset.sum_congr rfl fun k _ => ?_
          rw [Finset.sum_eq_single (ullbStrideFrame 0 s k.val)]
          · simp
          · intro f _ hne; simp [Ne.symm hne]
          · intro hAbs; exact absurd (Finset.mem_univ _) hAbs
    _ = (1 / 12 : ℝ) * ∑ f : Fin 12, ∑ k : Fin 12,
            (if ullbStrideFrame 0 s k.val = f then (1 : ℝ) else 0) *
              acqbFrameTraceless f a b := by rw [Finset.sum_comm]
    _ = ∑ f : Fin 12,
            (((∑ k : Fin 12, if ullbStrideFrame 0 s k.val = f then (1 : ℤ) else 0 : ℤ) : ℝ) / 12) *
              acqbFrameTraceless f a b := by
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun f _ => ?_
          rw [← Finset.sum_mul]
          have hCast :
              ((∑ k : Fin 12, if ullbStrideFrame 0 s k.val = f then (1 : ℤ) else 0 : ℤ) : ℝ) =
                ∑ k : Fin 12, if ullbStrideFrame 0 s k.val = f then (1 : ℝ) else 0 := by
            push_cast
            refine Finset.sum_congr rfl fun k _ => ?_
            split_ifs <;> norm_num
          rw [hCast]
          ring

private theorem ullb_stride_frobSq_eq_div2304 (s : ℕ) :
    acqbFrobSq4
        ((1 / 12 : ℝ) • ∑ k : Fin 12, acqbFrameTraceless (ullbStrideFrame 0 s k.val)) =
      (ullbStrideFrob2304 s : ℝ) / 2304 := by
  rw [ullb_stride_avg_eq_traceless s,
    thm_acqb_balanced_permutation_epoch_zero_imbalance.2.2.1
      (fun f => (ullbStrideCountInt s f : ℝ) / 12)]
  unfold ullbStrideFrob2304 acqbTriWeight
  push_cast
  rw [div_eq_mul_inv, Finset.sum_mul]
  refine Finset.sum_congr rfl fun t _ => ?_
  rw [Finset.sum_mul]
  refine Finset.sum_congr rfl fun a _ => ?_
  have hTriDiv :
      (∑ x : Fin 4, (ullbStrideCountInt s ⟨4 * t.val + x.val, by omega⟩ : ℝ) / 12) =
        (∑ x : Fin 4, (ullbStrideCountInt s ⟨4 * t.val + x.val, by omega⟩ : ℝ)) / 12 := by
    simp only [div_eq_mul_inv, ← Finset.sum_mul]
  rw [hTriDiv]
  ring

private theorem ullb_stride_resonant_frobSq_exact :
    acqbFrobSq4
        ((1 / 12 : ℝ) • ∑ k : Fin 12, acqbFrameTraceless (ullbStrideFrame 0 2 k.val)) = 1 / 12 ∧
    acqbFrobSq4
        ((1 / 12 : ℝ) • ∑ k : Fin 12, acqbFrameTraceless (ullbStrideFrame 0 3 k.val)) = 5 / 32 ∧
    acqbFrobSq4
        ((1 / 12 : ℝ) • ∑ k : Fin 12, acqbFrameTraceless (ullbStrideFrame 0 4 k.val)) = 1 / 4 ∧
    acqbFrobSq4
        ((1 / 12 : ℝ) • ∑ k : Fin 12, acqbFrameTraceless (ullbStrideFrame 0 6 k.val)) = 3 / 8 := by
  have h2 : ullbStrideFrob2304 2 = 192 := by decide
  have h3 : ullbStrideFrob2304 3 = 360 := by decide
  have h4 : ullbStrideFrob2304 4 = 576 := by decide
  have h6 : ullbStrideFrob2304 6 = 864 := by decide
  refine ⟨?_, ?_, ?_, ?_⟩
  · rw [ullb_stride_frobSq_eq_div2304 2, h2]; norm_num
  · rw [ullb_stride_frobSq_eq_div2304 3, h3]; norm_num
  · rw [ullb_stride_frobSq_eq_div2304 4, h4]; norm_num
  · rw [ullb_stride_frobSq_eq_div2304 6, h6]; norm_num

/-- Headline Theorem 2 (Asynchronous Offset Invariance Across Docks, Detuning Boundaries & Microcausality):
    1. Across ANY `M` docks with completely arbitrary unsynchronized initial phases
       `offsets : Fin M -> Fin 12`, the spatial-plus-temporal epoch sum `ullbPatchEpochSum offsets m`
       vanishes identically for every `m : ℕ`, with zero Frobenius residual regardless of phase
       differences.
    2. Across ANY neighboring bond `(x, y)` with arbitrary asynchronous offsets `fx, fy : Fin 12`,
       the epoch-averaged bond traceless tensor `ullbBondEpochSum fx fy` vanishes identically.
    3. Exact discrete-stride dichotomy: every coprime stride `s ∈ {1, 5, 7, 11}` (`gcd(s, 12) = 1`)
       cancels identically from any `f0 : Fin 12`, whereas every resonant non-coprime stride
       `s ∈ {2, 3, 4, 6}` locks onto an exact nonzero `O(1)` Frobenius squared floor
       (`1 / 12`, `5 / 32`, `1 / 4`, `3 / 8`).
    4. Exact 1-hop spacelike no-signaling: running independent site-local cyclic unitary schedules
       `fun k z => ullbOrbitFrame (offsets z) k` on the concrete `Vibe.Ninth` 1D QCA preserves
       strict backward light-cone causality (changing any dock's initial offset `offsets z` outside
       `d(z, y) + (k + 1) <= t` has zero effect at site `y` at time `t`). -/
theorem thm_ullb_asynchronous_offset_invariance_across_docks :
    (∀ {M : ℕ} (offsets : Fin M → Fin 12) (m : ℕ),
      ullbPatchEpochSum offsets m = 0 ∧
      acqbFrobSq4 ((1 / ((M * (12 * m) : ℕ) : ℝ)) • ullbPatchEpochSum offsets m) = 0) ∧
    (∀ fx fy : Fin 12, ullbBondEpochSum fx fy = 0) ∧
    ((∀ f0 : Fin 12,
        (∑ k : Fin 12, acqbFrameTraceless (ullbStrideFrame f0 1 k.val)) = 0 ∧
        (∑ k : Fin 12, acqbFrameTraceless (ullbStrideFrame f0 5 k.val)) = 0 ∧
        (∑ k : Fin 12, acqbFrameTraceless (ullbStrideFrame f0 7 k.val)) = 0 ∧
        (∑ k : Fin 12, acqbFrameTraceless (ullbStrideFrame f0 11 k.val)) = 0) ∧
      acqbFrobSq4
          ((1 / 12 : ℝ) • ∑ k : Fin 12, acqbFrameTraceless (ullbStrideFrame 0 2 k.val)) = 1 / 12 ∧
      acqbFrobSq4
          ((1 / 12 : ℝ) • ∑ k : Fin 12, acqbFrameTraceless (ullbStrideFrame 0 3 k.val)) = 5 / 32 ∧
      acqbFrobSq4
          ((1 / 12 : ℝ) • ∑ k : Fin 12, acqbFrameTraceless (ullbStrideFrame 0 4 k.val)) = 1 / 4 ∧
      acqbFrobSq4
          ((1 / 12 : ℝ) • ∑ k : Fin 12, acqbFrameTraceless (ullbStrideFrame 0 6 k.val)) = 3 / 8) ∧
    (∀ (offsets₁ offsets₂ : ℤ → Fin 12) (ψ₁ ψ₂ : ℤ → Fin 2 → Vibe.Ninth) (t : ℕ) (y : ℤ),
      (∀ z : ℤ, acqbIntDist z y < t → offsets₁ z = offsets₂ z) →
      (∀ z : ℤ, acqbIntDist z y ≤ t → ψ₁ z = ψ₂ z) →
      lnclLocalSchedApply lnclLocalNinthQcaStep
          (fun k z => ullbOrbitFrame (offsets₁ z) k) t ψ₁ y =
        lnclLocalSchedApply lnclLocalNinthQcaStep
          (fun k z => ullbOrbitFrame (offsets₂ z) k) t ψ₂ y) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro M offsets m
    have hZero : ullbPatchEpochSum offsets m = 0 := by
      unfold ullbPatchEpochSum
      exact Finset.sum_eq_zero fun x _ => ullb_multi_epoch_sum_zero (offsets x) m
    refine ⟨hZero, ?_⟩
    rw [hZero, smul_zero]
    unfold acqbFrobSq4
    simp
  · intro fx fy
    unfold ullbBondEpochSum
    simp_rw [smul_add]
    rw [Finset.sum_add_distrib, ← Finset.smul_sum, ← Finset.smul_sum,
      ullb_epoch12_sum_zero fx, ullb_epoch12_sum_zero fy, smul_zero, add_zero]
  · refine ⟨?_, ullb_stride_resonant_frobSq_exact.1, ullb_stride_resonant_frobSq_exact.2.1,
      ullb_stride_resonant_frobSq_exact.2.2.1, ullb_stride_resonant_frobSq_exact.2.2.2⟩
    intro f0
    exact ⟨ullb_coprime_stride_sum_zero f0 1 1 (by decide),
      ullb_coprime_stride_sum_zero f0 5 5 (by decide),
      ullb_coprime_stride_sum_zero f0 7 7 (by decide),
      ullb_coprime_stride_sum_zero f0 11 11 (by decide)⟩
  · intro offsets₁ offsets₂ ψ₁ ψ₂ t y hOff hInit
    apply thm_lncl_multidock_causal_independence_and_variance.{0, 0}.2.2.1
      (fun k z => ullbOrbitFrame (offsets₁ z) k)
      (fun k z => ullbOrbitFrame (offsets₂ z) k) ψ₁ ψ₂ t y
    · intro k _ z hDist
      have hLt : acqbIntDist z y < t := by omega
      rw [hOff z hLt]
    · exact hInit

/-! ## Section 3: Exact Partial-Epoch `O(1/T)` Envelope `<= 2 / T^2` & Dwell-Jitter Floor -/

/-- Cumulative traceless quadrupole sum over `T` cyclic unitary beats starting from `f0`. -/
noncomputable def ullbCyclicPartialSum (f0 : Fin 12) (T : ℕ) : Matrix (Fin 4) (Fin 4) ℝ :=
  ∑ t : Fin T, acqbFrameTraceless (ullbOrbitFrame f0 t.val)

/-- Time-averaged traceless quadrupole tensor over `T` cyclic unitary beats starting from `f0`. -/
noncomputable def ullbCyclicRunningAvg (f0 : Fin 12) (T : ℕ) : Matrix (Fin 4) (Fin 4) ℝ :=
  (1 / (T : ℝ)) • ullbCyclicPartialSum f0 T

/-- Dwell-jittered cyclic running average `(1 / T) • ∑_{t : Fin T} (1 + δ t ω) • Q_{(f0 + t) mod 12}`. -/
noncomputable def ullbDwellJitteredAvg {T S : ℕ} (f0 : Fin 12) (δ : Fin T → Fin S → ℝ) (ω : Fin S) :
    Matrix (Fin 4) (Fin 4) ℝ :=
  (1 / (T : ℝ)) •
    ∑ t : Fin T, (1 + δ t ω) • acqbFrameTraceless (ullbOrbitFrame f0 t.val)

/-- Computable `0/1` indicator that frame `f` appears in the contiguous cyclic arc `[f0, f0 + r)`. -/
private def ullbArcIndInt (f0 r f : Fin 12) : ℤ :=
  ∑ j : Fin 12, if j.val < r.val ∧ ullbOrbitFrame f0 j.val = f then (1 : ℤ) else 0

/-- Exact integer `16 * acqbFrobSq4 (ullbCyclicPartialSum f0 r.val)` via the 3-triality identity. -/
private def ullbArcFrob16 (f0 r : Fin 12) : ℤ :=
  ∑ t : Fin 3,
    let p : ℤ := ∑ a : Fin 4, ullbArcIndInt f0 r ⟨4 * t.val + a.val, by omega⟩
    ∑ a : Fin 4, (4 * ullbArcIndInt f0 r ⟨4 * t.val + a.val, by omega⟩ - p) ^ 2

private theorem ullb_arcFrob16_le_32 : ∀ f0 r : Fin 12, ullbArcFrob16 f0 r ≤ 32 := by
  decide

private theorem ullb_arcFrob16_tight_2_4 :
    ullbArcFrob16 ⟨2, by decide⟩ ⟨4, by decide⟩ = 32 := by
  decide

private theorem ullb_arcFrob16_total_sum :
    (∑ f0 : Fin 12, ∑ r : Fin 12, ullbArcFrob16 f0 r) = 2400 := by
  decide

private theorem ullb_fin_sum_cast {M : Type*} [AddCommMonoid M] {a b : ℕ} (h : a = b)
    (g : ℕ → M) :
    (∑ t : Fin a, g t.val) = ∑ t : Fin b, g t.val := by
  subst h
  rfl

private theorem ullb_cyclicPartialSum_mod12 (f0 : Fin 12) (T : ℕ) :
    ullbCyclicPartialSum f0 T = ullbCyclicPartialSum f0 (T % 12) := by
  have hDiv : T = 12 * (T / 12) + T % 12 := (Nat.div_add_mod T 12).symm
  unfold ullbCyclicPartialSum
  rw [ullb_fin_sum_cast hDiv (fun n => acqbFrameTraceless (ullbOrbitFrame f0 n)),
    ullb_fin_sum_split (12 * (T / 12)) (T % 12)
      (fun n => acqbFrameTraceless (ullbOrbitFrame f0 n)),
    ullb_multi_epoch_sum_zero f0 (T / 12), zero_add]
  refine Finset.sum_congr rfl fun t _ => ?_
  congr 1
  apply Fin.ext
  change (f0.val + (12 * (T / 12) + t.val)) % 12 = (f0.val + t.val) % 12
  omega

private theorem ullb_arc_sum_eq_traceless (f0 r : Fin 12) :
    ullbCyclicPartialSum f0 r.val =
      acqbTracelessTensor (fun f => (ullbArcIndInt f0 r f : ℝ)) := by
  ext a b
  simp only [ullbCyclicPartialSum, acqbTracelessTensor, ullbArcIndInt, Matrix.sum_apply,
    Matrix.smul_apply, smul_eq_mul]
  have hIndCast : ∀ f : Fin 12,
      ((∑ j : Fin 12, if j.val < r.val ∧ ullbOrbitFrame f0 j.val = f then (1 : ℤ) else 0 : ℤ) : ℝ) =
        ∑ j : Fin r.val, if ullbOrbitFrame f0 j.val = f then (1 : ℝ) else 0 := by
    intro f
    push_cast
    have h12 : 12 = r.val + (12 - r.val) := by omega
    rw [ullb_fin_sum_cast h12
      (fun n => if n < r.val ∧ ullbOrbitFrame f0 n = f then (1 : ℝ) else 0),
      Fin.sum_univ_add]
    have hTail :
        (∑ j : Fin (12 - r.val),
            (if (Fin.natAdd r.val j).val < r.val ∧
                ullbOrbitFrame f0 (Fin.natAdd r.val j).val = f then (1 : ℝ) else 0)) = 0 := by
      refine Finset.sum_eq_zero fun j _ => ?_
      simp
    rw [hTail, add_zero]
    refine Finset.sum_congr rfl fun j _ => ?_
    simp [Fin.val_castAdd]
  calc
    ∑ t : Fin r.val, acqbFrameTraceless (ullbOrbitFrame f0 t.val) a b
        = ∑ t : Fin r.val, ∑ f : Fin 12,
            (if ullbOrbitFrame f0 t.val = f then (1 : ℝ) else 0) * acqbFrameTraceless f a b := by
          refine Finset.sum_congr rfl fun t _ => ?_
          rw [Finset.sum_eq_single (ullbOrbitFrame f0 t.val)]
          · simp
          · intro f _ hne; simp [Ne.symm hne]
          · intro hAbs; exact absurd (Finset.mem_univ _) hAbs
    _ = ∑ f : Fin 12, ∑ t : Fin r.val,
            (if ullbOrbitFrame f0 t.val = f then (1 : ℝ) else 0) * acqbFrameTraceless f a b :=
          Finset.sum_comm
    _ = ∑ f : Fin 12,
            ((∑ j : Fin 12, if j.val < r.val ∧ ullbOrbitFrame f0 j.val = f then (1 : ℤ) else 0 : ℤ) : ℝ) *
              acqbFrameTraceless f a b := by
          refine Finset.sum_congr rfl fun f _ => ?_
          rw [hIndCast f, Finset.sum_mul]

private theorem ullb_cyclicPartialSum_frobSq_eq_div16 (f0 r : Fin 12) :
    acqbFrobSq4 (ullbCyclicPartialSum f0 r.val) = (ullbArcFrob16 f0 r : ℝ) / 16 := by
  rw [ullb_arc_sum_eq_traceless f0 r,
    thm_acqb_balanced_permutation_epoch_zero_imbalance.2.2.1 (fun f => (ullbArcIndInt f0 r f : ℝ))]
  unfold ullbArcFrob16 acqbTriWeight
  push_cast
  rw [div_eq_mul_inv, Finset.sum_mul]
  refine Finset.sum_congr rfl fun t _ => ?_
  rw [Finset.sum_mul]
  refine Finset.sum_congr rfl fun a _ => ?_
  ring

private theorem ullb_cyclicPartialSum_frobSq_le_two (f0 : Fin 12) (r : ℕ) (hr : r < 12) :
    acqbFrobSq4 (ullbCyclicPartialSum f0 r) ≤ 2 := by
  let rFin : Fin 12 := ⟨r, hr⟩
  change acqbFrobSq4 (ullbCyclicPartialSum f0 rFin.val) ≤ 2
  rw [ullb_cyclicPartialSum_frobSq_eq_div16 f0 rFin]
  have hInt : (ullbArcFrob16 f0 rFin : ℝ) ≤ 32 := by exact_mod_cast ullb_arcFrob16_le_32 f0 rFin
  linarith

private theorem ullb_frobSq_smul (c : ℝ) (M : Matrix (Fin 4) (Fin 4) ℝ) :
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

private theorem ullb_frobInner_smul_both (a b : ℝ) (A B : Matrix (Fin 4) (Fin 4) ℝ) :
    acqbFrobInner4 (a • A) (b • B) = (a * b) * acqbFrobInner4 A B := by
  unfold acqbFrobInner4
  calc
    ∑ i : Fin 4, ∑ j : Fin 4, (a • A) i j * (b • B) i j
        = ∑ i : Fin 4, ∑ j : Fin 4, (a * b) * (A i j * B i j) := by
          refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
          simp only [Matrix.smul_apply, smul_eq_mul]
          ring
    _ = (a * b) * ∑ i : Fin 4, ∑ j : Fin 4, A i j * B i j := by
          rw [Finset.mul_sum]
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [Finset.mul_sum]

/-- Headline Theorem 3 (Partial-Epoch `O(1/T)` Universal Envelope & Dwell-Jitter Floor):
    1. Exact modulo-12 reduction: for EVERY `f0 : Fin 12` and EVERY horizon `T : ℕ`,
       `ullbCyclicPartialSum f0 T = ullbCyclicPartialSum f0 (T % 12)` (all complete cycles cancel
       with zero two-boundary doubling!).
    2. Sharp universal worst-case bound `acqbFrobSq4 (ullbCyclicPartialSum f0 r) <= 2` for every
       `f0 : Fin 12` and `r < 12` (tight witness `= 2` at `f0 = 2, r = 4`), giving the universal
       `O(1/T)` running-average envelope `acqbFrobSq4 (ullbCyclicRunningAvg f0 T) <= 2 / T^2` for
       every `T > 0` and every `f0 : Fin 12`.
    3. Exact uniform `(f0, r)` mean `25 / 24`, delivering an exact `78 / 25 = 3.12x` mean Frobenius
       variance gain over the unsynchronized 2-boundary classical urn (`13 / 4`) and an exact `6x`
       worst-case squared ceiling gain (`12 / 2 = 6`).
    4. Exact per-tick dwell-jitter no-go floor: at any complete epoch `T = 12 * m` (`m > 0`),
       pairwise uncorrelated per-tick dwell deviations `δ : Fin (12 * m) -> Fin S -> ℝ` with
       common second moment `sigma^2` force exact ensemble mean-squared Frobenius residual
       `acqbSampleMean (fun ω => acqbFrobSq4 (ullbDwellJitteredAvg f0 δ ω)) = (3 / 4) * sigma^2 / (12 m)`,
       vanishing at `sigma = 0` and restoring `O(sigma / sqrt(T))` scaling for every `sigma > 0`. -/
theorem thm_ullb_partial_epoch_o_inv_t_envelope_bound :
    (∀ (f0 : Fin 12) (T : ℕ),
      ullbCyclicPartialSum f0 T = ullbCyclicPartialSum f0 (T % 12)) ∧
    ((∀ (f0 : Fin 12) (r : ℕ), r < 12 → acqbFrobSq4 (ullbCyclicPartialSum f0 r) ≤ 2) ∧
      acqbFrobSq4 (ullbCyclicPartialSum ⟨2, by decide⟩ 4) = 2 ∧
      ∀ (f0 : Fin 12) (T : ℕ), 0 < T →
        acqbFrobSq4 (ullbCyclicRunningAvg f0 T) ≤ 2 / ((T : ℝ) ^ 2)) ∧
    ((∑ f0 : Fin 12, ∑ r : Fin 12, acqbFrobSq4 (ullbCyclicPartialSum f0 r.val)) / 144 =
        (25 / 24 : ℝ) ∧
      (13 / 4 : ℝ) / (25 / 24 : ℝ) = 78 / 25 ∧
      (12 : ℝ) / 2 = 6) ∧
    (∀ {m S : ℕ} (f0 : Fin 12) (δ : Fin (12 * m) → Fin S → ℝ) (sigmaSq : ℝ),
      0 < m → 0 < S →
      (∀ s t : Fin (12 * m), s ≠ t → ∑ ω : Fin S, δ s ω * δ t ω = 0) →
      (∀ t : Fin (12 * m), acqbSampleMean (fun ω => (δ t ω) ^ 2) = sigmaSq) →
      acqbSampleMean (fun ω => acqbFrobSq4 (ullbDwellJitteredAvg f0 δ ω)) =
        ((3 / 4 : ℝ) * sigmaSq) / ((12 * m : ℕ) : ℝ)) := by
  refine ⟨ullb_cyclicPartialSum_mod12, ?_, ?_, ?_⟩
  · refine ⟨ullb_cyclicPartialSum_frobSq_le_two, ?_, ?_⟩
    · change acqbFrobSq4 (ullbCyclicPartialSum ⟨2, by decide⟩ (⟨4, by decide⟩ : Fin 12).val) = 2
      rw [ullb_cyclicPartialSum_frobSq_eq_div16, ullb_arcFrob16_tight_2_4]
      norm_num
    · intro f0 T hT
      unfold ullbCyclicRunningAvg
      rw [ullb_cyclicPartialSum_mod12 f0 T, ullb_frobSq_smul]
      have hTPos : (0 : ℝ) < (T : ℝ) := by exact_mod_cast hT
      have hTSqPos : (0 : ℝ) < (T : ℝ) ^ 2 := sq_pos_of_pos hTPos
      have hBound := ullb_cyclicPartialSum_frobSq_le_two f0 (T % 12) (Nat.mod_lt T (by decide))
      have hRe :
          (1 / (T : ℝ)) ^ 2 * acqbFrobSq4 (ullbCyclicPartialSum f0 (T % 12)) =
            acqbFrobSq4 (ullbCyclicPartialSum f0 (T % 12)) / (T : ℝ) ^ 2 := by ring
      rw [hRe]
      exact div_le_div_of_nonneg_right hBound (le_of_lt hTSqPos)
  · refine ⟨?_, by norm_num, by norm_num⟩
    simp_rw [ullb_cyclicPartialSum_frobSq_eq_div16]
    have hFactor :
        (∑ f0 : Fin 12, ∑ r : Fin 12, (ullbArcFrob16 f0 r : ℝ) / 16) =
          ((∑ f0 : Fin 12, ∑ r : Fin 12, ullbArcFrob16 f0 r : ℤ) : ℝ) / 16 := by
      push_cast
      rw [div_eq_mul_inv, Finset.sum_mul]
      refine Finset.sum_congr rfl fun f0 _ => ?_
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun r _ => ?_
      rw [div_eq_mul_inv]
    rw [hFactor, ullb_arcFrob16_total_sum]
    norm_num
  · intro m S f0 δ sigmaSq hm hS hOrth hVar
    let M : Fin (12 * m) → Fin S → Matrix (Fin 4) (Fin 4) ℝ :=
      fun t ω => δ t ω • acqbFrameTraceless (ullbOrbitFrame f0 t.val)
    have hAvgEq : ullbDwellJitteredAvg f0 δ = acqbMatTimeAvg M := by
      funext ω
      unfold ullbDwellJitteredAvg acqbMatTimeAvg M
      congr 1
      have hSplit :
          (∑ t : Fin (12 * m), (1 + δ t ω) • acqbFrameTraceless (ullbOrbitFrame f0 t.val)) =
            (∑ t : Fin (12 * m), acqbFrameTraceless (ullbOrbitFrame f0 t.val)) +
              ∑ t : Fin (12 * m), δ t ω • acqbFrameTraceless (ullbOrbitFrame f0 t.val) := by
        rw [← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun t _ => ?_
        rw [add_smul, one_smul]
      rw [hSplit, ullb_multi_epoch_sum_zero f0 m, zero_add]
    rw [hAvgEq]
    have hTM : 0 < 12 * m := by omega
    have hMatOrth : ∀ s t : Fin (12 * m), s ≠ t →
        ∑ ω : Fin S, acqbFrobInner4 (M s ω) (M t ω) = 0 := by
      intro s t hst
      simp_rw [M, ullb_frobInner_smul_both, ← Finset.sum_mul, hOrth s t hst, zero_mul]
    have hMatVar : ∀ t : Fin (12 * m),
        acqbSampleMean (fun ω => acqbFrobSq4 (M t ω)) = (3 / 4 : ℝ) * sigmaSq := by
      intro t
      unfold acqbSampleMean M
      have hQ : acqbFrobSq4 (acqbFrameTraceless (ullbOrbitFrame f0 t.val)) = 3 / 4 :=
        (thm_acqb_iid_martingale_variance_and_crab_horizon.1 _).2
      simp_rw [ullb_frobSq_smul, hQ, ← Finset.sum_mul]
      have hMean := hVar t
      unfold acqbSampleMean at hMean
      calc
        ((∑ ω : Fin S, (δ t ω) ^ 2) * (3 / 4 : ℝ)) / (S : ℝ)
            = (3 / 4 : ℝ) * ((∑ ω : Fin S, (δ t ω) ^ 2) / (S : ℝ)) := by ring
        _ = (3 / 4 : ℝ) * sigmaSq := by rw [hMean]
    exact thm_acqb_iid_martingale_variance_and_crab_horizon.2.2.1
      M ((3 / 4 : ℝ) * sigmaSq) hTM hS hMatOrth hMatVar

/-! ## Section 4: Static Unitary Rate-Bias No-Go Floor -/

/-- Unitary step-duration weights `a_0 = 1 + 12 * eps`, `a_{f>0} = 1 - (12 / 11) * eps`
    preserving total epoch length `12` and exact unitarity of every gate. -/
noncomputable def ullbBiasedStepWeight (eps : ℝ) (f : Fin 12) : ℝ :=
  if f.val = 0 then 1 + 12 * eps else 1 - (12 / 11 : ℝ) * eps

/-- Epoch-averaged traceless quadrupole tensor under unitary step-duration bias `eps`. -/
noncomputable def ullbBiasedEpochAvg (eps : ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  (1 / 12 : ℝ) • ∑ f : Fin 12, ullbBiasedStepWeight eps f • acqbFrameTraceless f

private theorem ullb_biasedEpochAvg_eq_lncl (eps : ℝ) :
    ullbBiasedEpochAvg eps = acqbTracelessTensor (lnclBiasedWeights eps) := by
  ext i j
  simp only [ullbBiasedEpochAvg, acqbTracelessTensor, ullbBiasedStepWeight, lnclBiasedWeights,
    Matrix.smul_apply, Matrix.sum_apply, smul_eq_mul, Finset.mul_sum]
  refine Finset.sum_congr rfl fun f _ => ?_
  by_cases hf : f.val = 0
  · simp only [hf, ↓reduceIte]; ring
  · simp only [hf, ↓reduceIte]; ring

/-- Headline Theorem 4 (Static Local Unitary Rate-Bias Nonvanishing Floor):
    1. Total unitary step duration is conserved (`∑_f ullbBiasedStepWeight eps f = 12`), yet the
       exact 12-beat epoch average equals `acqbTracelessTensor (lnclBiasedWeights eps)` with exact
       diagonal form `diag((9/11) eps, -(3/11) eps, -(3/11) eps, -(3/11) eps)`, exact Frobenius
       squared floor `(108 / 121) * eps^2`, and exact eigenvalue spread `(12 / 11) * |eps|`.
    2. For EVERY nonzero static bias `eps != 0`, `0 < acqbFrobSq4 (ullbBiasedEpochAvg eps)`.
    3. Impossibility of erasing static bias by cyclic `O(1/T)` averaging: for ANY `eps != 0`, ANY
       horizon `T > 0` with `3 <= T * |eps|`, and ANY partial-epoch remainder `R` obeying the
       unitary `2 / T^2` envelope, `acqbFrobSq4 (ullbBiasedEpochAvg eps + R) >= (27 / 121) * eps^2 > 0`.
    4. Exact symmetry-protection ceiling: clearing target spread `(12 / 11) * |eps| <= delta`
       forces `|eps| <= (11 / 12) * delta` (`8.322e-12` at Crab synchrotron scale). -/
theorem thm_ullb_static_rate_bias_nonvanishing_floor :
    (∀ eps : ℝ,
      (∑ f : Fin 12, ullbBiasedStepWeight eps f) = 12 ∧
      ullbBiasedEpochAvg eps =
        Matrix.diagonal ![(9 / 11 : ℝ) * eps, -(3 / 11 : ℝ) * eps,
          -(3 / 11 : ℝ) * eps, -(3 / 11 : ℝ) * eps] ∧
      acqbFrobSq4 (ullbBiasedEpochAvg eps) = (108 / 121 : ℝ) * eps ^ 2 ∧
      |(12 / 11 : ℝ) * eps| = (12 / 11 : ℝ) * |eps|) ∧
    (∀ eps : ℝ, eps ≠ 0 → 0 < acqbFrobSq4 (ullbBiasedEpochAvg eps)) ∧
    (∀ (eps T : ℝ) (R : Matrix (Fin 4) (Fin 4) ℝ),
      eps ≠ 0 → 0 < T → 3 ≤ T * |eps| →
      acqbFrobSq4 R ≤ 2 / T ^ 2 →
      (27 / 121 : ℝ) * eps ^ 2 ≤ acqbFrobSq4 (ullbBiasedEpochAvg eps + R) ∧
      0 < acqbFrobSq4 (ullbBiasedEpochAvg eps + R)) ∧
    (∀ (eps delta : ℝ),
      (12 / 11 : ℝ) * |eps| ≤ delta ↔ |eps| ≤ (11 / 12 : ℝ) * delta) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro eps
    have hLncl := thm_lncl_static_rate_bias_floor.1 eps
    refine ⟨?_, ?_, ?_, hLncl.2.2.2.1⟩
    · simp only [Fin.sum_univ_succ, ullbBiasedStepWeight]
      simp
      ring
    · rw [ullb_biasedEpochAvg_eq_lncl]
      exact hLncl.2.1
    · rw [ullb_biasedEpochAvg_eq_lncl]
      exact hLncl.2.2.2.2
  · intro eps hNe
    rw [ullb_biasedEpochAvg_eq_lncl, (thm_lncl_static_rate_bias_floor.1 eps).2.2.2.2]
    have hSqPos : 0 < eps ^ 2 := sq_pos_of_ne_zero hNe
    positivity
  · intro eps T R hNe hT hLarge hR
    have hTSqPos : 0 < T ^ 2 := sq_pos_of_pos hT
    have hAbsSq : |eps| ^ 2 = eps ^ 2 := sq_abs eps
    have hMulSq : 9 ≤ T ^ 2 * eps ^ 2 := by
      have h1 : (3 : ℝ) ^ 2 ≤ (T * |eps|) ^ 2 := by nlinarith
      have h2 : (T * |eps|) ^ 2 = T ^ 2 * eps ^ 2 := by
        rw [mul_pow, hAbsSq]
      linarith
    have hRBound : acqbFrobSq4 R ≤ (27 / 121 : ℝ) * eps ^ 2 := by
      have hDiv : 2 / T ^ 2 ≤ (27 / 121 : ℝ) * eps ^ 2 := by
        rw [div_le_iff₀ hTSqPos]
        have hSqPos : 0 < eps ^ 2 := sq_pos_of_ne_zero hNe
        nlinarith
      exact le_trans hR hDiv
    rw [ullb_biasedEpochAvg_eq_lncl]
    have hFloor := thm_lncl_static_rate_bias_floor.2.2.2 eps R hRBound
    have hPos : 0 < (27 / 121 : ℝ) * eps ^ 2 := by
      have hSqPos : 0 < eps ^ 2 := sq_pos_of_ne_zero hNe
      positivity
    exact ⟨hFloor, lt_of_lt_of_le hPos hFloor⟩
  · intro eps delta
    constructor <;> intro h <;> linarith

/-! ## Section 5: Exact Fixed-Clock vs Purely Unitary 12-Frame Cycle Separation -/

/-- Fixed single-frame clock time-averaged traceless quadrupole tensor over `T` identical beats. -/
noncomputable def ullbFixedClockAvg (f0 : Fin 12) (T : ℕ) : Matrix (Fin 4) (Fin 4) ℝ :=
  (1 / (T : ℝ)) • ∑ _t : Fin T, acqbFrameTraceless f0

/-- Headline Theorem 5 (Fixed-Clock vs Purely Unitary 12-Frame Cycle Separation):
    1. Fixed single-frame clock persistence: for EVERY `f0 : Fin 12` and EVERY `T > 0`,
       `ullbFixedClockAvg f0 T = acqbFrameTraceless f0` with constant `O(1)` Frobenius squared
       norm `3 / 4` independent of `T`.
    2. Exact epoch annihilation vs fixed clock: at EVERY complete epoch `T = 12 * m` (`m > 0`) and
       EVERY starting offset `f0 : Fin 12`, `ullbCyclicRunningAvg f0 (12 * m) = 0` with Frobenius
       squared norm `0 < 3 / 4 = acqbFrobSq4 (ullbFixedClockAvg f0 (12 * m))`.
    3. Strict universal partial-epoch separation: for EVERY `T >= 2` and EVERY `f0 : Fin 12`,
       `acqbFrobSq4 (ullbCyclicRunningAvg f0 T) <= 2 / T^2 < 3 / 4`, strictly beating the fixed
       clock from beat 2 onward and beating the classical 2-boundary urn worst-case bound
       `12 / T^2` by an exact factor of `6` for every `T > 0`.
    4. Quadratic horizon compression vs i.i.d. at Crab synchrotron scale (`0 < delta <= 10^(-11)`):
       using the explicit rational worst-case horizon `T_u = (3 / 2) / delta` (which strictly clears
       `2 / T_u^2 = (8 / 9) delta^2 < delta^2`), the purely unitary 12-frame register compresses
       the i.i.d. Frobenius RMS horizon `T_iid = (3 / 4) / delta^2` by strictly more than
       `5 * 10^10 x` (bridged directly to `thm_lncl_quadratic_horizon_compression`). -/
theorem thm_ullb_fixed_clock_vs_unitary_cycle_separation :
    (∀ (f0 : Fin 12) (T : ℕ), 0 < T →
      ullbFixedClockAvg f0 T = acqbFrameTraceless f0 ∧
      acqbFrobSq4 (ullbFixedClockAvg f0 T) = 3 / 4) ∧
    (∀ (f0 : Fin 12) (m : ℕ), 0 < m →
      ullbCyclicRunningAvg f0 (12 * m) = 0 ∧
      acqbFrobSq4 (ullbCyclicRunningAvg f0 (12 * m)) = 0 ∧
      acqbFrobSq4 (ullbCyclicRunningAvg f0 (12 * m)) <
        acqbFrobSq4 (ullbFixedClockAvg f0 (12 * m))) ∧
    (∀ (f0 : Fin 12) (T : ℕ), 2 ≤ T →
      acqbFrobSq4 (ullbCyclicRunningAvg f0 T) ≤ 2 / ((T : ℝ) ^ 2) ∧
      2 / ((T : ℝ) ^ 2) < 3 / 4 ∧
      (12 / ((T : ℝ) ^ 2)) / (2 / ((T : ℝ) ^ 2)) = 6) ∧
    (∀ delta : ℝ, 0 < delta → delta ≤ 1 / (10 : ℝ) ^ 11 →
      2 / ((3 / 2 : ℝ) / delta) ^ 2 < delta ^ 2 ∧
      ((3 / 4 : ℝ) / delta ^ 2) / ((3 / 2 : ℝ) / delta) = (1 / 2 : ℝ) / delta ∧
      (5 * (10 : ℝ) ^ 10) * ((3 / 2 : ℝ) / delta) ≤ (3 / 4 : ℝ) / delta ^ 2) := by
  have hFixed : ∀ (f0 : Fin 12) (T : ℕ), 0 < T →
      ullbFixedClockAvg f0 T = acqbFrameTraceless f0 ∧
      acqbFrobSq4 (ullbFixedClockAvg f0 T) = 3 / 4 := by
    intro f0 T hT
    have hTNe : (T : ℝ) ≠ 0 := by exact_mod_cast (ne_of_gt hT)
    have hEq : ullbFixedClockAvg f0 T = acqbFrameTraceless f0 := by
      ext i j
      unfold ullbFixedClockAvg
      rw [Matrix.smul_apply, Matrix.sum_apply, Finset.sum_const, Finset.card_univ,
        Fintype.card_fin, nsmul_eq_mul, smul_eq_mul]
      field_simp [hTNe]
    refine ⟨hEq, ?_⟩
    rw [hEq]
    exact (thm_acqb_iid_martingale_variance_and_crab_horizon.1 f0).2
  refine ⟨hFixed, ?_, ?_, ?_⟩
  · intro f0 m hm
    have hPos : 0 < 12 * m := by omega
    have hZero : ullbCyclicRunningAvg f0 (12 * m) = 0 := by
      unfold ullbCyclicRunningAvg ullbCyclicPartialSum
      rw [ullb_multi_epoch_sum_zero f0 m, smul_zero]
    have hFrob0 : acqbFrobSq4 (ullbCyclicRunningAvg f0 (12 * m)) = 0 := by
      rw [hZero]
      unfold acqbFrobSq4
      simp
    refine ⟨hZero, hFrob0, ?_⟩
    rw [hFrob0, (hFixed f0 (12 * m) hPos).2]
    norm_num
  · intro f0 T hT2
    have hTPos : 0 < T := by omega
    have hTReal : (2 : ℝ) ≤ (T : ℝ) := by exact_mod_cast hT2
    have hTSqPos : (0 : ℝ) < (T : ℝ) ^ 2 := by nlinarith
    have hTSqNe : (T : ℝ) ^ 2 ≠ 0 := ne_of_gt hTSqPos
    refine ⟨thm_ullb_partial_epoch_o_inv_t_envelope_bound.2.1.2.2 f0 T hTPos, ?_, ?_⟩
    · rw [div_lt_iff₀ hTSqPos]
      nlinarith
    · field_simp [hTSqNe]
      norm_num
  · intro delta hd hDel
    have hdNe : delta ≠ 0 := ne_of_gt hd
    have hClear : 2 / ((3 / 2 : ℝ) / delta) ^ 2 = (8 / 9 : ℝ) * delta ^ 2 := by
      field_simp [hdNe]
      ring
    have hRatio :=
      (thm_lncl_quadratic_horizon_compression.1 (3 / 2) (3 / 4) delta
        (by norm_num) (by norm_num) hd).1
    have hComp :=
      thm_lncl_quadratic_horizon_compression.2.1 (3 / 2) (3 / 4) delta (5 * (10 : ℝ) ^ 10)
        (by norm_num) (by norm_num) hd (by positivity)
        (le_trans hDel (by norm_num))
    refine ⟨?_, ?_, hComp⟩
    · rw [hClear]
      have hSqPos : 0 < delta ^ 2 := sq_pos_of_pos hd
      linarith
    · rw [hRatio]
      ring

end UnitaryLocalLorentzBalancing
end Vibe

end
