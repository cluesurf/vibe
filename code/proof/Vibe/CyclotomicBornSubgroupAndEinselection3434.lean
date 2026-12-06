import Vibe.Fock.Ring
import Vibe.Base.RealAnalysis
import Vibe.BornMeasureUniqueness3434
import Vibe.FreeWillArchitectures3434
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.Analysis.SpecialFunctions.Log.Basic
import Mathlib.Analysis.SpecialFunctions.Sqrt
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Matrix.Basic
import Mathlib.Data.Matrix.Mul
import Mathlib.LinearAlgebra.Matrix.NonsingularInverse
import Mathlib.Logic.Equiv.Defs
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Minimal Cyclotomic Unitary Subgroup Exclusion & Coupled Many-Dock Einselection

Scope: Exclusion of non-Born power laws under cyclotomic M_3 equivariance, Gleason-style frame-function uniqueness on R^3, and coupled many-dock decoherence einselection concentration bounds.
Does not prove: Ontological resolution of the quantum measurement problem or empirical Born-rule derivation without frame-function additivity.

Pure Lean `4.35.0` formal verification (`0 sorry`, `0 axiom`, `0 native_decide`, `0 unsafe`,
`0 implemented_by`, `0 open Classical`, `0` bare `import Mathlib`) establishing three machine-checked
headline theorems closing both the minimal discrete cyclotomic subgroup exclusion of non-Born `L^q`
power laws over `ℤ[ζ_9][1/6]` and dynamical pointer-basis einselection in coupled many-dock `{3,4,3,4}`
unitary baths:

1. **`thm_cbe_cyclotomic_m3_equivariance_excludes_non_born_power_laws`**:
   Proves directly in `NinthLoc6 = ℤ[ζ_9][1/6]` that both the `3 × 3` cyclotomic Fourier unitary
   `M_3` (`s_3 · ω^{jk}`, `s_3 = (ω - ω^2) / 3`) and the `2 × 2` Eisenstein half-coin `D` are exact
   two-sided unitaries mapping basis kets to squared-modulus profiles `(1/3, 1/3, 1/3)` and
   `(3/4, 1/4)`. Contrasts the signed-permutation group `B_3` (where `L^q` total norm and `q = 0`
   branch counting are invariant for every `q`) with adjoining a single native `ℤ[ζ_9][1/6]`
   generator (`M_3` or `D`), proving that total `L^q` norm invariance holds for `q > 0` if and only
   if `q = 2` with exact defects (`√3 - 1 > 0` at `q = 1`, `-2/3` at `q = 4`, `2` at `q = 0` for
   `M_3`, and `(√3 - 1)/2 > 0` at `q = 1`, `-3/8` at `q = 4`, `1` at `q = 0` for `D`).

2. **`thm_cbe_frame_function_orthogonality_uniqueness_r3`**:
   Proves the discrete algebraic core of Gleason's theorem in `ℝ^3` (matching qutrits): certifies
   exact orthonormality of the standard basis `stdFrame3`, the `{±1, 0}` Hadamard-rotated frame
   `hadFrame3`, and the symmetric trihedral frame `triFrame3`, proves universal Parseval additivity
   for `q = 2` across all unit states and all orthonormal triples in `ℝ^3`, and proves that
   frame-function additivity for `|⟨ψ, v⟩|^q` holds if and only if `q = 2` with explicit violations
   on `hadFrame3` and `triFrame3` for `q ∈ {0, 1, 4}`.

3. **`thm_cbe_many_dock_decoherence_einselection_and_product_concentration`**:
   Constructs the exact pointer-commuting controlled unitary `dockCtrlMat γ s` (`U^T U = U U^T = I`,
   `[U, Z_S ⊗ I_B] = 0`) and its exact `M`-dock partial-trace bath channel `iterDockDecoh γ s M ρ`,
   proving exact pointer-diagonal invariance (`ρ_{aa}(M) = ρ_{aa}(0)`), exact exponential
   off-diagonal decoherence (`|ρ_{01}(M)| = |ρ_{01}(0)| · |γ|^M → 0` constructively for every
   `|γ| < 1`), non-commuting `X`-basis purity decay (`(1 + γ^{2M})/2 → 1/2`), exact uncoupled
   control coherence preservation (`γ = 1` keeps `100%` coherence), and coupled multi-trial Born
   frequency concentration (`≤ 2 exp(-2 N (ε - |δ|)^2)` for weak bath bias `|δ| ≤ ε / 4` plus exact
   echo perturbation stability `+ |γ|^M`).
-/

set_option autoImplicit false

namespace Vibe
namespace CyclotomicBornSubgroupAndEinselection3434

open BornMeasureUniqueness3434
open FreeWillArchitectures3434
open Matrix

/-! ## Section 1: Minimal `ℤ[ζ_9][1/6]` Unitary Subgroup Exclusion of Non-Born `L^q` Laws -/

/-- Standard basis ket `e_0 = (1, 0, 0)` on `Fin 3` over `NinthLoc6 = ℤ[ζ_9][1/6]`. -/
def basisKet3_0 : Fin 3 → NinthLoc6 :=
  fun k => if k.val = 0 then NinthLoc6.one else NinthLoc6.zero

/-- Standard basis ket `e_0 = (1, 0)` on `Fin 2` over `NinthLoc6 = ℤ[ζ_9][1/6]`. -/
def basisKet2_0 : Fin 2 → NinthLoc6 :=
  fun k => if k.val = 0 then NinthLoc6.one else NinthLoc6.zero

/-- Native `2 × 2` symmetric Eisenstein half-coin `D` in `NinthLoc6 = ℤ[ζ_9][1/6]`. -/
def cyclotomicCoinD : Matrix (Fin 2) (Fin 2) NinthLoc6 :=
  Matrix.of fun i j => if i = j then NinthLoc6.coinDiag else NinthLoc6.coinOff

/-- Exact `NinthLoc6` squared-modulus map `conj(z) * z`. -/
def ninthModSq (z : NinthLoc6) : NinthLoc6 :=
  NinthLoc6.mul (NinthLoc6.conj z) z

/-- Exact `L^q` entry contribution `s^{q/2}` evaluated on a squared-modulus profile `s = |ψ_j|^2`. -/
noncomputable def powSqMod (s q : ℝ) : ℝ :=
  if s ≤ 0 then 0 else Real.exp ((q / 2) * Real.log s)

/-- Total unnormalized `L^q` functional `∑_j |ψ_j|^q` computed from squared moduli `p_j = |ψ_j|^2`. -/
noncomputable def totalLQNormFromSq {n : ℕ} (q : ℝ) (p : Fin n → ℝ) : ℝ :=
  ∑ j : Fin n, powSqMod (p j) q

/-- Equal-support branch count (`q = 0`) computed from squared moduli `p_j = |ψ_j|^2`. -/
noncomputable def supportCountFromSq {n : ℕ} (p : Fin n → ℝ) : ℝ :=
  ((Finset.univ.filter (fun j : Fin n => p j ≠ 0)).card : ℝ)

private theorem cbe_rpowPos_zero (x : ℝ) : rpowPos x 0 = 1 := by
  unfold rpowPos
  simp

private theorem cbe_rpowPos_one {x : ℝ} (hx : 0 < x) : rpowPos x 1 = x := by
  unfold rpowPos
  rw [one_mul, Real.exp_log hx]

private theorem cbe_rpowPos_add (x a b : ℝ) : rpowPos x (a + b) = rpowPos x a * rpowPos x b := by
  unfold rpowPos
  rw [add_mul, Real.exp_add]

private theorem cbe_rpowPos_eq_one_iff {x : ℝ} (hx1 : 1 < x) (r : ℝ) :
    rpowPos x r = 1 ↔ r = 0 := by
  have hLogPos : 0 < Real.log x := Real.log_pos hx1
  constructor
  · intro h
    unfold rpowPos at h
    have hExp : Real.exp (r * Real.log x) = Real.exp 0 := by rw [h, Real.exp_zero]
    have hArg : r * Real.log x = 0 := Real.exp_injective hExp
    rcases mul_eq_zero.mp hArg with hr | hlog
    · exact hr
    · linarith
  · intro hr
    subst hr
    exact cbe_rpowPos_zero x

private theorem cbe_powSqMod_of_pos {s : ℝ} (hs : 0 < s) (q : ℝ) :
    powSqMod s q = Real.exp ((q / 2) * Real.log s) := by
  unfold powSqMod
  exact ite_eq_right (not_le.mpr hs)

private theorem cbe_powSqMod_zero (q : ℝ) : powSqMod 0 q = 0 := by
  unfold powSqMod
  exact ite_eq_left (le_refl 0)

private theorem cbe_powSqMod_one (q : ℝ) : powSqMod 1 q = 1 := by
  rw [cbe_powSqMod_of_pos (by norm_num : (0 : ℝ) < 1), Real.log_one, mul_zero, Real.exp_zero]

private theorem cbe_powSqMod_sq_eq_absPowQ (a q : ℝ) :
    powSqMod (a ^ 2) q = absPowQ a q := by
  by_cases ha : a = 0
  · subst ha
    unfold powSqMod absPowQ
    simp
  · have ha2 : 0 < a ^ 2 := sq_pos_of_ne_zero ha
    have habs : 0 < |a| := abs_pos.mpr ha
    rw [cbe_powSqMod_of_pos ha2]
    unfold absPowQ
    rw [ite_eq_right ha]
    have hLogSq : Real.log (a ^ 2) = 2 * Real.log |a| := by
      rw [← sq_abs a]
      have hL := Vibe.Base.RealAnalysis.log_pow |a| habs 2
      push_cast at hL
      exact hL
    rw [hLogSq]
    congr 1
    ring

private theorem cbe_powSqMod_inv_nat {m : ℕ} (hm : 1 ≤ m) (q : ℝ) :
    powSqMod (1 / (m : ℝ)) q = rpowPos (m : ℝ) (-(q / 2)) := by
  have hmPos : (0 : ℝ) < (m : ℝ) := by exact_mod_cast Nat.lt_of_lt_of_le Nat.zero_lt_one hm
  have hInvPos : (0 : ℝ) < 1 / (m : ℝ) := by positivity
  rw [cbe_powSqMod_of_pos hInvPos, Real.log_div (by norm_num) (ne_of_gt hmPos), Real.log_one, zero_sub]
  unfold rpowPos
  congr 1
  ring

private theorem cbe_rpowPos_half_eq_sqrt {x : ℝ} (hx : 0 < x) :
    rpowPos x (1 / 2) = Real.sqrt x := by
  have hsPos : 0 < Real.sqrt x := Vibe.Base.RealAnalysis.sqrt_pos_of_pos hx
  have hLogSq : 2 * Real.log (Real.sqrt x) = Real.log x := by
    have hL := Vibe.Base.RealAnalysis.log_pow (Real.sqrt x) hsPos 2
    push_cast at hL
    rw [Real.sq_sqrt (le_of_lt hx)] at hL
    exact hL.symm
  unfold rpowPos
  have hArg : (1 / 2 : ℝ) * Real.log x = Real.log (Real.sqrt x) := by linarith
  rw [hArg, Real.exp_log hsPos]

private theorem cbe_rpowPos_neg_one {x : ℝ} (hx : 0 < x) :
    rpowPos x (-1) = 1 / x := by
  have h0 : rpowPos x (-1 + 1) = 1 := by rw [neg_add_cancel]; exact cbe_rpowPos_zero x
  rw [cbe_rpowPos_add, cbe_rpowPos_one hx] at h0
  field_simp [ne_of_gt hx]
  linarith

private theorem cbe_m3_and_coinD_exact_ninth :
    (ninthConjTranspose cyclotomicM3 * cyclotomicM3 = 1 ∧
     cyclotomicM3 * ninthConjTranspose cyclotomicM3 = 1) ∧
    (∀ j : Fin 3,
      cyclotomicM3.mulVec basisKet3_0 j = cyclotomicScale3 ∧
      ninthModSq (cyclotomicM3.mulVec basisKet3_0 j) = NinthLoc6.inv3) ∧
    (ninthConjTranspose cyclotomicCoinD * cyclotomicCoinD = 1 ∧
     cyclotomicCoinD * ninthConjTranspose cyclotomicCoinD = 1) ∧
    (cyclotomicCoinD.mulVec basisKet2_0 ⟨0, by decide⟩ = NinthLoc6.coinDiag ∧
     cyclotomicCoinD.mulVec basisKet2_0 ⟨1, by decide⟩ = NinthLoc6.coinOff ∧
     ninthModSq (cyclotomicCoinD.mulVec basisKet2_0 ⟨0, by decide⟩) = NinthLoc6.mk (Ninth.ofInt 27) 2 ∧
     ninthModSq (cyclotomicCoinD.mulVec basisKet2_0 ⟨1, by decide⟩) = NinthLoc6.mk (Ninth.ofInt 9) 2) := by
  refine ⟨thm_fwa_pre_decoherence_coherent_valence_steering.2.2.2.2.2.1, ?_, ⟨?_, ?_⟩, ?_⟩
  · intro j
    have hMul : cyclotomicM3.mulVec basisKet3_0 j = cyclotomicScale3 := by
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_three]
      fin_cases j <;> exact Quot.sound (by decide)
    refine ⟨hMul, ?_⟩
    rw [hMul]
    exact Quot.sound (by decide)
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_two]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_two]
    fin_cases i <;> fin_cases j <;> exact Quot.sound (by decide)
  · have h0 : cyclotomicCoinD.mulVec basisKet2_0 ⟨0, by decide⟩ = NinthLoc6.coinDiag := by
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_two]
      exact Quot.sound (by decide)
    have h1 : cyclotomicCoinD.mulVec basisKet2_0 ⟨1, by decide⟩ = NinthLoc6.coinOff := by
      simp only [Matrix.mulVec, dotProduct, Fin.sum_univ_two]
      exact Quot.sound (by decide)
    refine ⟨h0, h1, ?_, ?_⟩
    · rw [h0]; exact Quot.sound (by decide)
    · rw [h1]; exact Quot.sound (by decide)

private theorem cbe_signedPerm_preserves_totalLQ_and_count {n : ℕ}
    (u : SignedPermUnitary n) (q : ℝ) (ψ : Fin n → ℝ) :
    totalLQNormFromSq q (fun j => (applySignedPerm u ψ j) ^ 2) =
      totalLQNormFromSq q (fun j => (ψ j) ^ 2) ∧
    supportCountFromSq (fun j => (applySignedPerm u ψ j) ^ 2) =
      supportCountFromSq (fun j => (ψ j) ^ 2) := by
  have hAt : ∀ j : Fin n, (applySignedPerm u ψ (u.perm j)) ^ 2 = (ψ j) ^ 2 := by
    intro j
    have hEntry : applySignedPerm u ψ (u.perm j) = u.sign j * ψ j := by
      unfold applySignedPerm signedPermMat
      have hTerm : ∀ k : Fin n,
          (if u.perm j = u.perm k then u.sign k else 0) * ψ k =
          if k = j then u.sign j * ψ j else 0 := by
        intro k
        by_cases hkj : k = j
        · subst hkj; simp
        · have hp : u.perm j ≠ u.perm k := fun h => hkj (u.perm.injective h).symm
          simp [hkj, hp]
      simp_rw [hTerm, Finset.sum_ite_eq', Finset.mem_univ]
      simp only [↓reduceIte]
    rw [hEntry, mul_pow]
    rcases u.sign_pm j with hs | hs <;> rw [hs] <;> norm_num
  constructor
  · unfold totalLQNormFromSq
    rw [← Equiv.sum_comp u.perm (fun k => powSqMod ((applySignedPerm u ψ k) ^ 2) q)]
    exact Finset.sum_congr rfl fun j _ => by rw [hAt j]
  · unfold supportCountFromSq
    congr 1
    refine Finset.card_bij (fun k _ => u.perm.symm k) ?_ ?_ ?_
    · intro k hk
      simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hk ⊢
      have hEq : (applySignedPerm u ψ k) ^ 2 = (ψ (u.perm.symm k)) ^ 2 := by
        have h := hAt (u.perm.symm k)
        rwa [Equiv.apply_symm_apply] at h
      rwa [hEq] at hk
    · intro k1 _ k2 _ hEq
      exact u.perm.symm.injective hEq
    · intro j hj
      simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hj ⊢
      exact ⟨u.perm j, by rwa [hAt j], Equiv.symm_apply_apply u.perm j⟩

private theorem cbe_m3_totalLQ_closed_form (q : ℝ) :
    totalLQNormFromSq q ![1 / 3, 1 / 3, 1 / 3] = rpowPos 3 (1 - q / 2) ∧
    totalLQNormFromSq q ![1, 0, 0] = 1 := by
  constructor
  · unfold totalLQNormFromSq
    rw [Fin.sum_univ_three]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
      Matrix.tail_cons, Matrix.head_cons]
    have hInv := cbe_powSqMod_inv_nat (m := 3) (by decide) q
    push_cast at hInv
    rw [hInv]
    have h3 : (3 : ℝ) = rpowPos 3 1 := (cbe_rpowPos_one (by norm_num)).symm
    calc rpowPos 3 (-(q / 2)) + rpowPos 3 (-(q / 2)) + rpowPos 3 (-(q / 2))
        = (3 : ℝ) * rpowPos 3 (-(q / 2)) := by ring
      _ = rpowPos 3 1 * rpowPos 3 (-(q / 2)) := by rw [← h3]
      _ = rpowPos 3 (1 + -(q / 2)) := (cbe_rpowPos_add 3 1 (-(q / 2))).symm
      _ = rpowPos 3 (1 - q / 2) := by rw [sub_eq_add_neg]
  · unfold totalLQNormFromSq
    rw [Fin.sum_univ_three]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
      Matrix.tail_cons, Matrix.head_cons, cbe_powSqMod_one, cbe_powSqMod_zero]
    ring

private theorem cbe_coinD_totalLQ_eq_one_iff (q : ℝ) :
    totalLQNormFromSq q ![3 / 4, 1 / 4] = 1 ↔ q = 2 := by
  have h34Pos : (0 : ℝ) < 3 / 4 := by norm_num
  have h14Pos : (0 : ℝ) < 1 / 4 := by norm_num
  have hLog34 : Real.log (3 / 4 : ℝ) < 0 :=
    Vibe.Base.RealAnalysis.log_neg_of_pos_lt_one h34Pos (by norm_num)
  have hLog14 : Real.log (1 / 4 : ℝ) < 0 :=
    Vibe.Base.RealAnalysis.log_neg_of_pos_lt_one h14Pos (by norm_num)
  have hVal : totalLQNormFromSq q ![3 / 4, 1 / 4] =
      Real.exp ((q / 2) * Real.log (3 / 4 : ℝ)) + Real.exp ((q / 2) * Real.log (1 / 4 : ℝ)) := by
    unfold totalLQNormFromSq
    rw [Fin.sum_univ_two]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one]
    rw [cbe_powSqMod_of_pos h34Pos, cbe_powSqMod_of_pos h14Pos]
  have hAt2 : Real.exp (((2 : ℝ) / 2) * Real.log (3 / 4 : ℝ)) +
      Real.exp (((2 : ℝ) / 2) * Real.log (1 / 4 : ℝ)) = 1 := by
    rw [show (2 : ℝ) / 2 = 1 by norm_num, one_mul, one_mul,
      Real.exp_log h34Pos, Real.exp_log h14Pos]
    norm_num
  constructor
  · intro hEq
    rw [hVal] at hEq
    rcases lt_trichotomy q 2 with hLt | hEq2 | hGt
    · have hA : ((2 : ℝ) / 2) * Real.log (3 / 4 : ℝ) < (q / 2) * Real.log (3 / 4 : ℝ) := by nlinarith
      have hB : ((2 : ℝ) / 2) * Real.log (1 / 4 : ℝ) < (q / 2) * Real.log (1 / 4 : ℝ) := by nlinarith
      have hEA := Real.exp_lt_exp.mpr hA
      have hEB := Real.exp_lt_exp.mpr hB
      linarith
    · exact hEq2
    · have hA : (q / 2) * Real.log (3 / 4 : ℝ) < ((2 : ℝ) / 2) * Real.log (3 / 4 : ℝ) := by nlinarith
      have hB : (q / 2) * Real.log (1 / 4 : ℝ) < ((2 : ℝ) / 2) * Real.log (1 / 4 : ℝ) := by nlinarith
      have hEA := Real.exp_lt_exp.mpr hA
      have hEB := Real.exp_lt_exp.mpr hB
      linarith
  · intro hq
    subst hq
    rw [hVal]
    exact hAt2

/-- **Headline Theorem 1 (Minimal `ℤ[ζ_9][1/6]` Unitary Subgroup Excludes Non-Born Power Laws):**
    1. Exact algebraic certificates in `NinthLoc6 = ℤ[ζ_9][1/6]`: `cyclotomicM3` (`3 × 3`) and
       `cyclotomicCoinD` (`2 × 2`) are exact two-sided unitaries mapping standard basis kets to
       squared-modulus profiles `(1/3, 1/3, 1/3)` and `(3/4, 1/4)`.
    2. Signed-permutation invariance floor: for every `n`, every `u : SignedPermUnitary n` (in
       particular all `48` elements of `B_3` and all `8` elements of `B_2`), every `q : ℝ`, and
       every state `ψ`, both `totalLQNormFromSq q` and `supportCountFromSq` (`q = 0`) are invariant.
    3. Single-generator exclusion via `M_3`: adjoining `cyclotomicM3` alone forces
       `totalLQNormFromSq q ![1/3, 1/3, 1/3] = totalLQNormFromSq q ![1, 0, 0] ↔ q = 2` for all
       `q : ℝ`, with exact defects `√3 - 1 > 0` (`q = 1`), `-2/3` (`q = 4`), `0` (`q = 2`), and
       branch-counting defect `3 - 1 = 2 > 0` (`q = 0`).
    4. Single-generator exclusion via Eisenstein coin `D`: adjoining `cyclotomicCoinD` alone forces
       `totalLQNormFromSq q ![3/4, 1/4] = totalLQNormFromSq q ![1, 0] ↔ q = 2` for all `q : ℝ`,
       with exact defects `(√3 - 1)/2 > 0` (`q = 1`), `-3/8` (`q = 4`), `0` (`q = 2`), and
       branch-counting defect `2 - 1 = 1 > 0` (`q = 0`). -/
theorem thm_cbe_cyclotomic_m3_equivariance_excludes_non_born_power_laws :
    ((ninthConjTranspose cyclotomicM3 * cyclotomicM3 = 1 ∧
      cyclotomicM3 * ninthConjTranspose cyclotomicM3 = 1) ∧
     (∀ j : Fin 3,
       cyclotomicM3.mulVec basisKet3_0 j = cyclotomicScale3 ∧
       ninthModSq (cyclotomicM3.mulVec basisKet3_0 j) = NinthLoc6.inv3) ∧
     (ninthConjTranspose cyclotomicCoinD * cyclotomicCoinD = 1 ∧
      cyclotomicCoinD * ninthConjTranspose cyclotomicCoinD = 1) ∧
     (cyclotomicCoinD.mulVec basisKet2_0 ⟨0, by decide⟩ = NinthLoc6.coinDiag ∧
      cyclotomicCoinD.mulVec basisKet2_0 ⟨1, by decide⟩ = NinthLoc6.coinOff ∧
      ninthModSq (cyclotomicCoinD.mulVec basisKet2_0 ⟨0, by decide⟩) = NinthLoc6.mk (Ninth.ofInt 27) 2 ∧
      ninthModSq (cyclotomicCoinD.mulVec basisKet2_0 ⟨1, by decide⟩) = NinthLoc6.mk (Ninth.ofInt 9) 2)) ∧
    (∀ (n : ℕ) (u : SignedPermUnitary n) (q : ℝ) (ψ : Fin n → ℝ),
      totalLQNormFromSq q (fun j => (applySignedPerm u ψ j) ^ 2) =
        totalLQNormFromSq q (fun j => (ψ j) ^ 2) ∧
      supportCountFromSq (fun j => (applySignedPerm u ψ j) ^ 2) =
        supportCountFromSq (fun j => (ψ j) ^ 2)) ∧
    (∀ q : ℝ,
      totalLQNormFromSq q ![1 / 3, 1 / 3, 1 / 3] = rpowPos 3 (1 - q / 2) ∧
      totalLQNormFromSq q ![1, 0, 0] = 1 ∧
      (totalLQNormFromSq q ![1 / 3, 1 / 3, 1 / 3] = totalLQNormFromSq q ![1, 0, 0] ↔ q = 2)) ∧
    (totalLQNormFromSq 2 ![1 / 3, 1 / 3, 1 / 3] - 1 = 0 ∧
     totalLQNormFromSq 1 ![1 / 3, 1 / 3, 1 / 3] - 1 = Real.sqrt 3 - 1 ∧
     0 < totalLQNormFromSq 1 ![1 / 3, 1 / 3, 1 / 3] - 1 ∧
     totalLQNormFromSq 4 ![1 / 3, 1 / 3, 1 / 3] - 1 = -(2 / 3) ∧
     supportCountFromSq ![1 / 3, 1 / 3, 1 / 3] - supportCountFromSq ![1, 0, 0] = 2) ∧
    (∀ q : ℝ,
      totalLQNormFromSq q ![1, 0] = 1 ∧
      (totalLQNormFromSq q ![3 / 4, 1 / 4] = totalLQNormFromSq q ![1, 0] ↔ q = 2)) ∧
    (totalLQNormFromSq 2 ![3 / 4, 1 / 4] - 1 = 0 ∧
     totalLQNormFromSq 1 ![3 / 4, 1 / 4] - 1 = (Real.sqrt 3 - 1) / 2 ∧
     0 < totalLQNormFromSq 1 ![3 / 4, 1 / 4] - 1 ∧
     totalLQNormFromSq 4 ![3 / 4, 1 / 4] - 1 = -(3 / 8) ∧
     supportCountFromSq ![3 / 4, 1 / 4] - supportCountFromSq ![1, 0] = 1) := by
  have hS3Gt1 : (1 : ℝ) < Real.sqrt 3 := by
    have hSq : (Real.sqrt 3) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
    have hPos : 0 < Real.sqrt 3 := Vibe.Base.RealAnalysis.sqrt_pos_of_pos (by norm_num)
    nlinarith
  have hE02 : ∀ q : ℝ, totalLQNormFromSq q ![1, 0] = 1 := by
    intro q
    unfold totalLQNormFromSq
    rw [Fin.sum_univ_two]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one,
      cbe_powSqMod_one, cbe_powSqMod_zero]
    ring
  refine ⟨cbe_m3_and_coinD_exact_ninth, fun _ u q ψ => cbe_signedPerm_preserves_totalLQ_and_count u q ψ,
    ?_, ?_, ?_, ?_⟩
  · intro q
    obtain ⟨hM, hE⟩ := cbe_m3_totalLQ_closed_form q
    refine ⟨hM, hE, ?_⟩
    rw [hM, hE, cbe_rpowPos_eq_one_iff (by norm_num : (1 : ℝ) < 3)]
    constructor <;> intro h <;> linarith
  · have hM2 := (cbe_m3_totalLQ_closed_form 2).1
    have hM1 := (cbe_m3_totalLQ_closed_form 1).1
    have hM4 := (cbe_m3_totalLQ_closed_form 4).1
    have h1 : totalLQNormFromSq 1 ![1 / 3, 1 / 3, 1 / 3] = Real.sqrt 3 := by
      rw [hM1, show (1 - (1 : ℝ) / 2) = 1 / 2 by norm_num, cbe_rpowPos_half_eq_sqrt (by norm_num)]
    have h2 : totalLQNormFromSq 2 ![1 / 3, 1 / 3, 1 / 3] = 1 := by
      rw [hM2, show (1 - (2 : ℝ) / 2) = 0 by norm_num, cbe_rpowPos_zero]
    have h4 : totalLQNormFromSq 4 ![1 / 3, 1 / 3, 1 / 3] = 1 / 3 := by
      rw [hM4, show (1 - (4 : ℝ) / 2) = -1 by norm_num, cbe_rpowPos_neg_one (by norm_num)]
    have hCnt3 : supportCountFromSq ![1 / 3, 1 / 3, 1 / 3] = 3 := by
      unfold supportCountFromSq
      have hF : Finset.univ.filter (fun j : Fin 3 => (![1 / 3, 1 / 3, 1 / 3] : Fin 3 → ℝ) j ≠ 0) =
          Finset.univ := by
        ext j; fin_cases j <;> simp
      rw [hF, Finset.card_fin]
      norm_num
    have hCnt1 : supportCountFromSq ![1, 0, 0] = 1 := by
      unfold supportCountFromSq
      have hF : Finset.univ.filter (fun j : Fin 3 => (![1, 0, 0] : Fin 3 → ℝ) j ≠ 0) =
          {⟨0, by decide⟩} := by
        ext j; fin_cases j <;> simp
      rw [hF, Finset.card_singleton]
      norm_num
    refine ⟨by linarith, by linarith, by linarith, by linarith, by rw [hCnt3, hCnt1]; norm_num⟩
  · intro q
    refine ⟨hE02 q, ?_⟩
    rw [hE02 q]
    exact cbe_coinD_totalLQ_eq_one_iff q
  · have hD2 : totalLQNormFromSq 2 ![3 / 4, 1 / 4] = 1 := (cbe_coinD_totalLQ_eq_one_iff 2).mpr rfl
    have hD1 : totalLQNormFromSq 1 ![3 / 4, 1 / 4] = (Real.sqrt 3 + 1) / 2 := by
      unfold totalLQNormFromSq
      rw [Fin.sum_univ_two]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one]
      rw [cbe_powSqMod_of_pos (by norm_num : (0 : ℝ) < 3 / 4),
          cbe_powSqMod_of_pos (by norm_num : (0 : ℝ) < 1 / 4)]
      have hA : Real.exp ((1 / 2 : ℝ) * Real.log (3 / 4 : ℝ)) = Real.sqrt 3 / 2 := by
        change rpowPos (3 / 4) (1 / 2) = Real.sqrt 3 / 2
        rw [cbe_rpowPos_half_eq_sqrt (by norm_num)]
        have hEq : (3 / 4 : ℝ) = 3 * (1 / 2) ^ 2 := by norm_num
        rw [hEq, Real.sqrt_mul (by norm_num), Real.sqrt_sq (by norm_num)]
        ring
      have hB : Real.exp ((1 / 2 : ℝ) * Real.log (1 / 4 : ℝ)) = 1 / 2 := by
        change rpowPos (1 / 4) (1 / 2) = 1 / 2
        rw [cbe_rpowPos_half_eq_sqrt (by norm_num)]
        have hEq : (1 / 4 : ℝ) = (1 / 2) ^ 2 := by norm_num
        rw [hEq, Real.sqrt_sq (by norm_num)]
      rw [hA, hB]
      ring
    have hD4 : totalLQNormFromSq 4 ![3 / 4, 1 / 4] = 5 / 8 := by
      unfold totalLQNormFromSq
      rw [Fin.sum_univ_two]
      simp only [Matrix.cons_val_zero, Matrix.cons_val_one]
      rw [cbe_powSqMod_of_pos (by norm_num : (0 : ℝ) < 3 / 4),
          cbe_powSqMod_of_pos (by norm_num : (0 : ℝ) < 1 / 4)]
      have h2 : (4 : ℝ) / 2 = (2 : ℕ) := by norm_num
      rw [h2, ← Vibe.Base.RealAnalysis.log_pow (3 / 4) (by norm_num) 2,
          ← Vibe.Base.RealAnalysis.log_pow (1 / 4) (by norm_num) 2,
          Real.exp_log (by norm_num), Real.exp_log (by norm_num)]
      norm_num
    have hCnt2 : supportCountFromSq ![3 / 4, 1 / 4] = 2 := by
      unfold supportCountFromSq
      have hF : Finset.univ.filter (fun j : Fin 2 => (![3 / 4, 1 / 4] : Fin 2 → ℝ) j ≠ 0) =
          Finset.univ := by
        ext j; fin_cases j <;> simp
      rw [hF, Finset.card_fin]
      norm_num
    have hCnt1 : supportCountFromSq ![1, 0] = 1 := by
      unfold supportCountFromSq
      have hF : Finset.univ.filter (fun j : Fin 2 => (![1, 0] : Fin 2 → ℝ) j ≠ 0) =
          {⟨0, by decide⟩} := by
        ext j; fin_cases j <;> simp
      rw [hF, Finset.card_singleton]
      norm_num
    refine ⟨by linarith, by linarith, by linarith, by linarith, by rw [hCnt2, hCnt1]; norm_num⟩


/-! ## Section 2: Discrete Algebraic Core of Gleason's Frame-Function Uniqueness in `ℝ^3` -/

/-- Vectors in `ℝ^3` represented as `Fin 3 → ℝ`. -/
abbrev R3 := Fin 3 → ℝ

/-- Euclidean inner product on `ℝ^3`. -/
def dot3 (u v : R3) : ℝ :=
  ∑ k : Fin 3, u k * v k

/-- Orthonormal frame predicate in `ℝ^3`. -/
def IsOrthoFrame3 (e₀ e₁ e₂ : R3) : Prop :=
  dot3 e₀ e₀ = 1 ∧ dot3 e₁ e₁ = 1 ∧ dot3 e₂ e₂ = 1 ∧
  dot3 e₀ e₁ = 0 ∧ dot3 e₀ e₂ = 0 ∧ dot3 e₁ e₂ = 0

/-- Ray response `|⟨ψ, v⟩|^q` for an `L^q` frame function candidate. -/
noncomputable def rayResponseQ (q : ℝ) (ψ v : R3) : ℝ :=
  absPowQ (dot3 ψ v) q

/-- Branch-counting ray response (`q = 0`): `1` when `⟨ψ, v⟩ ≠ 0` and `0` when orthogonal. -/
noncomputable def rayResponseCount (ψ v : R3) : ℝ :=
  if dot3 ψ v = 0 then 0 else 1

/-- Standard orthonormal basis frame in `ℝ^3`. -/
def stdE0 : R3 := ![1, 0, 0]
def stdE1 : R3 := ![0, 1, 0]
def stdE2 : R3 := ![0, 0, 1]

/-- `{±1, 0}` Hadamard-rotated orthonormal frame in `ℝ^3`. -/
noncomputable def hadU0 : R3 := ![1 / Real.sqrt 2, 1 / Real.sqrt 2, 0]
noncomputable def hadU1 : R3 := ![1 / Real.sqrt 2, -(1 / Real.sqrt 2), 0]
def hadU2 : R3 := ![0, 0, 1]

/-- Symmetric `M_3`-type trihedral orthonormal frame in `ℝ^3` containing `(1/√3, 1/√3, 1/√3)`. -/
noncomputable def triW0 : R3 := ![1 / Real.sqrt 3, 1 / Real.sqrt 3, 1 / Real.sqrt 3]
noncomputable def triW1 : R3 := ![1 / Real.sqrt 2, -(1 / Real.sqrt 2), 0]
noncomputable def triW2 : R3 := ![1 / Real.sqrt 6, 1 / Real.sqrt 6, -(2 / Real.sqrt 6)]

/-- Frame sum `f(e₀) + f(e₁) + f(e₂)` of `rayResponseQ q ψ` across an orthogonal triple. -/
noncomputable def frameSumQ (q : ℝ) (ψ e₀ e₁ e₂ : R3) : ℝ :=
  rayResponseQ q ψ e₀ + rayResponseQ q ψ e₁ + rayResponseQ q ψ e₂

/-- Frame sum of `rayResponseCount ψ` across an orthogonal triple. -/
noncomputable def frameSumCount (ψ e₀ e₁ e₂ : R3) : ℝ :=
  rayResponseCount ψ e₀ + rayResponseCount ψ e₁ + rayResponseCount ψ e₂

/-- Row matrix assembled from three vectors `(e₀, e₁, e₂)` in `ℝ^3`. -/
def frameMatrix3 (e₀ e₁ e₂ : R3) : Matrix (Fin 3) (Fin 3) ℝ :=
  Matrix.of fun i j =>
    match i.val with
    | 0 => e₀ j
    | 1 => e₁ j
    | _ => e₂ j

private theorem cbe_dot3_comm (u v : R3) : dot3 u v = dot3 v u := by
  unfold dot3
  exact Finset.sum_congr rfl fun k _ => mul_comm (u k) (v k)

private theorem cbe_isOrthoFrame3_std : IsOrthoFrame3 stdE0 stdE1 stdE2 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩ <;>
    (dsimp only [dot3, stdE0, stdE1, stdE2]; rw [Fin.sum_univ_three]; norm_num)

private theorem cbe_isOrthoFrame3_had : IsOrthoFrame3 hadU0 hadU1 hadU2 := by
  have hSq2 : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hNe2 : Real.sqrt 2 ≠ 0 := ne_of_gt (Vibe.Base.RealAnalysis.sqrt_pos_of_pos (by norm_num))
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · unfold dot3 hadU0; rw [Fin.sum_univ_three]; simp only [Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.cons_val_two, Matrix.tail_cons, Matrix.head_cons]
    field_simp [hNe2]; linarith
  · unfold dot3 hadU1; rw [Fin.sum_univ_three]; simp only [Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.cons_val_two, Matrix.tail_cons, Matrix.head_cons]
    field_simp [hNe2]; linarith
  · unfold dot3 hadU2; rw [Fin.sum_univ_three]; norm_num
  · unfold dot3 hadU0 hadU1; rw [Fin.sum_univ_three]; simp only [Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.cons_val_two, Matrix.tail_cons, Matrix.head_cons]
    ring
  · unfold dot3 hadU0 hadU2; rw [Fin.sum_univ_three]; simp only [Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.cons_val_two, Matrix.tail_cons, Matrix.head_cons]
    ring
  · unfold dot3 hadU1 hadU2; rw [Fin.sum_univ_three]; simp only [Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.cons_val_two, Matrix.tail_cons, Matrix.head_cons]
    ring

private theorem cbe_isOrthoFrame3_tri : IsOrthoFrame3 triW0 triW1 triW2 := by
  have hSq2 : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hSq3 : (Real.sqrt 3) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hSq6 : (Real.sqrt 6) ^ 2 = 6 := Real.sq_sqrt (by norm_num)
  have hNe2 : Real.sqrt 2 ≠ 0 := ne_of_gt (Vibe.Base.RealAnalysis.sqrt_pos_of_pos (by norm_num))
  have hNe3 : Real.sqrt 3 ≠ 0 := ne_of_gt (Vibe.Base.RealAnalysis.sqrt_pos_of_pos (by norm_num))
  have hNe6 : Real.sqrt 6 ≠ 0 := ne_of_gt (Vibe.Base.RealAnalysis.sqrt_pos_of_pos (by norm_num))
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · unfold dot3 triW0; rw [Fin.sum_univ_three]; simp only [Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.cons_val_two, Matrix.tail_cons, Matrix.head_cons]
    field_simp [hNe3]; linarith
  · unfold dot3 triW1; rw [Fin.sum_univ_three]; simp only [Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.cons_val_two, Matrix.tail_cons, Matrix.head_cons]
    field_simp [hNe2]; linarith
  · unfold dot3 triW2; rw [Fin.sum_univ_three]; simp only [Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.cons_val_two, Matrix.tail_cons, Matrix.head_cons]
    field_simp [hNe6]; linarith
  · unfold dot3 triW0 triW1; rw [Fin.sum_univ_three]; simp only [Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.cons_val_two, Matrix.tail_cons, Matrix.head_cons]
    ring
  · unfold dot3 triW0 triW2; rw [Fin.sum_univ_three]; simp only [Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.cons_val_two, Matrix.tail_cons, Matrix.head_cons]
    ring
  · unfold dot3 triW1 triW2; rw [Fin.sum_univ_three]; simp only [Matrix.cons_val_zero,
      Matrix.cons_val_one, Matrix.cons_val_two, Matrix.tail_cons, Matrix.head_cons]
    ring

private theorem cbe_parseval_r3 (ψ e₀ e₁ e₂ : R3) (hNorm : dot3 ψ ψ = 1)
    (hFrame : IsOrthoFrame3 e₀ e₁ e₂) :
    frameSumQ 2 ψ e₀ e₁ e₂ = 1 := by
  obtain ⟨h00, h11, h22, h01, h02, h12⟩ := hFrame
  have h10 : dot3 e₁ e₀ = 0 := by rw [cbe_dot3_comm]; exact h01
  have h20 : dot3 e₂ e₀ = 0 := by rw [cbe_dot3_comm]; exact h02
  have h21 : dot3 e₂ e₁ = 0 := by rw [cbe_dot3_comm]; exact h12
  let E : Matrix (Fin 3) (Fin 3) ℝ := frameMatrix3 e₀ e₁ e₂
  have hRight : E * Eᵀ = 1 := by
    ext i j
    rw [Matrix.mul_apply, Fin.sum_univ_three]
    fin_cases i <;> fin_cases j <;> simp [E, frameMatrix3]
    · simpa [dot3, Fin.sum_univ_three] using h00
    · simpa [dot3, Fin.sum_univ_three] using h01
    · simpa [dot3, Fin.sum_univ_three] using h02
    · simpa [dot3, Fin.sum_univ_three] using h10
    · simpa [dot3, Fin.sum_univ_three] using h11
    · simpa [dot3, Fin.sum_univ_three] using h12
    · simpa [dot3, Fin.sum_univ_three] using h20
    · simpa [dot3, Fin.sum_univ_three] using h21
    · simpa [dot3, Fin.sum_univ_three] using h22
  have hLeft : Eᵀ * E = 1 := by
    rwa [mul_eq_one_comm]
  have hMulDot : dotProduct (E.mulVec ψ) (E.mulVec ψ) = dotProduct ψ ψ := by
    have hVec : dotProduct ψ ((Eᵀ * E).mulVec ψ) = dotProduct (E.mulVec ψ) (E.mulVec ψ) := by
      rw [← Matrix.mulVec_mulVec, Matrix.dotProduct_mulVec, Matrix.vecMul_transpose]
    rw [← hVec, hLeft, Matrix.one_mulVec]
  have hAbs2 : ∀ x : ℝ, absPowQ x 2 = x ^ 2 := by
    intro x
    have h1 := thm_bmu_fine_graining_forces_q_eq_two.2.2.1 x 2 (by decide)
    push_cast at h1
    rw [h1, sq_abs]
  unfold frameSumQ rayResponseQ
  rw [hAbs2, hAbs2, hAbs2]
  have hRow0 : E.mulVec ψ 0 = dot3 ψ e₀ := by
    rw [cbe_dot3_comm]; unfold dot3; simp [E, frameMatrix3, Matrix.mulVec, dotProduct]
  have hRow1 : E.mulVec ψ 1 = dot3 ψ e₁ := by
    rw [cbe_dot3_comm]; unfold dot3; simp [E, frameMatrix3, Matrix.mulVec, dotProduct]
  have hRow2 : E.mulVec ψ 2 = dot3 ψ e₂ := by
    rw [cbe_dot3_comm]; unfold dot3; simp [E, frameMatrix3, Matrix.mulVec, dotProduct]
  have hSumSq : (dot3 ψ e₀) ^ 2 + (dot3 ψ e₁) ^ 2 + (dot3 ψ e₂) ^ 2 =
      dotProduct (E.mulVec ψ) (E.mulVec ψ) := by
    rw [dotProduct, Fin.sum_univ_three, hRow0, hRow1, hRow2]
    ring
  rw [hSumSq, hMulDot]
  simpa [dot3, dotProduct] using hNorm

private theorem cbe_hadFrame_frameSumQ (q : ℝ) :
    frameSumQ q stdE0 hadU0 hadU1 hadU2 = rpowPos 2 (1 - q / 2) := by
  have hSq2 : (Real.sqrt 2) ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hNe2 : Real.sqrt 2 ≠ 0 := ne_of_gt (Vibe.Base.RealAnalysis.sqrt_pos_of_pos (by norm_num))
  have hD0 : dot3 stdE0 hadU0 = 1 / Real.sqrt 2 := by
    unfold dot3 stdE0 hadU0; rw [Fin.sum_univ_three]; simp
  have hD1 : dot3 stdE0 hadU1 = 1 / Real.sqrt 2 := by
    unfold dot3 stdE0 hadU1; rw [Fin.sum_univ_three]; simp
  have hD2 : dot3 stdE0 hadU2 = 0 := by
    unfold dot3 stdE0 hadU2; rw [Fin.sum_univ_three]; simp
  have hSqHalf : (1 / Real.sqrt 2) ^ 2 = 1 / 2 := by
    rw [div_pow, one_pow, hSq2]
  unfold frameSumQ rayResponseQ
  rw [hD0, hD1, hD2, ← cbe_powSqMod_sq_eq_absPowQ, hSqHalf]
  have hZero : absPowQ 0 q = 0 := by unfold absPowQ; simp
  rw [hZero, add_zero]
  have hInv := cbe_powSqMod_inv_nat (m := 2) (by decide) q
  push_cast at hInv
  rw [hInv]
  have h2 : (2 : ℝ) = rpowPos 2 1 := (cbe_rpowPos_one (by norm_num)).symm
  calc rpowPos 2 (-(q / 2)) + rpowPos 2 (-(q / 2))
      = (2 : ℝ) * rpowPos 2 (-(q / 2)) := by ring
    _ = rpowPos 2 1 * rpowPos 2 (-(q / 2)) := by rw [← h2]
    _ = rpowPos 2 (1 + -(q / 2)) := (cbe_rpowPos_add 2 1 (-(q / 2))).symm
    _ = rpowPos 2 (1 - q / 2) := by rw [sub_eq_add_neg]

private theorem cbe_triW0_frameSumQ (q : ℝ) :
    frameSumQ q triW0 stdE0 stdE1 stdE2 = rpowPos 3 (1 - q / 2) := by
  have hSq3 : (Real.sqrt 3) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hD0 : dot3 triW0 stdE0 = 1 / Real.sqrt 3 := by
    unfold dot3 triW0 stdE0; rw [Fin.sum_univ_three]; simp
  have hD1 : dot3 triW0 stdE1 = 1 / Real.sqrt 3 := by
    unfold dot3 triW0 stdE1; rw [Fin.sum_univ_three]; simp
  have hD2 : dot3 triW0 stdE2 = 1 / Real.sqrt 3 := by
    unfold dot3 triW0 stdE2; rw [Fin.sum_univ_three]; simp
  have hSqThird : (1 / Real.sqrt 3) ^ 2 = 1 / 3 := by
    rw [div_pow, one_pow, hSq3]
  unfold frameSumQ rayResponseQ
  rw [hD0, hD1, hD2, ← cbe_powSqMod_sq_eq_absPowQ, hSqThird]
  have hInv := cbe_powSqMod_inv_nat (m := 3) (by decide) q
  push_cast at hInv
  rw [hInv]
  have h3 : (3 : ℝ) = rpowPos 3 1 := (cbe_rpowPos_one (by norm_num)).symm
  calc rpowPos 3 (-(q / 2)) + rpowPos 3 (-(q / 2)) + rpowPos 3 (-(q / 2))
      = (3 : ℝ) * rpowPos 3 (-(q / 2)) := by ring
    _ = rpowPos 3 1 * rpowPos 3 (-(q / 2)) := by rw [← h3]
    _ = rpowPos 3 (1 + -(q / 2)) := (cbe_rpowPos_add 3 1 (-(q / 2))).symm
    _ = rpowPos 3 (1 - q / 2) := by rw [sub_eq_add_neg]

/-- **Headline Theorem 2 (Discrete Algebraic Gleason Frame-Function Uniqueness in `ℝ^3`):**
    1. Exact orthonormality of `stdFrame3`, `{±1, 0}` frame `hadFrame3`, and symmetric trihedral
       frame `triFrame3` (containing `(1/√3, 1/√3, 1/√3)`).
    2. Universal `q = 2` Parseval additivity: for every unit state `ψ : R3` and every orthonormal
       triple `(e₀, e₁, e₂)` in `ℝ^3`, `frameSumQ 2 ψ e₀ e₁ e₂ = 1`.
    3. Universal `L^q` frame-function uniqueness: for any `q : ℝ`, frame-function additivity across
       all orthonormal triples in `ℝ^3` holds if and only if `q = 2`, and even on the single
       explicit witness pair `(stdE0, hadFrame3)` or `(triW0, stdFrame3)`, `frameSumQ = 1 ↔ q = 2`.
    4. Quantitative explicit violations on `hadFrame3` (`√2 ≠ 1` at `q = 1`, `1/2 ≠ 1` at `q = 4`,
       `2 ≠ 1` at `q = 0`) and on `triW0` (`√3 ≠ 1` at `q = 1`, `1/3 ≠ 1` at `q = 4`, `3 ≠ 1` at
       `q = 0`). -/
theorem thm_cbe_frame_function_orthogonality_uniqueness_r3 :
    (IsOrthoFrame3 stdE0 stdE1 stdE2 ∧
     IsOrthoFrame3 hadU0 hadU1 hadU2 ∧
     IsOrthoFrame3 triW0 triW1 triW2) ∧
    (∀ ψ e₀ e₁ e₂ : R3, dot3 ψ ψ = 1 → IsOrthoFrame3 e₀ e₁ e₂ → frameSumQ 2 ψ e₀ e₁ e₂ = 1) ∧
    (∀ q : ℝ,
      ((∀ ψ e₀ e₁ e₂ : R3, dot3 ψ ψ = 1 → IsOrthoFrame3 e₀ e₁ e₂ → frameSumQ q ψ e₀ e₁ e₂ = 1) ↔
        q = 2)) ∧
    (∀ q : ℝ,
      (frameSumQ q stdE0 hadU0 hadU1 hadU2 = 1 ↔ q = 2) ∧
      (frameSumQ q triW0 stdE0 stdE1 stdE2 = 1 ↔ q = 2)) ∧
    ((frameSumQ 1 stdE0 hadU0 hadU1 hadU2 = Real.sqrt 2 ∧
      frameSumQ 4 stdE0 hadU0 hadU1 hadU2 = 1 / 2 ∧
      frameSumCount stdE0 hadU0 hadU1 hadU2 = 2) ∧
     (frameSumQ 1 triW0 stdE0 stdE1 stdE2 = Real.sqrt 3 ∧
      frameSumQ 4 triW0 stdE0 stdE1 stdE2 = 1 / 3 ∧
      frameSumCount triW0 stdE0 stdE1 stdE2 = 3)) := by
  have hNe2 : Real.sqrt 2 ≠ 0 := ne_of_gt (Vibe.Base.RealAnalysis.sqrt_pos_of_pos (by norm_num))
  have hNe3 : Real.sqrt 3 ≠ 0 := ne_of_gt (Vibe.Base.RealAnalysis.sqrt_pos_of_pos (by norm_num))
  have hHadIff : ∀ q : ℝ, frameSumQ q stdE0 hadU0 hadU1 hadU2 = 1 ↔ q = 2 := by
    intro q
    rw [cbe_hadFrame_frameSumQ q, cbe_rpowPos_eq_one_iff (by norm_num : (1 : ℝ) < 2)]
    constructor <;> intro h <;> linarith
  have hTriIff : ∀ q : ℝ, frameSumQ q triW0 stdE0 stdE1 stdE2 = 1 ↔ q = 2 := by
    intro q
    rw [cbe_triW0_frameSumQ q, cbe_rpowPos_eq_one_iff (by norm_num : (1 : ℝ) < 3)]
    constructor <;> intro h <;> linarith
  refine ⟨⟨cbe_isOrthoFrame3_std, cbe_isOrthoFrame3_had, cbe_isOrthoFrame3_tri⟩,
    cbe_parseval_r3, ?_, fun q => ⟨hHadIff q, hTriIff q⟩, ⟨?_, ?_⟩⟩
  · intro q
    constructor
    · intro hAll
      have hInst := hAll stdE0 hadU0 hadU1 hadU2 cbe_isOrthoFrame3_std.1 cbe_isOrthoFrame3_had
      exact (hHadIff q).mp hInst
    · intro hq ψ e₀ e₁ e₂ hN hF
      subst hq
      exact cbe_parseval_r3 ψ e₀ e₁ e₂ hN hF
  · refine ⟨?_, ?_, ?_⟩
    · rw [cbe_hadFrame_frameSumQ 1, show (1 - (1 : ℝ) / 2) = 1 / 2 by norm_num,
          cbe_rpowPos_half_eq_sqrt (by norm_num)]
    · rw [cbe_hadFrame_frameSumQ 4, show (1 - (4 : ℝ) / 2) = -1 by norm_num,
          cbe_rpowPos_neg_one (by norm_num)]
    · unfold frameSumCount rayResponseCount
      have hD0 : dot3 stdE0 hadU0 = 1 / Real.sqrt 2 := by
        unfold dot3 stdE0 hadU0; rw [Fin.sum_univ_three]; simp
      have hD1 : dot3 stdE0 hadU1 = 1 / Real.sqrt 2 := by
        unfold dot3 stdE0 hadU1; rw [Fin.sum_univ_three]; simp
      have hD2 : dot3 stdE0 hadU2 = 0 := by
        unfold dot3 stdE0 hadU2; rw [Fin.sum_univ_three]; simp
      have hNz : (1 / Real.sqrt 2 : ℝ) ≠ 0 := div_ne_zero (by norm_num) hNe2
      rw [hD0, hD1, hD2, ite_eq_right hNz, ite_eq_left rfl]
      norm_num
  · refine ⟨?_, ?_, ?_⟩
    · rw [cbe_triW0_frameSumQ 1, show (1 - (1 : ℝ) / 2) = 1 / 2 by norm_num,
          cbe_rpowPos_half_eq_sqrt (by norm_num)]
    · rw [cbe_triW0_frameSumQ 4, show (1 - (4 : ℝ) / 2) = -1 by norm_num,
          cbe_rpowPos_neg_one (by norm_num)]
    · unfold frameSumCount rayResponseCount
      have hD0 : dot3 triW0 stdE0 = 1 / Real.sqrt 3 := by
        unfold dot3 triW0 stdE0; rw [Fin.sum_univ_three]; simp
      have hD1 : dot3 triW0 stdE1 = 1 / Real.sqrt 3 := by
        unfold dot3 triW0 stdE1; rw [Fin.sum_univ_three]; simp
      have hD2 : dot3 triW0 stdE2 = 1 / Real.sqrt 3 := by
        unfold dot3 triW0 stdE2; rw [Fin.sum_univ_three]; simp
      have hNz : (1 / Real.sqrt 3 : ℝ) ≠ 0 := div_ne_zero (by norm_num) hNe3
      rw [hD0, hD1, hD2, ite_eq_right hNz]
      norm_num


/-! ## Section 3: Coupled Many-Dock Decoherence, Dynamical Einselection & Concentration -/

/-- Pointer-commuting single-dock controlled unitary on `System × BathDock` (`Fin 2 × Fin 2`):
    leaves the bath dock unchanged on pointer state `|0⟩` and applies the orthogonal rotation
    `[[γ, -s], [s, γ]]` (`γ^2 + s^2 = 1`) on pointer state `|1⟩`. -/
def dockCtrlMat (γ s : ℝ) : Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℝ :=
  Matrix.of fun p q =>
    if p.1 = q.1 then
      if p.1.val = 0 then
        if p.2 = q.2 then 1 else 0
      else
        match p.2.val, q.2.val with
        | 0, 0 => γ
        | 0, 1 => -s
        | 1, 0 => s
        | _, _ => γ
    else 0

/-- Pointer observable `Z_S ⊗ I_B` on `Fin 2 × Fin 2`. -/
def dockPointerZ : Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℝ :=
  fwaDiagMat fun p => if p.1.val = 0 then (1 : ℝ) else -1

/-- Fresh bath-dock vacuum projector `|0⟩⟨0|_B` on `Fin 2`. -/
def bathVacuumProj : Matrix (Fin 2) (Fin 2) ℝ :=
  fwaDiagMat fun i => if i.val = 0 then (1 : ℝ) else 0

/-- Coherent `|+⟩⟨+|` density matrix on `Fin 2` (non-commuting with `Z_S`). -/
noncomputable def plusStateRho : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.of fun _ _ => (1 / 2 : ℝ)

/-- Exact single-dock unitary partial-trace decoherence channel
    `Φ_{γ, s}(ρ) = Tr_B(U_{ctrl} (ρ ⊗ |0⟩⟨0|_B) U_{ctrl}^T)`. -/
def dockDecohChannel (γ s : ℝ) (ρ : Matrix (Fin 2) (Fin 2) ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  partialTraceRight (dockCtrlMat γ s * kronMat ρ bathVacuumProj * (dockCtrlMat γ s)ᵀ)

/-- Exact `M`-dock hyperbolic bath decoherence channel obtained by coupling `M` independent fresh
    bath docks `D_1, ..., D_M` sequentially under `U_env = ∑_a |a⟩⟨a|_S ⊗ U_a^{(1)} ⊗ ... ⊗ U_a^{(M)}`. -/
def iterDockDecoh (γ s : ℝ) : ℕ → Matrix (Fin 2) (Fin 2) ℝ → Matrix (Fin 2) (Fin 2) ℝ
  | 0, ρ => ρ
  | M + 1, ρ => dockDecohChannel γ s (iterDockDecoh γ s M ρ)

/-- Density-matrix purity `Tr(ρ^2)` on `Fin 2`. -/
def purity2 (ρ : Matrix (Fin 2) (Fin 2) ℝ) : ℝ :=
  ∑ i : Fin 2, ∑ j : Fin 2, ρ i j * ρ j i

private theorem cbe_dockCtrlMat_unitary_and_commutes (γ s : ℝ) (hUnit : γ ^ 2 + s ^ 2 = 1) :
    (dockCtrlMat γ s)ᵀ * dockCtrlMat γ s = 1 ∧
    dockCtrlMat γ s * (dockCtrlMat γ s)ᵀ = 1 ∧
    dockCtrlMat γ s * dockPointerZ = dockPointerZ * dockCtrlMat γ s := by
  refine ⟨?_, ?_, ?_⟩
  · ext ⟨a, b⟩ ⟨c, d⟩
    rw [Matrix.mul_apply, Fintype.sum_prod_type, Fin.sum_univ_two, Fin.sum_univ_two]
    fin_cases a <;> fin_cases b <;> fin_cases c <;> fin_cases d <;>
      simp [dockCtrlMat] <;> nlinarith
  · ext ⟨a, b⟩ ⟨c, d⟩
    rw [Matrix.mul_apply, Fintype.sum_prod_type, Fin.sum_univ_two, Fin.sum_univ_two]
    fin_cases a <;> fin_cases b <;> fin_cases c <;> fin_cases d <;>
      simp [dockCtrlMat] <;> nlinarith
  · ext ⟨a, b⟩ ⟨c, d⟩
    rw [Matrix.mul_apply, Matrix.mul_apply, Fintype.sum_prod_type, Fintype.sum_prod_type,
      Fin.sum_univ_two, Fin.sum_univ_two, Fin.sum_univ_two, Fin.sum_univ_two]
    fin_cases a <;> fin_cases b <;> fin_cases c <;> fin_cases d <;>
      simp [dockCtrlMat, dockPointerZ, fwaDiagMat]

private theorem cbe_dockDecohChannel_entries (γ s : ℝ) (hUnit : γ ^ 2 + s ^ 2 = 1)
    (ρ : Matrix (Fin 2) (Fin 2) ℝ) :
    dockDecohChannel γ s ρ 0 0 = ρ 0 0 ∧
    dockDecohChannel γ s ρ 1 1 = ρ 1 1 ∧
    dockDecohChannel γ s ρ 0 1 = ρ 0 1 * γ ∧
    dockDecohChannel γ s ρ 1 0 = ρ 1 0 * γ := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · unfold dockDecohChannel partialTraceRight
    simp [Matrix.mul_apply, Fintype.sum_prod_type, Fin.sum_univ_two,
      dockCtrlMat, kronMat, bathVacuumProj, fwaDiagMat]
  · unfold dockDecohChannel partialTraceRight
    simp [Matrix.mul_apply, Fintype.sum_prod_type, Fin.sum_univ_two,
      dockCtrlMat, kronMat, bathVacuumProj, fwaDiagMat]
    calc γ * ρ 1 1 * γ + s * ρ 1 1 * s = (γ ^ 2 + s ^ 2) * ρ 1 1 := by ring
      _ = 1 * ρ 1 1 := by rw [hUnit]
      _ = ρ 1 1 := one_mul _
  · unfold dockDecohChannel partialTraceRight
    simp [Matrix.mul_apply, Fintype.sum_prod_type, Fin.sum_univ_two,
      dockCtrlMat, kronMat, bathVacuumProj, fwaDiagMat]
  · unfold dockDecohChannel partialTraceRight
    simp [Matrix.mul_apply, Fintype.sum_prod_type, Fin.sum_univ_two,
      dockCtrlMat, kronMat, bathVacuumProj, fwaDiagMat]
    ring

private theorem cbe_iterDockDecoh_entries (γ s : ℝ) (hUnit : γ ^ 2 + s ^ 2 = 1)
    (ρ : Matrix (Fin 2) (Fin 2) ℝ) : ∀ M : ℕ,
    iterDockDecoh γ s M ρ 0 0 = ρ 0 0 ∧
    iterDockDecoh γ s M ρ 1 1 = ρ 1 1 ∧
    iterDockDecoh γ s M ρ 0 1 = ρ 0 1 * γ ^ M ∧
    iterDockDecoh γ s M ρ 1 0 = ρ 1 0 * γ ^ M := by
  intro M
  induction M with
  | zero =>
    simp [iterDockDecoh]
  | succ k ih =>
    obtain ⟨h00, h11, h01, h10⟩ := ih
    obtain ⟨c00, c11, c01, c10⟩ := cbe_dockDecohChannel_entries γ s hUnit (iterDockDecoh γ s k ρ)
    refine ⟨?_, ?_, ?_, ?_⟩
    · simp only [iterDockDecoh, c00, h00]
    · simp only [iterDockDecoh, c11, h11]
    · simp only [iterDockDecoh, c01, h01, pow_succ]; ring
    · simp only [iterDockDecoh, c10, h10, pow_succ]; ring

private theorem cbe_bernoulli_lower (d : ℝ) (hd : 0 ≤ d) :
    ∀ M : ℕ, 1 + (M : ℝ) * d ≤ (1 + d) ^ M := by
  intro M
  induction M with
  | zero =>
    simp
  | succ k ih =>
    rw [pow_succ, Nat.cast_succ]
    have hQuad : 0 ≤ (k : ℝ) * d * d := by positivity
    nlinarith

private theorem cbe_geom_decay_to_zero {r : ℝ} (hr0 : 0 ≤ r) (hr1 : r < 1)
    {η : ℝ} (hη : 0 < η) :
    ∃ M₀ : ℕ, ∀ M : ℕ, M₀ ≤ M → r ^ M < η := by
  rcases eq_or_lt_of_le hr0 with rfl | hrPos
  · refine ⟨1, fun M hM => ?_⟩
    have hNz : M ≠ 0 := by omega
    rw [zero_pow hNz]
    exact hη
  · set d : ℝ := (1 - r) / r
    have hdPos : 0 < d := div_pos (by linarith) hrPos
    obtain ⟨M₀, hM₀⟩ := exists_nat_gt (1 / (η * d))
    refine ⟨M₀, fun M hM => ?_⟩
    have hMR : (M₀ : ℝ) ≤ (M : ℝ) := by exact_mod_cast hM
    have hOnePlus : 1 + d = 1 / r := by
      dsimp [d]
      field_simp [ne_of_gt hrPos]
      ring
    have hBern := cbe_bernoulli_lower d (le_of_lt hdPos) M
    rw [hOnePlus, div_pow, one_pow] at hBern
    have hrMPos : 0 < r ^ M := pow_pos hrPos M
    have hDenPos : 0 < 1 + (M : ℝ) * d := by positivity
    have hLeInv : r ^ M ≤ 1 / (1 + (M : ℝ) * d) := by
      rw [le_div_iff₀ hDenPos]
      have hMul := (le_div_iff₀ hrMPos).mp hBern
      linarith
    have hEtaDPos : 0 < η * d := mul_pos hη hdPos
    have hLt1 : 1 / (η * d) < (M : ℝ) := lt_of_lt_of_le hM₀ hMR
    have hMulEta : 1 < (M : ℝ) * (η * d) := (div_lt_iff₀ hEtaDPos).mp hLt1
    have hInvLt : 1 / (1 + (M : ℝ) * d) < η := by
      rw [div_lt_iff₀ hDenPos]
      nlinarith
    exact lt_of_le_of_lt hLeInv hInvLt

private theorem cbe_bornWeightN_nonneg (p : ℝ) (hp0 : 0 ≤ p) (hp1 : p ≤ 1) (N : ℕ)
    (x : Fin N → Bool) : 0 ≤ bornWeightN p N x := by
  unfold bornWeightN
  refine Finset.prod_nonneg fun t _ => ?_
  cases x t <;> simp <;> linarith

private theorem cbe_coupled_chernoff_tail (p δ ε : ℝ) (hε : 0 < ε) (hδ : |δ| ≤ ε / 4)
    (hp0 : 0 ≤ p + δ) (hp1 : p + δ ≤ 1) {N : ℕ} (hN : 1 ≤ N) :
    (∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => ε ≤ |(hitsN x : ℝ) / (N : ℝ) - p|),
        bornWeightN (p + δ) N x) ≤ 2 * Real.exp (-2 * (N : ℝ) * (ε - |δ|) ^ 2) ∧
    2 * Real.exp (-2 * (N : ℝ) * (ε - |δ|) ^ 2) ≤ 2 * Real.exp (-(9 / 8) * (N : ℝ) * ε ^ 2) := by
  have hEpsShiftPos : 0 < ε - |δ| := by linarith
  have hSub :
      Finset.univ.filter (fun x : Fin N → Bool => ε ≤ |(hitsN x : ℝ) / (N : ℝ) - p|) ⊆
      Finset.univ.filter (fun x : Fin N → Bool => ε - |δ| ≤ |(hitsN x : ℝ) / (N : ℝ) - (p + δ)|) := by
    intro x hx
    have hIn : ε ≤ |(hitsN x : ℝ) / (N : ℝ) - p| := (Finset.mem_filter.mp hx).2
    rw [Finset.mem_filter]
    refine ⟨Finset.mem_univ _, ?_⟩
    have hTri : |(hitsN x : ℝ) / (N : ℝ) - p| ≤
        |(hitsN x : ℝ) / (N : ℝ) - (p + δ)| + |δ| := by
      have hRewrite : (hitsN x : ℝ) / (N : ℝ) - p = ((hitsN x : ℝ) / (N : ℝ) - (p + δ)) + δ := by
        ring
      rw [hRewrite]
      exact abs_add_le _ _
    linarith
  have hChern :=
    ((thm_bmu_vibe_coin_split_and_chernoff_concentration.2.1 (p + δ) hp0 hp1 N).2.2.2 hN
      (ε - |δ|) hEpsShiftPos).2.2
  have hSumLe :
      (∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => ε ≤ |(hitsN x : ℝ) / (N : ℝ) - p|),
          bornWeightN (p + δ) N x) ≤ 2 * Real.exp (-2 * (N : ℝ) * (ε - |δ|) ^ 2) :=
    le_trans
      (Finset.sum_le_sum_of_subset_of_nonneg hSub (fun x _ _ => cbe_bornWeightN_nonneg (p + δ) hp0 hp1 N x))
      hChern
  have hExpLe : 2 * Real.exp (-2 * (N : ℝ) * (ε - |δ|) ^ 2) ≤
      2 * Real.exp (-(9 / 8) * (N : ℝ) * ε ^ 2) := by
    have hSqGe : (3 * ε / 4) ^ 2 ≤ (ε - |δ|) ^ 2 := by nlinarith
    have hNnn : (0 : ℝ) ≤ (N : ℝ) := Nat.cast_nonneg N
    have hArgLe : -2 * (N : ℝ) * (ε - |δ|) ^ 2 ≤ -(9 / 8) * (N : ℝ) * ε ^ 2 := by nlinarith
    have hE := Vibe.Base.RealAnalysis.exp_le_exp hArgLe
    linarith
  exact ⟨hSumLe, hExpLe⟩

/-- **Headline Theorem 3 (Many-Dock Decoherence, Dynamical Einselection & Coupled Concentration):**
    1. Exact single-dock pointer-commuting unitarity: whenever `γ^2 + s^2 = 1`, `dockCtrlMat γ s`
       is exact two-sided orthogonal (`U^T U = U U^T = I`) and commutes with `dockPointerZ`.
    2. Exact `M`-dock pointer-diagonal invariance and exponential off-diagonal decoherence: for
       every `M : ℕ` and density matrix `ρ`, `(iterDockDecoh γ s M ρ) a a = ρ a a` (zero pointer
       leakage) and `|(iterDockDecoh γ s M ρ) 0 1| = |ρ 0 1| * |γ|^M`, which converges below any
       `η > 0` for sufficiently large `M` whenever `|γ| < 1`.
    3. Dynamical einselection contrast: on the non-commuting superposition `plusStateRho`, purity
       decays monotonically as `1/2 + (1/2) γ^{2M}` toward the maximally mixed pointer floor `1/2`,
       whereas the uncoupled negative control (`γ = 1, s = 0`) leaves every density matrix strictly
       unchanged (`100%` coherence preserved, `0` einselection).
    4. Coupled multi-trial Born concentration: for weak inter-trial bath correlation `|δ| ≤ ε / 4`,
       the exact `N`-trial Born tail remains exponentially tight (`≤ 2 exp(-2 N (ε - |δ|)^2) ≤
       2 exp(-(9/8) N ε^2)`), and any coupled distribution `W` within bath-echo total-variation
       distance `|γ|^M` of `bornWeightN (p + δ) N` obeys the combined exponential bound
       `≤ 2 exp(-2 N (ε - |δ|)^2) + |γ|^M`. -/
theorem thm_cbe_many_dock_decoherence_einselection_and_product_concentration :
    (∀ γ s : ℝ, γ ^ 2 + s ^ 2 = 1 →
      (dockCtrlMat γ s)ᵀ * dockCtrlMat γ s = 1 ∧
      dockCtrlMat γ s * (dockCtrlMat γ s)ᵀ = 1 ∧
      dockCtrlMat γ s * dockPointerZ = dockPointerZ * dockCtrlMat γ s) ∧
    (∀ (γ s : ℝ), γ ^ 2 + s ^ 2 = 1 → ∀ (ρ : Matrix (Fin 2) (Fin 2) ℝ) (M : ℕ),
      (∀ a : Fin 2, iterDockDecoh γ s M ρ a a = ρ a a) ∧
      |iterDockDecoh γ s M ρ 0 1| = |ρ 0 1| * |γ| ^ M) ∧
    (∀ (γ s : ℝ), γ ^ 2 + s ^ 2 = 1 → |γ| < 1 →
      ∀ (ρ : Matrix (Fin 2) (Fin 2) ℝ) (η : ℝ), 0 < η →
        ∃ M₀ : ℕ, ∀ M : ℕ, M₀ ≤ M → |iterDockDecoh γ s M ρ 0 1| < η) ∧
    (∀ (γ s : ℝ), γ ^ 2 + s ^ 2 = 1 → ∀ M : ℕ,
      purity2 (iterDockDecoh γ s M plusStateRho) = 1 / 2 + (1 / 2) * γ ^ (2 * M)) ∧
    (∀ (ρ : Matrix (Fin 2) (Fin 2) ℝ) (M : ℕ), iterDockDecoh 1 0 M ρ = ρ) ∧
    (∀ (p δ ε : ℝ), 0 < ε → |δ| ≤ ε / 4 → 0 ≤ p + δ → p + δ ≤ 1 →
      ∀ (N : ℕ), 1 ≤ N →
        (∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => ε ≤ |(hitsN x : ℝ) / (N : ℝ) - p|),
            bornWeightN (p + δ) N x) ≤ 2 * Real.exp (-2 * (N : ℝ) * (ε - |δ|) ^ 2) ∧
        2 * Real.exp (-2 * (N : ℝ) * (ε - |δ|) ^ 2) ≤ 2 * Real.exp (-(9 / 8) * (N : ℝ) * ε ^ 2) ∧
        (∀ (W : (Fin N → Bool) → ℝ) (γ : ℝ) (M : ℕ),
          (∑ x : Fin N → Bool, |W x - bornWeightN (p + δ) N x|) ≤ |γ| ^ M →
          (∑ x ∈ Finset.univ.filter (fun x : Fin N → Bool => ε ≤ |(hitsN x : ℝ) / (N : ℝ) - p|),
              W x) ≤ 2 * Real.exp (-2 * (N : ℝ) * (ε - |δ|) ^ 2) + |γ| ^ M)) := by
  refine ⟨cbe_dockCtrlMat_unitary_and_commutes, ?_, ?_, ?_, ?_, ?_⟩
  · intro γ s hUnit ρ M
    obtain ⟨h00, h11, h01, _⟩ := cbe_iterDockDecoh_entries γ s hUnit ρ M
    refine ⟨fun a => by fin_cases a <;> assumption, ?_⟩
    rw [h01, abs_mul, abs_pow]
  · intro γ s hUnit hGamLt ρ η hη
    by_cases hOff : ρ 0 1 = 0
    · refine ⟨0, fun M _ => ?_⟩
      obtain ⟨_, _, h01, _⟩ := cbe_iterDockDecoh_entries γ s hUnit ρ M
      rw [h01, hOff, zero_mul, abs_zero]
      exact hη
    · have hOffPos : 0 < |ρ 0 1| := abs_pos.mpr hOff
      obtain ⟨M₀, hM₀⟩ := cbe_geom_decay_to_zero (abs_nonneg γ) hGamLt (div_pos hη hOffPos)
      refine ⟨M₀, fun M hM => ?_⟩
      obtain ⟨_, _, h01, _⟩ := cbe_iterDockDecoh_entries γ s hUnit ρ M
      rw [h01, abs_mul, abs_pow]
      have hLt := hM₀ M hM
      have hMul := (lt_div_iff₀ hOffPos).mp hLt
      linarith
  · intro γ s hUnit M
    obtain ⟨h00, h11, h01, h10⟩ := cbe_iterDockDecoh_entries γ s hUnit plusStateRho M
    unfold purity2
    rw [Fin.sum_univ_two, Fin.sum_univ_two, Fin.sum_univ_two]
    rw [h00, h11, h01, h10]
    simp only [plusStateRho, Matrix.of_apply]
    have hPow2 : γ ^ M * γ ^ M = γ ^ (2 * M) := by
      rw [← pow_add, two_mul]
    nlinarith
  · intro ρ M
    obtain ⟨h00, h11, h01, h10⟩ := cbe_iterDockDecoh_entries 1 0 (by norm_num) ρ M
    ext i j
    fin_cases i <;> fin_cases j
    · exact h00
    · simpa using h01
    · simpa using h10
    · exact h11
  · intro p δ ε hε hδ hp0 hp1 N hN
    obtain ⟨hTail, hExpLe⟩ := cbe_coupled_chernoff_tail p δ ε hε hδ hp0 hp1 hN
    refine ⟨hTail, hExpLe, ?_⟩
    intro W γ M hTV
    set S := Finset.univ.filter (fun x : Fin N → Bool => ε ≤ |(hitsN x : ℝ) / (N : ℝ) - p|)
    have hDiffLe :
        ∑ x ∈ S, W x ≤ (∑ x ∈ S, bornWeightN (p + δ) N x) +
          ∑ x ∈ S, |W x - bornWeightN (p + δ) N x| := by
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_le_sum fun x _ => ?_
      have hLe : W x - bornWeightN (p + δ) N x ≤ |W x - bornWeightN (p + δ) N x| := le_abs_self _
      linarith
    have hSubTV :
        ∑ x ∈ S, |W x - bornWeightN (p + δ) N x| ≤
          ∑ x : Fin N → Bool, |W x - bornWeightN (p + δ) N x| :=
      Finset.sum_le_univ_sum_of_nonneg fun x => abs_nonneg _
    linarith

end CyclotomicBornSubgroupAndEinselection3434
end Vibe
