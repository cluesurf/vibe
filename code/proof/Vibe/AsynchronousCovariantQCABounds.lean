module

public import Vibe.Algebra
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Basic.Real.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.GroupTheory.Perm.Basic

import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Asynchronous and Quenched Multi-Frame Covariant QCA Lorentz Bounds

Scope: Exact 12-frame `4 x 4` symmetric slicing tensor `T(w) = ∑_{f : Fin 12} w_f u_f u_f^T`,
exact 3-triality orthogonal Frobenius norm-squared identity across all 12 `W(F_4)` frames
(`f = 0..11`, zero blind spots), exact single-draw Frobenius variance `3 / 4` and matrix-valued
martingale-difference law `E[||avg_T||_F^2] = v / T`, exact Popoviciu eigenvalue-spread lower bound
`∑ λ_i^2 <= (λ_max - λ_min)^2` yielding the general symbolic horizon threshold
`T >= (3 / 4) * (dcOh / eps)^2`, exact epoch-balance isotropy `T(1/12) = (1/4) I_4` and quartic
collapse `I_4(k) + I_4(H_+ k) + I_4(H_- k) = (3/2) |k|^4` for arbitrary Fisher-Yates permutations
`Equiv.Perm (Fin 12)`, algebraic palindromic / Yoshida (`s_2 < 0`) / binary `TM_3` / base-12 `PTM_2`
commutator-coefficient identities with a `2 x 2` nonzero quadratic residual witness, derived
graph-metric causal-diamond light-cone preservation instantiated on a concrete 1D nearest-neighbor
`Vibe.Ninth` asynchronous QCA, and the general symbolic dichotomy separating `O(T^{-1/2})` i.i.d.
schedules from balanced `O(a^2)` and `O(a^4)` schedules.
Does not prove: Non-perturbative multi-loop renormalization beyond 1-loop dispersion, full
exponential Baker-Campbell-Hausdorff series convergence or the full operator Sheng-Suzuki no-go
theorem, or a microscopic local self-balancing mechanism generating balanced permutation epochs
from uncorrelated local asynchronous updates without global synchronization.

Lean `4.35.0` + Mathlib `v4.35.0` formalization of five substantive public headline theorems paired
with `code/compute/physics/async-covariant-qca-rust/` and
`test/verify/asynchronous-covariant-qca-bounds.ts`:

1. `Vibe.AsynchronousCovariantQCABounds.thm_acqb_iid_martingale_variance_and_crab_horizon`:
   Proves exact single-frame indicator variance `11 / 144` and traceless `4 x 4` tensor Frobenius
   norm squared `3 / 4` for every `f : Fin 12`, exact scalar and `4 x 4` matrix martingale-difference
   variance additivity `v / T`, exact Popoviciu traceless 4-eigenvalue spread bound
   `∑ λ_i^2 <= (λ_max - λ_min)^2`, and the general symbolic horizon lower bound
   `T >= (3 / 4) * (dcOh / eps)^2`.
2. `Vibe.AsynchronousCovariantQCABounds.thm_acqb_balanced_permutation_epoch_zero_imbalance`:
   Proves that arbitrary concatenations of `N >= 1` permutations `Equiv.Perm (Fin 12)` yield exact
   empirical weight `1 / 12`, exact isotropic `4 x 4` slicing tensor `T(w) = (1 / 4) I_4`, zero
   traceless Frobenius norm across all 12 frames, the universal 3-triality orthogonal Frobenius
   identity for arbitrary `w : Fin 12 -> R`, and the exact `W(F_4)` 3-triality quartic identity.
3. `Vibe.AsynchronousCovariantQCABounds.thm_acqb_palindromic_and_pte_bch_commutator_cancellation`:
   Proves algebraic `O(a)` anti-symmetric commutator defect vanishing for palindromic matrix lists,
   the 3-step Yoshida weight system forcing `s_2 < 0`, finite power-sum moment identities for
   binary `TM_3` (`Fin 8`, degrees `0, 1, 2`) and base-12 `PTM_2` (`144` steps, degrees `0, 1`)
   annihilating the corresponding algebraic commutator sums, and a `2 x 2` nonzero witness for
   `[Delta, [H_bar, Delta]]`.
4. `Vibe.AsynchronousCovariantQCABounds.thm_acqb_asynchronous_causal_diamond_lightcone`:
   Derives 1-hop support expansion from the graph triangle inequality and 1-ball stencil dependence,
   proves the asynchronous schedule semigroup law and general causal-diamond support preservation
   `R + sched.length < d x0 y -> acqbApplySched F sched psi y = 0`, and instantiates the result on
   a concrete 1D nearest-neighbor 2-component QCA over `Z` with `Vibe.Ninth` amplitudes plus its
   `Vibe.iter` fixed-frame corollary.
5. `Vibe.AsynchronousCovariantQCABounds.thm_acqb_sharp_asynchronous_lorentz_dichotomy`:
   Proves the general symbolic dichotomy parameterized by `(dcOh, eps, C2, C4, a, T)`: i.i.d.
   schedules strictly exceed `eps^2` for every `0 < T < (3 / 4) * (dcOh / eps)^2`, balanced epochs
   kill `O(a^0)` tensor anisotropy and clear `eps` whenever `a^2 <= eps / C2`, `O(a^4)` schedules
   clear `eps` whenever `a^4 <= eps / C4` with `a^4 < a^2` on `(0, 1)`, and any `c / sqrt(T)` noise
   floor requires `T >= (c / eps)^2`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace AsynchronousCovariantQCABounds

open Matrix

/-! ## Section 1: Exact 12-Frame `4 x 4` Tensor, Martingale Variance & Symbolic Horizon Bound -/

/-- Uniform average of a real observable over a finite sample space `Fin S`. -/
noncomputable def acqbSampleMean {S : ℕ} (f : Fin S → ℝ) : ℝ :=
  (∑ ω : Fin S, f ω) / (S : ℝ)

/-- Time-averaged real martingale-difference sum `(1 / T) * ∑_{t : Fin T} X t ω`. -/
noncomputable def acqbTimeAvg {T S : ℕ} (X : Fin T → Fin S → ℝ) (ω : Fin S) : ℝ :=
  (∑ t : Fin T, X t ω) / (T : ℝ)

/-- Frobenius inner product on `4 x 4` real matrices. -/
def acqbFrobInner4 (A B : Matrix (Fin 4) (Fin 4) ℝ) : ℝ :=
  ∑ i : Fin 4, ∑ j : Fin 4, A i j * B i j

/-- Frobenius squared norm on `4 x 4` real matrices. -/
def acqbFrobSq4 (A : Matrix (Fin 4) (Fin 4) ℝ) : ℝ :=
  ∑ i : Fin 4, ∑ j : Fin 4, (A i j) ^ 2

/-- Time-averaged `4 x 4` real matrix observable `(1 / T) • ∑_{t : Fin T} M t ω`. -/
noncomputable def acqbMatTimeAvg {T S : ℕ}
    (M : Fin T → Fin S → Matrix (Fin 4) (Fin 4) ℝ) (ω : Fin S) : Matrix (Fin 4) (Fin 4) ℝ :=
  (1 / (T : ℝ)) • (∑ t : Fin T, M t ω)

/-- Exact single-draw multinomial indicator variance over `Fin 12` for frame `f`. -/
noncomputable def acqbFrameIndicatorVar (f : Fin 12) : ℝ :=
  (∑ j : Fin 12, ((if j = f then (1 : ℝ) else 0) - 1 / 12) ^ 2) / 12

/-- Exact 12 unit slicing-axis vectors `u_f ∈ ℝ^4` across the 3 `W(F_4)` Hurwitz trialities:
    `f = 0..3` standard basis `I_4`, `f = 4..7` rows of `H_+`, `f = 8..11` rows of `H_-`. -/
noncomputable def acqbFrameVec (f : Fin 12) : Fin 4 → ℝ :=
  match f.val with
  | 0 => ![1, 0, 0, 0]
  | 1 => ![0, 1, 0, 0]
  | 2 => ![0, 0, 1, 0]
  | 3 => ![0, 0, 0, 1]
  | 4 => ![1 / 2, 1 / 2, 1 / 2, 1 / 2]
  | 5 => ![1 / 2, -1 / 2, 1 / 2, -1 / 2]
  | 6 => ![1 / 2, 1 / 2, -1 / 2, -1 / 2]
  | 7 => ![1 / 2, -1 / 2, -1 / 2, 1 / 2]
  | 8 => ![1 / 2, 1 / 2, 1 / 2, -1 / 2]
  | 9 => ![1 / 2, -1 / 2, 1 / 2, 1 / 2]
  | 10 => ![1 / 2, 1 / 2, -1 / 2, 1 / 2]
  | _ => ![1 / 2, -1 / 2, -1 / 2, -1 / 2]

/-- Rank-1 symmetric outer product `u_f u_f^T ∈ Sym^2(ℝ^4)` for frame `f : Fin 12`. -/
noncomputable def acqbFrameOuter (f : Fin 12) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.of fun i j => acqbFrameVec f i * acqbFrameVec f j

/-- Traceless single-frame quadrupole tensor `Q_f = u_f u_f^T - (1 / 4) I_4`. -/
noncomputable def acqbFrameTraceless (f : Fin 12) : Matrix (Fin 4) (Fin 4) ℝ :=
  acqbFrameOuter f - (1 / 4 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ)

/-- Weighted `4 x 4` slicing tensor `T(w) = ∑_{f : Fin 12} w_f u_f u_f^T`. -/
noncomputable def acqbWeightedTensor (w : Fin 12 → ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  ∑ f : Fin 12, w f • acqbFrameOuter f

/-- Weighted traceless `4 x 4` slicing tensor `∑_{f : Fin 12} w_f (u_f u_f^T - (1 / 4) I_4)`. -/
noncomputable def acqbTracelessTensor (w : Fin 12 → ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  ∑ f : Fin 12, w f • acqbFrameTraceless f

/-- Total weight assigned to triality `t : Fin 3` (`p_t = ∑_{a : Fin 4} w_{4t + a}`). -/
def acqbTriWeight (w : Fin 12 → ℝ) (t : Fin 3) : ℝ :=
  ∑ a : Fin 4, w ⟨4 * t.val + a.val, by omega⟩

private theorem acqb_frameIndicatorVar_eq (f : Fin 12) :
    acqbFrameIndicatorVar f = 11 / 144 := by
  unfold acqbFrameIndicatorVar
  fin_cases f <;> simp [Fin.sum_univ_succ] <;> norm_num

private theorem acqb_frameTraceless_frobSq (f : Fin 12) :
    acqbFrobSq4 (acqbFrameTraceless f) = 3 / 4 := by
  unfold acqbFrobSq4 acqbFrameTraceless acqbFrameOuter
  fin_cases f <;>
    simp [acqbFrameVec, Fin.sum_univ_four, Matrix.one_apply] <;>
    norm_num

private theorem acqb_sum_sq_orthogonal {T S : ℕ} (X : Fin T → Fin S → ℝ)
    (hOrth : ∀ s t : Fin T, s ≠ t → ∑ ω : Fin S, X s ω * X t ω = 0) :
    ∑ ω : Fin S, (∑ t : Fin T, X t ω) ^ 2 =
      ∑ t : Fin T, ∑ ω : Fin S, (X t ω) ^ 2 := by
  calc
    ∑ ω : Fin S, (∑ t : Fin T, X t ω) ^ 2
        = ∑ ω : Fin S, ∑ s : Fin T, ∑ t : Fin T, X s ω * X t ω := by
          refine Finset.sum_congr rfl ?_
          intro ω _
          rw [sq, Finset.sum_mul]
          refine Finset.sum_congr rfl ?_
          intro s _
          rw [Finset.mul_sum]
    _ = ∑ s : Fin T, ∑ t : Fin T, ∑ ω : Fin S, X s ω * X t ω := by
          rw [Finset.sum_comm]
          refine Finset.sum_congr rfl ?_
          intro s _
          rw [Finset.sum_comm]
    _ = ∑ s : Fin T, ∑ ω : Fin S, X s ω * X s ω := by
          refine Finset.sum_congr rfl ?_
          intro s _
          rw [Finset.sum_eq_single s]
          · intro t _ hts
            exact hOrth s t (Ne.symm hts)
          · intro hAbs
            exact absurd (Finset.mem_univ s) hAbs
    _ = ∑ t : Fin T, ∑ ω : Fin S, (X t ω) ^ 2 := by
          refine Finset.sum_congr rfl ?_
          intro t _
          refine Finset.sum_congr rfl ?_
          intro ω _
          rw [sq]

private theorem acqb_sum_fin12 (g : Fin 12 → ℝ) :
    (∑ f : Fin 12, g f) =
      g 0 + g 1 + g 2 + g 3 + g 4 + g 5 + g 6 + g 7 + g 8 + g 9 + g 10 + g 11 := by
  simp [Fin.sum_univ_succ]
  ring

private theorem acqb_frobSq_sum_orthogonal {T S : ℕ}
    (M : Fin T → Fin S → Matrix (Fin 4) (Fin 4) ℝ)
    (hOrth : ∀ s t : Fin T, s ≠ t → ∑ ω : Fin S, acqbFrobInner4 (M s ω) (M t ω) = 0) :
    ∑ ω : Fin S, acqbFrobSq4 (∑ t : Fin T, M t ω) =
      ∑ t : Fin T, ∑ ω : Fin S, acqbFrobSq4 (M t ω) := by
  have hExpand : ∀ ω : Fin S,
      acqbFrobSq4 (∑ t : Fin T, M t ω) =
        ∑ s : Fin T, ∑ t : Fin T, acqbFrobInner4 (M s ω) (M t ω) := by
    intro ω
    unfold acqbFrobSq4 acqbFrobInner4
    calc
      ∑ i : Fin 4, ∑ j : Fin 4, ((∑ t : Fin T, M t ω) i j) ^ 2
          = ∑ i : Fin 4, ∑ j : Fin 4, ∑ s : Fin T, ∑ t : Fin T, M s ω i j * M t ω i j := by
            refine Finset.sum_congr rfl ?_
            intro i _
            refine Finset.sum_congr rfl ?_
            intro j _
            rw [Matrix.sum_apply, sq, Finset.sum_mul]
            refine Finset.sum_congr rfl ?_
            intro s _
            rw [Finset.mul_sum]
      _ = ∑ i : Fin 4, ∑ s : Fin T, ∑ j : Fin 4, ∑ t : Fin T, M s ω i j * M t ω i j := by
            refine Finset.sum_congr rfl ?_
            intro i _
            exact Finset.sum_comm
      _ = ∑ s : Fin T, ∑ i : Fin 4, ∑ j : Fin 4, ∑ t : Fin T, M s ω i j * M t ω i j :=
            Finset.sum_comm
      _ = ∑ s : Fin T, ∑ i : Fin 4, ∑ t : Fin T, ∑ j : Fin 4, M s ω i j * M t ω i j := by
            refine Finset.sum_congr rfl ?_
            intro s _
            refine Finset.sum_congr rfl ?_
            intro i _
            exact Finset.sum_comm
      _ = ∑ s : Fin T, ∑ t : Fin T, ∑ i : Fin 4, ∑ j : Fin 4, M s ω i j * M t ω i j := by
            refine Finset.sum_congr rfl ?_
            intro s _
            exact Finset.sum_comm
  calc
    ∑ ω : Fin S, acqbFrobSq4 (∑ t : Fin T, M t ω)
        = ∑ ω : Fin S, ∑ s : Fin T, ∑ t : Fin T, acqbFrobInner4 (M s ω) (M t ω) := by
          refine Finset.sum_congr rfl ?_
          intro ω _
          exact hExpand ω
    _ = ∑ s : Fin T, ∑ t : Fin T, ∑ ω : Fin S, acqbFrobInner4 (M s ω) (M t ω) := by
          rw [Finset.sum_comm]
          refine Finset.sum_congr rfl ?_
          intro s _
          rw [Finset.sum_comm]
    _ = ∑ s : Fin T, ∑ ω : Fin S, acqbFrobInner4 (M s ω) (M s ω) := by
          refine Finset.sum_congr rfl ?_
          intro s _
          rw [Finset.sum_eq_single s]
          · intro t _ hts
            exact hOrth s t (Ne.symm hts)
          · intro hAbs
            exact absurd (Finset.mem_univ s) hAbs
    _ = ∑ t : Fin T, ∑ ω : Fin S, acqbFrobSq4 (M t ω) := by
          refine Finset.sum_congr rfl ?_
          intro t _
          refine Finset.sum_congr rfl ?_
          intro ω _
          unfold acqbFrobInner4 acqbFrobSq4
          refine Finset.sum_congr rfl ?_
          intro i _
          refine Finset.sum_congr rfl ?_
          intro j _
          rw [sq]

private theorem acqb_popoviciu_traceless_4 (lam : Fin 4 → ℝ) (lmin lmax : ℝ)
    (hTr : ∑ i : Fin 4, lam i = 0)
    (hBnd : ∀ i : Fin 4, lmin ≤ lam i ∧ lam i ≤ lmax) :
    ∑ i : Fin 4, (lam i) ^ 2 ≤ (lmax - lmin) ^ 2 := by
  have hEach : ∀ i : Fin 4, (lam i) ^ 2 ≤ (lmax + lmin) * lam i - lmax * lmin := by
    intro i
    obtain ⟨hLo, hHi⟩ := hBnd i
    have hProd : 0 ≤ (lmax - lam i) * (lam i - lmin) := mul_nonneg (by linarith) (by linarith)
    nlinarith
  have hSum : ∑ i : Fin 4, (lam i) ^ 2 ≤ ∑ i : Fin 4, ((lmax + lmin) * lam i - lmax * lmin) :=
    Finset.sum_le_sum fun i _ => hEach i
  have hRhs :
      ∑ i : Fin 4, ((lmax + lmin) * lam i - lmax * lmin) = -4 * lmax * lmin := by
    rw [Finset.sum_sub_distrib, ← Finset.mul_sum, hTr, mul_zero, zero_sub]
    simp [Finset.sum_const, Finset.card_univ, Fintype.card_fin]
    ring
  have hSq : 0 ≤ (lmax + lmin) ^ 2 := sq_nonneg (lmax + lmin)
  nlinarith

/-- Headline Theorem 1 (Exact `4 x 4` Tensor Martingale Variance, Popoviciu Spread & Horizon Bound):
    1. Every `W(F_4)` frame `f : Fin 12` has exact single-draw indicator variance `11 / 144` and
       exact traceless `4 x 4` tensor Frobenius norm squared `||u_f u_f^T - (1/4) I_4||_F^2 = 3 / 4`.
    2. For any `T >= 1` pairwise-orthogonal martingale differences of common second moment `v`,
       both real scalar observables and `4 x 4` traceless tensor observables obey exact
       `E[||avg_T||^2] = v / T`.
    3. Popoviciu traceless 4-eigenvalue spread bound: any real traceless 4-tuple `(λ_i)` bounded in
       `[λ_min, λ_max]` satisfies `∑ λ_i^2 <= (λ_max - λ_min)^2`, linking `||T(w) - (1/4) I_4||_F`
       directly to the eigenvalue spread `λ_max - λ_min`.
    4. General symbolic horizon threshold: any target tolerance `eps > 0` and single-frame splitting
       `dcOh > 0` obeying `((3 / 4) / T) * dcOh^2 <= eps^2` requires `T >= (3 / 4) * (dcOh / eps)^2`. -/
theorem thm_acqb_iid_martingale_variance_and_crab_horizon :
    (∀ f : Fin 12,
      acqbFrameIndicatorVar f = 11 / 144 ∧ acqbFrobSq4 (acqbFrameTraceless f) = 3 / 4) ∧
    (∀ {T S : ℕ} (X : Fin T → Fin S → ℝ) (v : ℝ),
      0 < T → 0 < S →
      (∀ s t : Fin T, s ≠ t → ∑ ω : Fin S, X s ω * X t ω = 0) →
      (∀ t : Fin T, acqbSampleMean (fun ω => (X t ω) ^ 2) = v) →
      acqbSampleMean (fun ω => (acqbTimeAvg X ω) ^ 2) = v / (T : ℝ)) ∧
    (∀ {T S : ℕ} (M : Fin T → Fin S → Matrix (Fin 4) (Fin 4) ℝ) (v : ℝ),
      0 < T → 0 < S →
      (∀ s t : Fin T, s ≠ t → ∑ ω : Fin S, acqbFrobInner4 (M s ω) (M t ω) = 0) →
      (∀ t : Fin T, acqbSampleMean (fun ω => acqbFrobSq4 (M t ω)) = v) →
      acqbSampleMean (fun ω => acqbFrobSq4 (acqbMatTimeAvg M ω)) = v / (T : ℝ)) ∧
    (∀ (lam : Fin 4 → ℝ) (lmin lmax : ℝ),
      ∑ i : Fin 4, lam i = 0 →
      (∀ i : Fin 4, lmin ≤ lam i ∧ lam i ≤ lmax) →
      ∑ i : Fin 4, (lam i) ^ 2 ≤ (lmax - lmin) ^ 2) ∧
    (∀ (dcOh eps T : ℝ),
      0 < dcOh → 0 < eps → 0 < T →
      ((3 / 4 : ℝ) / T) * dcOh ^ 2 ≤ eps ^ 2 →
      (3 / 4 : ℝ) * (dcOh / eps) ^ 2 ≤ T) := by
  refine ⟨fun f => ⟨acqb_frameIndicatorVar_eq f, acqb_frameTraceless_frobSq f⟩, ?_, ?_,
    acqb_popoviciu_traceless_4, ?_⟩
  · intro T S X v hT hS hOrth hVar
    have hTNe : (T : ℝ) ≠ 0 := by exact_mod_cast (ne_of_gt hT)
    have hSNe : (S : ℝ) ≠ 0 := by exact_mod_cast (ne_of_gt hS)
    unfold acqbSampleMean acqbTimeAvg
    have hPull :
        (∑ ω : Fin S, ((∑ t : Fin T, X t ω) / (T : ℝ)) ^ 2) =
          (∑ ω : Fin S, (∑ t : Fin T, X t ω) ^ 2) / ((T : ℝ) ^ 2) := by
      rw [div_eq_mul_inv, Finset.sum_mul]
      refine Finset.sum_congr rfl ?_
      intro ω _
      rw [div_pow, div_eq_mul_inv]
    rw [hPull, acqb_sum_sq_orthogonal X hOrth]
    have hEach : ∀ t : Fin T, ∑ ω : Fin S, (X t ω) ^ 2 = v * (S : ℝ) := by
      intro t
      have ht := hVar t
      unfold acqbSampleMean at ht
      have hMul := congrArg (fun z => z * (S : ℝ)) ht
      simpa [div_mul_cancel₀ _ hSNe] using hMul
    have hSum : (∑ t : Fin T, ∑ ω : Fin S, (X t ω) ^ 2) = (T : ℝ) * (v * (S : ℝ)) := by
      simp [hEach, Finset.sum_const, Finset.card_univ, Fintype.card_fin]
    rw [hSum]
    field_simp [hTNe, hSNe]
  · intro T S M v hT hS hOrth hVar
    have hTNe : (T : ℝ) ≠ 0 := by exact_mod_cast (ne_of_gt hT)
    have hSNe : (S : ℝ) ≠ 0 := by exact_mod_cast (ne_of_gt hS)
    unfold acqbSampleMean acqbMatTimeAvg
    have hPull :
        (∑ ω : Fin S, acqbFrobSq4 ((1 / (T : ℝ)) • ∑ t : Fin T, M t ω)) =
          (∑ ω : Fin S, acqbFrobSq4 (∑ t : Fin T, M t ω)) / ((T : ℝ) ^ 2) := by
      have hRhs :
          (∑ ω : Fin S, acqbFrobSq4 (∑ t : Fin T, M t ω)) / ((T : ℝ) ^ 2) =
            ∑ ω : Fin S, acqbFrobSq4 (∑ t : Fin T, M t ω) * ((T : ℝ) ^ 2)⁻¹ := by
        rw [div_eq_mul_inv, Finset.sum_mul]
      rw [hRhs]
      refine Finset.sum_congr rfl ?_
      intro ω _
      unfold acqbFrobSq4
      calc
        ∑ i : Fin 4, ∑ j : Fin 4, (((1 / (T : ℝ)) • ∑ t : Fin T, M t ω) i j) ^ 2
            = ∑ i : Fin 4, ∑ j : Fin 4, (((∑ t : Fin T, M t ω) i j) ^ 2 * ((T : ℝ) ^ 2)⁻¹) := by
              refine Finset.sum_congr rfl ?_
              intro i _
              refine Finset.sum_congr rfl ?_
              intro j _
              simp only [Matrix.smul_apply, smul_eq_mul]
              ring
        _ = (∑ i : Fin 4, ∑ j : Fin 4, ((∑ t : Fin T, M t ω) i j) ^ 2) * ((T : ℝ) ^ 2)⁻¹ := by
              rw [Finset.sum_mul]
              refine Finset.sum_congr rfl ?_
              intro i _
              rw [Finset.sum_mul]
    rw [hPull, acqb_frobSq_sum_orthogonal M hOrth]
    have hEach : ∀ t : Fin T, ∑ ω : Fin S, acqbFrobSq4 (M t ω) = v * (S : ℝ) := by
      intro t
      have ht := hVar t
      unfold acqbSampleMean at ht
      have hMul := congrArg (fun z => z * (S : ℝ)) ht
      simpa [div_mul_cancel₀ _ hSNe] using hMul
    have hSum : (∑ t : Fin T, ∑ ω : Fin S, acqbFrobSq4 (M t ω)) = (T : ℝ) * (v * (S : ℝ)) := by
      simp [hEach, Finset.sum_const, Finset.card_univ, Fintype.card_fin]
    rw [hSum]
    field_simp [hTNe, hSNe]
  · intro dcOh eps T hdc heps hT hBound
    have hEpsSqPos : 0 < eps ^ 2 := sq_pos_of_pos heps
    have hRewrite : ((3 / 4 : ℝ) * dcOh ^ 2) / T ≤ eps ^ 2 := by
      have hEq : ((3 / 4 : ℝ) / T) * dcOh ^ 2 = ((3 / 4 : ℝ) * dcOh ^ 2) / T := by ring
      linarith
    have hMul : (3 / 4 : ℝ) * dcOh ^ 2 ≤ eps ^ 2 * T := (div_le_iff₀ hT).mp hRewrite
    have hStep : (3 / 4 : ℝ) * (dcOh / eps) ^ 2 = ((3 / 4 : ℝ) * dcOh ^ 2) / eps ^ 2 := by
      rw [div_pow]
      ring
    rw [hStep, div_le_iff₀ hEpsSqPos]
    linarith

/-! ## Section 2: Fisher-Yates Block-Balanced Permutation Epoch Isotropy & 12-Frame Tensor Identity -/

/-- Empirical count of frame `f` inside one 12-frame permutation `π`. -/
def acqbPermFrameCount (π : Equiv.Perm (Fin 12)) (f : Fin 12) : ℝ :=
  ∑ i : Fin 12, if π i = f then (1 : ℝ) else 0

/-- Empirical frame weight over `N` arbitrary independent 12-frame permutation epochs. -/
noncomputable def acqbEpochFrameWeight {N : ℕ}
    (πs : Fin N → Equiv.Perm (Fin 12)) (f : Fin 12) : ℝ :=
  (∑ e : Fin N, acqbPermFrameCount (πs e) f) / (12 * (N : ℝ))

/-- Euclidean squared norm on `ℝ^4`. -/
def acqbNormSq4 (k : Fin 4 → ℝ) : ℝ :=
  ∑ mu : Fin 4, k mu ^ 2

/-- Quartic hypercubic invariant `I_4(k) = ∑_mu k_mu^4`. -/
def acqbI4 (k : Fin 4 → ℝ) : ℝ :=
  ∑ mu : Fin 4, k mu ^ 4

/-- First Hurwitz triality frame `H_+`. -/
noncomputable def acqbHPos (k : Fin 4 → ℝ) : Fin 4 → ℝ :=
  ![(k 0 + k 1 + k 2 + k 3) / 2,
    (k 0 - k 1 + k 2 - k 3) / 2,
    (k 0 + k 1 - k 2 - k 3) / 2,
    (k 0 - k 1 - k 2 + k 3) / 2]

/-- Second Hurwitz triality frame `H_-`. -/
noncomputable def acqbHNeg (k : Fin 4 → ℝ) : Fin 4 → ℝ :=
  ![(k 0 + k 1 + k 2 - k 3) / 2,
    (k 0 - k 1 + k 2 + k 3) / 2,
    (k 0 + k 1 - k 2 + k 3) / 2,
    (k 0 - k 1 - k 2 - k 3) / 2]

private theorem acqb_permFrameCount_eq_one (π : Equiv.Perm (Fin 12)) (f : Fin 12) :
    acqbPermFrameCount π f = 1 := by
  unfold acqbPermFrameCount
  rw [Finset.sum_eq_single (π.symm f)]
  · simp
  · intro i _ hne
    have hNe : π i ≠ f := by
      intro hEq
      apply hne
      calc
        i = π.symm (π i) := (π.symm_apply_apply i).symm
        _ = π.symm f := by rw [hEq]
    simp [hNe]
  · intro hAbs
    exact absurd (Finset.mem_univ (π.symm f)) hAbs

private theorem acqb_epochFrameWeight_eq {N : ℕ} (hN : 0 < N)
    (πs : Fin N → Equiv.Perm (Fin 12)) (f : Fin 12) :
    acqbEpochFrameWeight πs f = 1 / 12 := by
  unfold acqbEpochFrameWeight
  have hNNe : (N : ℝ) ≠ 0 := by exact_mod_cast (ne_of_gt hN)
  have hSum : (∑ e : Fin N, acqbPermFrameCount (πs e) f) = (N : ℝ) := by
    simp [acqb_permFrameCount_eq_one, Finset.sum_const, Finset.card_univ, Fintype.card_fin]
  rw [hSum]
  field_simp [hNNe]

private theorem acqb_uniform_weightedTensor :
    acqbWeightedTensor (fun _ => (1 / 12 : ℝ)) = (1 / 4 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ) := by
  ext i j
  simp only [acqbWeightedTensor, Matrix.sum_apply, Matrix.smul_apply, smul_eq_mul,
    acqbFrameOuter, Matrix.of_apply, Matrix.one_apply]
  rw [acqb_sum_fin12]
  fin_cases i <;> fin_cases j <;> simp [acqbFrameVec] <;> norm_num

private theorem acqb_traceless_frobSq_orthogonal (w : Fin 12 → ℝ) :
    acqbFrobSq4 (acqbTracelessTensor w) =
      ∑ t : Fin 3, ∑ a : Fin 4, (w ⟨4 * t.val + a.val, by omega⟩ - acqbTriWeight w t / 4) ^ 2 := by
  unfold acqbFrobSq4 acqbTracelessTensor acqbFrameTraceless acqbFrameOuter acqbTriWeight
  simp [Fin.sum_univ_succ, acqbFrameVec, Matrix.one_apply]
  ring

/-- Headline Theorem 2 (Exact 12-Frame Tensor Isotropy and Orthogonal Decomposition):
    1. Every single 12-frame permutation `π : Equiv.Perm (Fin 12)` visits every frame exactly once.
    2. For every `N >= 1` and every sequence `πs : Fin N -> Equiv.Perm (Fin 12)` of independent
       permutations, the empirical frame weight is identically `1 / 12`, the full `4 x 4` slicing
       tensor equals `(1 / 4) I_4` identically, and its traceless Frobenius norm squared vanishes.
    3. Universal 3-triality orthogonal Frobenius identity for EVERY weight vector `w : Fin 12 -> R`
       (including all `f = 8..11` frames in `H_-` with zero blind spot):
       `||∑_f w_f (u_f u_f^T - (1/4) I_4)||_F^2 = ∑_{t=0}^2 ∑_{a=0}^3 (w_{4t+a} - p_t / 4)^2`.
    4. Exact `W(F_4)` 3-triality quartic isotropy identity
       `I_4(k) + I_4(H_+ k) + I_4(H_- k) = (3 / 2) * |k|^4`. -/
theorem thm_acqb_balanced_permutation_epoch_zero_imbalance :
    (∀ (π : Equiv.Perm (Fin 12)) (f : Fin 12), acqbPermFrameCount π f = 1) ∧
    (∀ {N : ℕ}, 0 < N → ∀ (πs : Fin N → Equiv.Perm (Fin 12)),
      (∀ f : Fin 12, acqbEpochFrameWeight πs f - 1 / 12 = 0) ∧
      acqbWeightedTensor (acqbEpochFrameWeight πs) =
        (1 / 4 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ) ∧
      acqbFrobSq4 (acqbTracelessTensor (acqbEpochFrameWeight πs)) = 0) ∧
    (∀ w : Fin 12 → ℝ,
      acqbFrobSq4 (acqbTracelessTensor w) =
        ∑ t : Fin 3, ∑ a : Fin 4,
          (w ⟨4 * t.val + a.val, by omega⟩ - acqbTriWeight w t / 4) ^ 2) ∧
    (∀ k : Fin 4 → ℝ,
      acqbI4 k + acqbI4 (acqbHPos k) + acqbI4 (acqbHNeg k) =
        (3 / 2 : ℝ) * (acqbNormSq4 k) ^ 2) := by
  refine ⟨acqb_permFrameCount_eq_one, ?_, acqb_traceless_frobSq_orthogonal, ?_⟩
  · intro N hN πs
    have hW : acqbEpochFrameWeight πs = fun _ => (1 / 12 : ℝ) := by
      funext f
      exact acqb_epochFrameWeight_eq hN πs f
    refine ⟨fun f => by rw [hW]; ring, ?_, ?_⟩
    · rw [hW]
      exact acqb_uniform_weightedTensor
    · rw [acqb_traceless_frobSq_orthogonal, hW]
      simp [acqbTriWeight]
  · intro k
    simp [acqbI4, acqbNormSq4, acqbHPos, acqbHNeg, Fin.sum_univ_four]
    ring

/-! ## Section 3: Algebraic Palindromic, Yoshida, and Prouhet-Tarry-Escott Commutator Identities -/

/-- Matrix sum along a finite schedule. -/
def acqbMatSum {n : ℕ} : List (Matrix (Fin n) (Fin n) ℝ) → Matrix (Fin n) (Fin n) ℝ
  | [] => 0
  | x :: xs => x + acqbMatSum xs

/-- Anti-symmetric `O(a)` algebraic commutator defect `∑_{i < j} (X_i X_j - X_j X_i)`. -/
def acqbMatCommDefect {n : ℕ} : List (Matrix (Fin n) (Fin n) ℝ) → Matrix (Fin n) (Fin n) ℝ
  | [] => 0
  | x :: xs => (x * acqbMatSum xs - acqbMatSum xs * x) + acqbMatCommDefect xs

/-- Matrix commutator `[A, B] = A B - B A`. -/
def acqbComm {n : ℕ} (A B : Matrix (Fin n) (Fin n) ℝ) : Matrix (Fin n) (Fin n) ℝ :=
  A * B - B * A

/-- Binary Thue-Morse depth-3 sign sequence `TM_3 = (+, -, -, +, -, +, +, -)` on `Fin 8`. -/
def acqbTm3Sign (k : Fin 8) : ℝ :=
  match k.val with
  | 0 => 1
  | 1 => -1
  | 2 => -1
  | 3 => 1
  | 4 => -1
  | 5 => 1
  | 6 => 1
  | _ => -1

/-- Base-12 Prouhet-Thue-Morse `m = 2` (`144`-step) symbol at index `12 * q + r`. -/
def acqbBase12Ptm2 (q r : Fin 12) : Fin 12 :=
  ⟨(q.val + r.val) % 12, Nat.mod_lt _ (by decide)⟩

/-- Explicit `2 x 2` witness `H_bar = sigma_z` and `Delta = sigma_x`. -/
def acqbSsHbar : Matrix (Fin 2) (Fin 2) ℝ := ![![1, 0], ![0, -1]]
def acqbSsDelta : Matrix (Fin 2) (Fin 2) ℝ := ![![0, 1], ![1, 0]]

private theorem acqb_matSum_append {n : ℕ}
    (L₁ L₂ : List (Matrix (Fin n) (Fin n) ℝ)) :
    acqbMatSum (L₁ ++ L₂) = acqbMatSum L₁ + acqbMatSum L₂ := by
  induction L₁ with
  | nil => simp [acqbMatSum]
  | cons x xs ih => simp only [List.cons_append, acqbMatSum, ih, add_assoc]

private theorem acqb_matSum_reverse {n : ℕ} (L : List (Matrix (Fin n) (Fin n) ℝ)) :
    acqbMatSum L.reverse = acqbMatSum L := by
  induction L with
  | nil => rfl
  | cons x xs ih =>
    rw [List.reverse_cons, acqb_matSum_append, ih]
    simp only [acqbMatSum, add_zero]
    rw [add_comm]

private theorem acqb_commDefect_append {n : ℕ}
    (L₁ L₂ : List (Matrix (Fin n) (Fin n) ℝ)) :
    acqbMatCommDefect (L₁ ++ L₂) =
      (acqbMatSum L₁ * acqbMatSum L₂ - acqbMatSum L₂ * acqbMatSum L₁) +
        acqbMatCommDefect L₁ + acqbMatCommDefect L₂ := by
  induction L₁ with
  | nil => simp [acqbMatCommDefect, acqbMatSum]
  | cons x xs ih =>
    simp only [List.cons_append, acqbMatCommDefect, acqb_matSum_append, acqbMatSum]
    rw [ih, mul_add, add_mul, add_mul, mul_add]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply]
    ring

private theorem acqb_commDefect_reverse {n : ℕ} (L : List (Matrix (Fin n) (Fin n) ℝ)) :
    acqbMatCommDefect L.reverse = -acqbMatCommDefect L := by
  induction L with
  | nil => simp [acqbMatCommDefect]
  | cons x xs ih =>
    rw [List.reverse_cons, acqb_commDefect_append, ih, acqb_matSum_reverse]
    simp only [acqbMatSum, acqbMatCommDefect, add_zero, mul_zero, zero_mul, sub_self]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.neg_apply]
    ring

private theorem acqb_commDefect_palindrome {n : ℕ} (L : List (Matrix (Fin n) (Fin n) ℝ)) :
    acqbMatCommDefect (L ++ L.reverse) = 0 := by
  rw [acqb_commDefect_append, acqb_matSum_reverse, acqb_commDefect_reverse]
  ext i j
  simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.neg_apply, Matrix.zero_apply]
  ring

private theorem acqb_tm3_moments :
    (∑ k : Fin 8, acqbTm3Sign k = 0) ∧
    (∑ k : Fin 8, (k.val : ℝ) * acqbTm3Sign k = 0) ∧
    (∑ k : Fin 8, ((k.val : ℝ) ^ 2) * acqbTm3Sign k = 0) := by
  refine ⟨?_, ?_, ?_⟩ <;> simp [Fin.sum_univ_eight, acqbTm3Sign] <;> norm_num

private theorem acqb_base12_ptm2_count_and_first_moment (f : Fin 12) :
    (∑ q : Fin 12, ∑ r : Fin 12, if acqbBase12Ptm2 q r = f then (1 : ℕ) else 0) = 12 ∧
    (∑ q : Fin 12, ∑ r : Fin 12,
      if acqbBase12Ptm2 q r = f then 12 * q.val + r.val else 0) = 858 := by
  have hInnerCount : ∀ q : Fin 12,
      (∑ r : Fin 12, if acqbBase12Ptm2 q r = f then (1 : ℕ) else 0) = 1 := by
    intro q
    let r0 : Fin 12 := ⟨(f.val + 12 - q.val) % 12, Nat.mod_lt _ (by decide)⟩
    rw [Finset.sum_eq_single r0]
    · have hEq : acqbBase12Ptm2 q r0 = f := by
        apply Fin.ext
        simp only [acqbBase12Ptm2, r0]
        omega
      simp [hEq]
    · intro r _ hne
      have hNe : acqbBase12Ptm2 q r ≠ f := by
        intro hEq
        apply hne
        have hVal := congrArg Fin.val hEq
        simp only [acqbBase12Ptm2] at hVal
        apply Fin.ext
        simp only [r0]
        omega
      simp [hNe]
    · intro hAbs
      exact absurd (Finset.mem_univ r0) hAbs
  have hInnerMom : ∀ q : Fin 12,
      (∑ r : Fin 12, if acqbBase12Ptm2 q r = f then 12 * q.val + r.val else 0) =
        12 * q.val + (f.val + 12 - q.val) % 12 := by
    intro q
    let r0 : Fin 12 := ⟨(f.val + 12 - q.val) % 12, Nat.mod_lt _ (by decide)⟩
    rw [Finset.sum_eq_single r0]
    · have hEq : acqbBase12Ptm2 q r0 = f := by
        apply Fin.ext
        simp only [acqbBase12Ptm2, r0]
        omega
      simp [hEq, r0]
    · intro r _ hne
      have hNe : acqbBase12Ptm2 q r ≠ f := by
        intro hEq
        apply hne
        have hVal := congrArg Fin.val hEq
        simp only [acqbBase12Ptm2] at hVal
        apply Fin.ext
        simp only [r0]
        omega
      simp [hNe]
    · intro hAbs
      exact absurd (Finset.mem_univ r0) hAbs
  constructor
  · simp [hInnerCount]
  · simp only [hInnerMom]
    fin_cases f <;> decide

/-- Headline Theorem 3 (Algebraic Palindromic, Yoshida, and PTE Moment Commutator Identities):
    Scope note: Proves algebraic commutator-sum and power-sum identities for finite schedules
    (not full exponential BCH series convergence or the full Sheng-Suzuki operator no-go theorem).
    1. Every palindromic matrix list `L ++ L.reverse` satisfies `acqbMatCommDefect = 0`.
    2. Real 3-step Yoshida weights (`2 s_1 + s_2 = 1`, `2 s_1^3 + s_2^3 = 0`) force `s_2 < 0`
       and cancel the quadratic `a^2 • E_3` algebraic residual identically.
    3. Binary `TM_3` (`Fin 8`) has vanishing degree-0, degree-1, and degree-2 power-sum moments,
       annihilating the linear-in-`Delta` algebraic sums multiplying `[H_bar, Delta]` and
       `[H_bar, [H_bar, Delta]]`.
    4. Base-12 `PTM_2` (`144` steps) gives every frame `f : Fin 12` exact count `12` and exact
       first power-sum moment `858` (independent of `f`).
    5. Concrete `2 x 2` witness: `[Delta, [H_bar, Delta]] != 0` for `H_bar = sigma_z, Delta = sigma_x`. -/
theorem thm_acqb_palindromic_and_pte_bch_commutator_cancellation :
    (∀ {n : ℕ} (L : List (Matrix (Fin n) (Fin n) ℝ)),
      acqbMatCommDefect (L ++ L.reverse) = 0) ∧
    (∀ (s1 s2 a : ℝ),
      2 * s1 + s2 = 1 → 2 * s1 ^ 3 + s2 ^ 3 = 0 →
      s2 < 0 ∧
      ∀ {n : ℕ} (Hbar E3 : Matrix (Fin n) (Fin n) ℝ),
        s1 • (Hbar + (s1 * a) ^ 2 • E3) +
          s2 • (Hbar + (s2 * a) ^ 2 • E3) +
          s1 • (Hbar + (s1 * a) ^ 2 • E3) = Hbar) ∧
    ((∑ k : Fin 8, acqbTm3Sign k = 0) ∧
      (∑ k : Fin 8, (k.val : ℝ) * acqbTm3Sign k = 0) ∧
      (∑ k : Fin 8, ((k.val : ℝ) ^ 2) * acqbTm3Sign k = 0) ∧
      ∀ {n : ℕ} (Hbar Delta : Matrix (Fin n) (Fin n) ℝ) (c0 c1 c2 : ℝ),
        (∑ k : Fin 8, ((2 * (k.val : ℝ) - 7) * acqbTm3Sign k) • acqbComm Hbar Delta) = 0 ∧
        (∑ k : Fin 8,
          ((c2 * (k.val : ℝ) ^ 2 + c1 * (k.val : ℝ) + c0) * acqbTm3Sign k) •
            acqbComm Hbar (acqbComm Hbar Delta)) = 0) ∧
    (∀ f : Fin 12,
      (∑ q : Fin 12, ∑ r : Fin 12, if acqbBase12Ptm2 q r = f then (1 : ℕ) else 0) = 12 ∧
      (∑ q : Fin 12, ∑ r : Fin 12,
        if acqbBase12Ptm2 q r = f then 12 * q.val + r.val else 0) = 858) ∧
    (acqbComm acqbSsDelta (acqbComm acqbSsHbar acqbSsDelta) ≠ 0) := by
  refine ⟨fun L => acqb_commDefect_palindrome L, ?_, ?_, acqb_base12_ptm2_count_and_first_moment, ?_⟩
  · intro s1 s2 a hSum1 hSum3
    have hs2Neg : s2 < 0 := by
      by_contra hGe
      have hs2Nn : 0 ≤ s2 := le_of_not_gt hGe
      have hS1Eq : 2 * s1 = 1 - s2 := by linarith
      have hExpand : 4 * (2 * s1 ^ 3 + s2 ^ 3) = (1 - s2) ^ 3 + 4 * s2 ^ 3 := by
        have hPow : 8 * s1 ^ 3 = (2 * s1) ^ 3 := by ring
        rw [show 4 * (2 * s1 ^ 3 + s2 ^ 3) = 8 * s1 ^ 3 + 4 * s2 ^ 3 by ring, hPow, hS1Eq]
      have hId : (1 - s2) ^ 3 + 4 * s2 ^ 3 = 3 * s2 ^ 3 + 3 * (s2 - 1 / 2) ^ 2 + 1 / 4 := by ring
      have hCubNn : 0 ≤ s2 ^ 3 := pow_nonneg hs2Nn 3
      have hSqNn : 0 ≤ (s2 - 1 / 2) ^ 2 := sq_nonneg (s2 - 1 / 2)
      linarith
    refine ⟨hs2Neg, ?_⟩
    intro n Hbar E3
    ext i j
    simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
    calc
      s1 * (Hbar i j + (s1 * a) ^ 2 * E3 i j) +
        s2 * (Hbar i j + (s2 * a) ^ 2 * E3 i j) +
        s1 * (Hbar i j + (s1 * a) ^ 2 * E3 i j)
          = (2 * s1 + s2) * Hbar i j + (2 * s1 ^ 3 + s2 ^ 3) * a ^ 2 * E3 i j := by ring
      _ = 1 * Hbar i j + 0 * a ^ 2 * E3 i j := by rw [hSum1, hSum3]
      _ = Hbar i j := by ring
  · obtain ⟨hM0, hM1, hM2⟩ := acqb_tm3_moments
    refine ⟨hM0, hM1, hM2, ?_⟩
    intro n Hbar Delta c0 c1 c2
    constructor
    · have hCoeff : (∑ k : Fin 8, (2 * (k.val : ℝ) - 7) * acqbTm3Sign k) = 0 := by
        have hSplit :
            (∑ k : Fin 8, (2 * (k.val : ℝ) - 7) * acqbTm3Sign k) =
              2 * (∑ k : Fin 8, (k.val : ℝ) * acqbTm3Sign k) -
                7 * (∑ k : Fin 8, acqbTm3Sign k) := by
          rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_sub_distrib]
          refine Finset.sum_congr rfl ?_
          intro k _
          ring
        rw [hSplit, hM1, hM0]
        ring
      ext i j
      simp only [Matrix.sum_apply, Matrix.smul_apply, smul_eq_mul, Matrix.zero_apply]
      rw [← Finset.sum_mul, hCoeff, zero_mul]
    · have hCoeff :
          (∑ k : Fin 8, (c2 * (k.val : ℝ) ^ 2 + c1 * (k.val : ℝ) + c0) * acqbTm3Sign k) = 0 := by
        have hSplit :
            (∑ k : Fin 8, (c2 * (k.val : ℝ) ^ 2 + c1 * (k.val : ℝ) + c0) * acqbTm3Sign k) =
              c2 * (∑ k : Fin 8, ((k.val : ℝ) ^ 2) * acqbTm3Sign k) +
                c1 * (∑ k : Fin 8, (k.val : ℝ) * acqbTm3Sign k) +
                c0 * (∑ k : Fin 8, acqbTm3Sign k) := by
          rw [Finset.mul_sum, Finset.mul_sum, Finset.mul_sum,
            ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
          refine Finset.sum_congr rfl ?_
          intro k _
          ring
        rw [hSplit, hM2, hM1, hM0]
        ring
      ext i j
      simp only [Matrix.sum_apply, Matrix.smul_apply, smul_eq_mul, Matrix.zero_apply]
      rw [← Finset.sum_mul, hCoeff, zero_mul]
  · intro hZero
    have hC01 : acqbComm acqbSsHbar acqbSsDelta 0 1 = 2 := by
      unfold acqbComm
      rw [Matrix.sub_apply, Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_two, Fin.sum_univ_two]
      simp only [acqbSsHbar, acqbSsDelta, Matrix.cons_val_zero, Matrix.cons_val_one]
      norm_num
    have hC10 : acqbComm acqbSsHbar acqbSsDelta 1 0 = -2 := by
      unfold acqbComm
      rw [Matrix.sub_apply, Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_two, Fin.sum_univ_two]
      simp only [acqbSsHbar, acqbSsDelta, Matrix.cons_val_zero, Matrix.cons_val_one]
      norm_num
    have h00 : acqbComm acqbSsDelta (acqbComm acqbSsHbar acqbSsDelta) 0 0 = 0 := by
      rw [hZero, Matrix.zero_apply]
    unfold acqbComm at h00
    rw [Matrix.sub_apply, Matrix.mul_apply, Matrix.mul_apply,
      Fin.sum_univ_two, Fin.sum_univ_two] at h00
    simp only [acqbSsDelta, Matrix.cons_val_zero, Matrix.cons_val_one, zero_mul, mul_zero,
      zero_add, one_mul, mul_one] at h00
    change acqbComm acqbSsHbar acqbSsDelta 1 0 - acqbComm acqbSsHbar acqbSsDelta 0 1 = 0 at h00
    linarith

/-! ## Section 4: Derived Graph-Metric & Concrete `Vibe.Ninth` Asynchronous Causal-Diamond Light Cone -/

/-- Apply an arbitrary finite asynchronous `Fin 12` frame schedule sequentially to a field state. -/
def acqbApplySched {V α : Type*} (F : Fin 12 → (V → α) → (V → α)) :
    List (Fin 12) → (V → α) → (V → α)
  | [], ψ => ψ
  | f :: fs, ψ => acqbApplySched F fs (F f ψ)

/-- Graph hop distance `|x - y|` on the 1D integer chain `ℤ`. -/
def acqbIntDist (x y : ℤ) : ℕ :=
  (x - y).natAbs

/-- Frame-dependent 18th-root-of-unity phase `ζ_18^f ∈ ℤ[ζ_9]` for `f : Fin 12`. -/
def acqbNinthPhase (f : Fin 12) : Vibe.Ninth :=
  Vibe.Ninth.pow Vibe.Ninth.zeta18 f.val

/-- Concrete 1D nearest-neighbor 2-component QCA step over `ℤ` with exact `Vibe.Ninth` amplitudes:
    component `0` shifts from `y - 1` and component `1` shifts from `y + 1`, mixed by frame-varying
    `ℤ[ζ_9]` coin phases `ζ_18^f`, `conj(ζ_18^f)`, and `ω`. -/
def acqbNinthQcaStep (f : Fin 12) (ψ : ℤ → Fin 2 → Vibe.Ninth) (y : ℤ) : Fin 2 → Vibe.Ninth
  | ⟨0, _⟩ =>
      Vibe.Ninth.mul (acqbNinthPhase f)
        (Vibe.Ninth.add (ψ (y - 1) 0) (Vibe.Ninth.mul Vibe.Ninth.omega (ψ (y - 1) 1)))
  | ⟨1, _⟩ =>
      Vibe.Ninth.mul (Vibe.Ninth.conj (acqbNinthPhase f))
        (Vibe.Ninth.sub (ψ (y + 1) 0) (Vibe.Ninth.mul Vibe.Ninth.omega (ψ (y + 1) 1)))

private theorem acqb_applySched_append {V α : Type*} (F : Fin 12 → (V → α) → (V → α))
    (s₁ s₂ : List (Fin 12)) (ψ : V → α) :
    acqbApplySched F (s₁ ++ s₂) ψ = acqbApplySched F s₂ (acqbApplySched F s₁ ψ) := by
  induction s₁ generalizing ψ with
  | nil => rfl
  | cons f fs ih =>
    simp only [List.cons_append, acqbApplySched]
    exact ih (F f ψ)

private theorem acqb_applySched_replicate {V α : Type} (F : Fin 12 → (V → α) → (V → α))
    (f : Fin 12) (t : ℕ) (ψ : V → α) :
    Vibe.iter (F f) t ψ = acqbApplySched F (List.replicate t f) ψ := by
  induction t generalizing ψ with
  | zero => rfl
  | succ k ih =>
    rw [List.replicate_succ, acqbApplySched, ← ih (F f ψ)]
    exact (Vibe.iter_comm (F f) k ψ).symm

private theorem acqb_stencil_to_local {V α : Type*} [Zero α] (d : V → V → ℕ) (x0 : V)
    (hTri : ∀ a b c : V, d a c ≤ d a b + d b c)
    (F : Fin 12 → (V → α) → (V → α))
    (hStencil : ∀ (f : Fin 12) (φ : V → α) (y : V),
      (∀ z : V, d z y ≤ 1 → φ z = 0) → F f φ y = 0)
    (f : Fin 12) (R : ℕ) (φ : V → α)
    (hSupp : ∀ y : V, R < d x0 y → φ y = 0)
    (y : V) (hy : R + 1 < d x0 y) :
    F f φ y = 0 := by
  apply hStencil f φ y
  intro z hzy
  have hTriStep := hTri x0 z y
  have hRlt : R < d x0 z := by omega
  exact hSupp z hRlt

private theorem acqb_causal_cone_from_stencil {V α : Type*} [Zero α] (d : V → V → ℕ) (x0 : V)
    (hTri : ∀ a b c : V, d a c ≤ d a b + d b c)
    (F : Fin 12 → (V → α) → (V → α))
    (hStencil : ∀ (f : Fin 12) (φ : V → α) (y : V),
      (∀ z : V, d z y ≤ 1 → φ z = 0) → F f φ y = 0)
    (sched : List (Fin 12)) :
    ∀ (R : ℕ) (ψ : V → α),
      (∀ y : V, R < d x0 y → ψ y = 0) →
      ∀ y : V, R + sched.length < d x0 y → acqbApplySched F sched ψ y = 0 := by
  induction sched with
  | nil =>
    intro R ψ hSupp y hy
    simpa [acqbApplySched] using hSupp y hy
  | cons f fs ih =>
    intro R ψ hSupp y hy
    have hNext : ∀ z : V, R + 1 < d x0 z → F f ψ z = 0 :=
      fun z hz => acqb_stencil_to_local d x0 hTri F hStencil f R ψ hSupp z hz
    have hy' : (R + 1) + fs.length < d x0 y := by
      simp only [List.length_cons] at hy
      omega
    exact ih (R + 1) (F f ψ) hNext y hy'

private theorem acqb_intDist_tri (a b c : ℤ) :
    acqbIntDist a c ≤ acqbIntDist a b + acqbIntDist b c := by
  unfold acqbIntDist
  omega

private theorem acqb_ninthQcaStep_stencil (f : Fin 12) (φ : ℤ → Fin 2 → Vibe.Ninth) (y : ℤ)
    (hBall : ∀ z : ℤ, acqbIntDist z y ≤ 1 → φ z = 0) :
    acqbNinthQcaStep f φ y = 0 := by
  have hLeft : φ (y - 1) = 0 := hBall (y - 1) (by unfold acqbIntDist; omega)
  have hRight : φ (y + 1) = 0 := hBall (y + 1) (by unfold acqbIntDist; omega)
  funext c
  fin_cases c
  · change Vibe.Ninth.mul (acqbNinthPhase f)
      (Vibe.Ninth.add (φ (y - 1) 0) (Vibe.Ninth.mul Vibe.Ninth.omega (φ (y - 1) 1))) = 0
    rw [hLeft]
    change Vibe.Ninth.mul (acqbNinthPhase f)
      (Vibe.Ninth.add Vibe.Ninth.zero (Vibe.Ninth.mul Vibe.Ninth.omega Vibe.Ninth.zero)) =
      Vibe.Ninth.zero
    change acqbNinthPhase f * (0 + Vibe.Ninth.omega * 0) = 0
    ring
  · change Vibe.Ninth.mul (Vibe.Ninth.conj (acqbNinthPhase f))
      (Vibe.Ninth.sub (φ (y + 1) 0) (Vibe.Ninth.mul Vibe.Ninth.omega (φ (y + 1) 1))) = 0
    rw [hRight]
    change Vibe.Ninth.mul (Vibe.Ninth.conj (acqbNinthPhase f))
      (Vibe.Ninth.sub Vibe.Ninth.zero (Vibe.Ninth.mul Vibe.Ninth.omega Vibe.Ninth.zero)) =
      Vibe.Ninth.zero
    change Vibe.Ninth.conj (acqbNinthPhase f) * (0 - Vibe.Ninth.omega * 0) = 0
    ring

/-- Headline Theorem 4 (Derived Graph-Metric & Concrete `Vibe.Ninth` Causal-Diamond Light Cone):
    1. Asynchronous schedule composition obeys the exact semigroup law
       `acqbApplySched F (s_1 ++ s_2) psi = acqbApplySched F s_2 (acqbApplySched F s_1 psi)`.
    2. For ANY metric graph `(V, d)` obeying the triangle inequality `d a c <= d a b + d b c` and
       ANY 1-hop stencil family `F : Fin 12 -> (V -> α) -> (V -> α)` depending only on the closed
       1-ball `{z : d z y <= 1}`, 1-hop support expansion is DERIVED and yields strict
       causal-diamond support `R + sched.length < d x0 y -> acqbApplySched F sched psi y = 0`
       under EVERY arbitrary asynchronous schedule `sched : List (Fin 12)`.
    3. Concrete instantiation on the 1D nearest-neighbor 2-component `Vibe.Ninth` QCA
       `acqbNinthQcaStep` over `(ℤ, |x - y|)`: strict causal-diamond support holds for every
       asynchronous schedule `sched`, and fixed-frame evolution via `Vibe.iter` obeys
       `Vibe.iter (acqbNinthQcaStep f) t psi = acqbApplySched acqbNinthQcaStep (List.replicate t f) psi`
       with exact zero amplitude outside radius `R + t`. -/
theorem thm_acqb_asynchronous_causal_diamond_lightcone :
    (∀ {V α : Type*} (F : Fin 12 → (V → α) → (V → α)) (s₁ s₂ : List (Fin 12)) (ψ : V → α),
      acqbApplySched F (s₁ ++ s₂) ψ = acqbApplySched F s₂ (acqbApplySched F s₁ ψ)) ∧
    (∀ {V α : Type*} [Zero α] (d : V → V → ℕ) (x0 : V),
      (∀ a b c : V, d a c ≤ d a b + d b c) →
      ∀ (F : Fin 12 → (V → α) → (V → α)),
      (∀ (f : Fin 12) (φ : V → α) (y : V),
        (∀ z : V, d z y ≤ 1 → φ z = 0) → F f φ y = 0) →
      ∀ (sched : List (Fin 12)) (R : ℕ) (ψ : V → α),
        (∀ y : V, R < d x0 y → ψ y = 0) →
        ∀ y : V, R + sched.length < d x0 y → acqbApplySched F sched ψ y = 0) ∧
    (∀ (x0 : ℤ) (sched : List (Fin 12)) (R : ℕ) (ψ : ℤ → Fin 2 → Vibe.Ninth),
      (∀ y : ℤ, R < acqbIntDist x0 y → ψ y = 0) →
      ∀ y : ℤ, R + sched.length < acqbIntDist x0 y →
        acqbApplySched acqbNinthQcaStep sched ψ y = 0) ∧
    (∀ (f : Fin 12) (x0 : ℤ) (t R : ℕ) (ψ : ℤ → Fin 2 → Vibe.Ninth),
      Vibe.iter (acqbNinthQcaStep f) t ψ = acqbApplySched acqbNinthQcaStep (List.replicate t f) ψ ∧
      ((∀ y : ℤ, R < acqbIntDist x0 y → ψ y = 0) →
        ∀ y : ℤ, R + t < acqbIntDist x0 y → Vibe.iter (acqbNinthQcaStep f) t ψ y = 0)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro V α F s₁ s₂ ψ
    exact acqb_applySched_append F s₁ s₂ ψ
  · intro V α _ d x0 hTri F hStencil sched R ψ hSupp y hy
    exact acqb_causal_cone_from_stencil d x0 hTri F hStencil sched R ψ hSupp y hy
  · intro x0 sched R ψ hSupp y hy
    exact acqb_causal_cone_from_stencil acqbIntDist x0 acqb_intDist_tri
      acqbNinthQcaStep acqb_ninthQcaStep_stencil sched R ψ hSupp y hy
  · intro f x0 t R ψ
    have hEq := acqb_applySched_replicate acqbNinthQcaStep f t ψ
    refine ⟨hEq, ?_⟩
    intro hSupp y hy
    rw [hEq]
    have hy' : R + (List.replicate t f).length < acqbIntDist x0 y := by
      simpa [List.length_replicate] using hy
    exact acqb_causal_cone_from_stencil acqbIntDist x0 acqb_intDist_tri
      acqbNinthQcaStep acqb_ninthQcaStep_stencil (List.replicate t f) R ψ hSupp y hy'

/-! ## Section 5: General Symbolic Dichotomy Separating Uncorrelated and Balanced Schedules -/

/-- Headline Theorem 5 (General Symbolic Asynchronous Lorentz Dichotomy):
    Parameterized over arbitrary positive single-frame splitting `dcOh`, observational tolerance
    `eps`, and commutator coefficients `C2, C4` (zero hardcoded astrophysical constants):
    1. Uncorrelated i.i.d. tensor variance obstruction: for every horizon
       `0 < T < (3 / 4) * (dcOh / eps)^2`, the exact 12-frame Frobenius variance bound strictly
       violates `eps^2`: `eps^2 < ((3 / 4) / T) * dcOh^2`.
    2. Balanced permutation epoch `O(a^0)` vanishing + `O(a^2)` clearing: any `N >= 1` sequence of
       12-frame permutations yields exact zero traceless tensor norm, and clears tolerance `eps`
       at order `O(a^2)` whenever `a^2 <= eps / C2`.
    3. `O(a^4)` clearing and strict asymptotic loosening: whenever `a^4 <= eps / C4`, `C4 * a^4 <= eps`,
       and for every lattice scale `0 < a < 1`, `a^4 < a^2`.
    4. Universal `c / sqrt(T)` noise-floor obstruction: any mechanism with `c^2 / T <= eps^2`
       (`c > 0`, `eps > 0`, `T > 0`) necessarily requires `T >= (c / eps)^2`. -/
theorem thm_acqb_sharp_asynchronous_lorentz_dichotomy :
    (∀ (dcOh eps T : ℝ),
      0 < dcOh → 0 < eps → 0 < T →
      T < (3 / 4 : ℝ) * (dcOh / eps) ^ 2 →
      eps ^ 2 < ((3 / 4 : ℝ) / T) * dcOh ^ 2) ∧
    (∀ {N : ℕ} (πs : Fin N → Equiv.Perm (Fin 12)) (C2 eps a : ℝ),
      0 < N → 0 < C2 → 0 < eps → 0 ≤ a →
      a ^ 2 ≤ eps / C2 →
      acqbFrobSq4 (acqbTracelessTensor (acqbEpochFrameWeight πs)) = 0 ∧
      C2 * a ^ 2 ≤ eps) ∧
    (∀ (C4 eps a : ℝ),
      0 < C4 → 0 < eps → 0 ≤ a →
      a ^ 4 ≤ eps / C4 →
      C4 * a ^ 4 ≤ eps ∧ (0 < a → a < 1 → a ^ 4 < a ^ 2)) ∧
    (∀ (c eps T : ℝ),
      0 < c → 0 < eps → 0 < T →
      c ^ 2 / T ≤ eps ^ 2 →
      (c / eps) ^ 2 ≤ T) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro dcOh eps T hdc heps hT hTlt
    have hEpsSqPos : 0 < eps ^ 2 := sq_pos_of_pos heps
    have hStep : T < ((3 / 4 : ℝ) * dcOh ^ 2) / eps ^ 2 := by
      have hEq : (3 / 4 : ℝ) * (dcOh / eps) ^ 2 = ((3 / 4 : ℝ) * dcOh ^ 2) / eps ^ 2 := by
        rw [div_pow]
        ring
      linarith
    have hMul : T * eps ^ 2 < (3 / 4 : ℝ) * dcOh ^ 2 := (lt_div_iff₀ hEpsSqPos).mp hStep
    have hRewrite : ((3 / 4 : ℝ) / T) * dcOh ^ 2 = ((3 / 4 : ℝ) * dcOh ^ 2) / T := by ring
    rw [hRewrite, lt_div_iff₀ hT]
    linarith
  · intro N πs C2 eps a hN hC2 heps ha hBound
    have hW : acqbEpochFrameWeight πs = fun _ => (1 / 12 : ℝ) := by
      funext f
      exact acqb_epochFrameWeight_eq hN πs f
    refine ⟨?_, ?_⟩
    · rw [acqb_traceless_frobSq_orthogonal, hW]
      simp [acqbTriWeight]
    · have hMul := (le_div_iff₀ hC2).mp hBound
      linarith
  · intro C4 eps a hC4 heps ha hBound
    refine ⟨?_, ?_⟩
    · have hMul := (le_div_iff₀ hC4).mp hBound
      linarith
    · intro haPos haLt
      have hSqPos : 0 < a ^ 2 := sq_pos_of_pos haPos
      have hSqLt : a ^ 2 < 1 := by nlinarith
      nlinarith
  · intro c eps T hc heps hT hBound
    have hEpsSqPos : 0 < eps ^ 2 := sq_pos_of_pos heps
    have hMul : c ^ 2 ≤ eps ^ 2 * T := (div_le_iff₀ hT).mp hBound
    rw [div_pow, div_le_iff₀ hEpsSqPos]
    linarith

end AsynchronousCovariantQCABounds
end Vibe

end
