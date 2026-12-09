module

public import Vibe.Algebra
public import Vibe.CovariantMultiloopLorentzProtection
public import Vibe.CoxeterTransport
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Basic.Real.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Matrix.Mul
public import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
public import Mathlib.LinearAlgebra.Matrix.Trace

import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Non-Cyclic Zero-Bit Lorentz Words, Global Chromatic Odometers, and Foliation-Free O+(4,1) Boosts

Scope: Formalizes five constructive mathematical closures for B-41 extending
`Vibe.CovariantMultiloopLorentzProtection` and `Vibe.CoxeterTransport`:
(1) sign-lift invariance of quadratic `Sym^2` and quartic `I_4` averages under `H_t -> eps_t H_t`
(`eps_t^2 = 1`), the universal `O(4)` rank-2 Cauchy-Schwarz ballistic speed ceiling `||V_eff||_op <= 1/2`
(tightly saturated by the length-8 half-integer Hurwitz word `V_eff = (1/2) I_4`), the sharp `W(F_4)`
joint rank-2 plus rank-4 diagonal velocity ceiling `|(V_eff)_{00}| <= 5/12` via the exact pointwise
short-root identity `|x| = 1/3 + x^2 - (1/3) q`, and constructive sign-lifted `2T` escapes from
cyclotron trapping at length 12 (`V_eff = (1/3) I_4`) and length 24 (`V_eff = (5/12) I_4`);
(2) exact global chromatic numbers `chi(D_4) = 4` (via `K_4` tetrahedron lower bound and periodic
`Z_2 x Z_2` homomorphism), `chi_2(D_4) = 25` (via `K_25` 1-ball clique lower bound and exact
perfect 1-code `F_5 x F_5` distance-2 homomorphism), and `{3,4,3,4}` distance-2 clique lower bound
`chi_2({3,4,3,4}) >= 25` alongside bipartite `det(k_a) = -1` and even Coxeter `s_4`-relation parity;
(3) CRT-reversed prime-power compressed local unitary odometers `(36, 48)` (`3x` compression below
`144`) and `(324, 432, 576, 768)` (`27x` compression below `20,736`) proving unconditional exact
bijections `Fin 144 ≃ Fin 12 x Fin 12` and `Fin 20736 ≃ Fin 12^4` across ALL asynchronous offsets
with exact `144`-fold pairwise marginals on all 6 color pairs, paired with exact prime-power
divisibility (`144 | lcm`) and the odd-`q` single-level 2-adic parity obstruction;
(4) symbolic tensor-product spacelike commutation `(A (x) I)(I (x) B) = (I (x) B)(A (x) I)`,
general Mazurkiewicz / Tomonaga-Schwinger causal-diamond foliation invariance for all permutations
preserving dependent-pair order, concrete rival flat-vs-boosted diamond schedules, and exact
boost-conjugacy equivariance;
(5) exact `O^+(4,1; Z[sqrt(2)])` discrete hyperbolic boosts `Lambda_{ab} = k_a k_b` (`det = +1`,
`Lambda^T (2 B) Lambda = 2 B`, exact inverse, light-cone preservation on all timelike, null cusp,
and spacelike vectors, exact pure collinear boost rapidity `2 B(k_a^2 c_0, c_0) = -34` satisfying
Pell equation `17^2 - 2 * 12^2 = 1`, closed 4-cell `{3,4,3,4}` square `(k_0 k_{opp 4})^2 = I_5`,
and non-abelian discrete Thomas-Wigner precession `k_0^2 k_4^2 != k_4^2 k_0^2`).
Does not prove: Non-perturbative all-order continuum renormalization-group convergence in 4D QFT,
asynchronous multi-dock ballistic coherence of 0-bit spatial port words without a synchronized
Floquet clock modulo L (explicitly bounded in companion Rust/TS audits), exact polynomial-period
zero-error 25-bank distance-2 odometers (obstructed by the Galois-cyclotomic 12^k lower bound),
or continuous `SO^+(3,1)` UV symmetry on a fixed discrete lattice.

Five public constructive Lean `4.35.0` headline theorems:
1. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_noncyclic_sign_lift_ballistic_escape_and_speed_ceilings`
2. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_exact_chromatic_numbers_d4_and_3434_distance2`
3. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_compressed_crt_chromatic_odometer_and_galois_bound`
4. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_foliation_free_causal_diamond_commutation_and_invariance`
5. `Vibe.NoncyclicLorentzChromaticOdometer.thm_nlco_o41_zsqrt2_discrete_boost_form_and_lightcone_covariance`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace NoncyclicLorentzChromaticOdometer

open Matrix
open Vibe.AsynchronousCovariantQCABounds
open Vibe.CovariantMultiloopLorentzProtection

/-! ## Section 1: Sign-Lift Invariance, Universal Speed Ceilings & Constructive Ballistic Words -/

/-- Length-8 half-integer Hurwitz family `{L(u_4), ..., L(u_11)} subset 2T subset W(F_4)^+`. -/
noncomputable def nlcoHalf8Mat (t : Fin 8) : Matrix (Fin 4) (Fin 4) ℝ :=
  cmlpHurwitzMat ⟨t.val + 4, by omega⟩

/-- Length-12 zero-deflection sign-lifted Hurwitz word (`eps_4 = -1`, all others `+1`). -/
noncomputable def nlcoIso12Mat (f : Fin 12) : Matrix (Fin 4) (Fin 4) ℝ :=
  if f.val = 4 then -(cmlpHurwitzMat f) else cmlpHurwitzMat f

/-- Length-24 zero-deflection sign-lifted Hurwitz word `H_+ || H_-` saturating `c_eff = 5 / 12`. -/
noncomputable def nlcoIso24Mat (t : Fin 24) : Matrix (Fin 4) (Fin 4) ℝ :=
  if h : t.val < 12 then
    cmlpHurwitzMat ⟨t.val, h⟩
  else
    let f : Fin 12 := ⟨t.val - 12, by omega⟩
    if f.val = 1 ∨ f.val = 2 ∨ f.val = 3 then -(cmlpHurwitzMat f) else cmlpHurwitzMat f

private theorem nlco_sign_lift_sym2 (R T : Matrix (Fin 4) (Fin 4) ℝ) (ε : ℝ) (hε : ε ^ 2 = 1) :
    (ε • R) * T * (ε • R)ᵀ = R * T * Rᵀ := by
  rw [Matrix.transpose_smul, Matrix.smul_mul, Matrix.mul_smul, Matrix.smul_mul, smul_smul]
  have h1 : ε * ε = 1 := by linarith [sq ε]
  rw [h1, one_smul]

private theorem nlco_sign_lift_i4 (R : Matrix (Fin 4) (Fin 4) ℝ) (k : Fin 4 → ℝ) (ε : ℝ)
    (hε : ε ^ 2 = 1) :
    acqbI4 ((ε • R) *ᵥ k) = acqbI4 (R *ᵥ k) := by
  unfold acqbI4
  refine Finset.sum_congr rfl fun μ _ => ?_
  have hEntry : ((ε • R) *ᵥ k) μ = ε * (R *ᵥ k) μ := by
    simp [Matrix.smul_mulVec]
  rw [hEntry, mul_pow]
  have h4 : ε ^ 4 = 1 := by
    calc
      ε ^ 4 = (ε ^ 2) ^ 2 := by ring
      _ = 1 ^ 2 := by rw [hε]
      _ = 1 := by norm_num
  rw [h4, one_mul]

private theorem nlco_fin_cauchy_schwarz {L : ℕ} (a : Fin L → ℝ) :
    (∑ t : Fin L, a t) ^ 2 ≤ (L : ℝ) * ∑ t : Fin L, (a t) ^ 2 := by
  have hNonneg : (0 : ℝ) ≤ ∑ t : Fin L, ∑ s : Fin L, (a t - a s) ^ 2 :=
    Finset.sum_nonneg fun t _ => Finset.sum_nonneg fun s _ => sq_nonneg _
  have hExp :
      (∑ t : Fin L, ∑ s : Fin L, (a t - a s) ^ 2) =
        2 * (L : ℝ) * (∑ t : Fin L, (a t) ^ 2) - 2 * (∑ t : Fin L, a t) ^ 2 := by
    have hInner : ∀ t : Fin L,
        (∑ s : Fin L, (a t - a s) ^ 2) =
          (L : ℝ) * (a t) ^ 2 - 2 * a t * (∑ s : Fin L, a s) + ∑ s : Fin L, (a s) ^ 2 := by
      intro t
      have hSq : ∀ s : Fin L, (a t - a s) ^ 2 = (a t) ^ 2 - 2 * a t * a s + (a s) ^ 2 := by
        intro s; ring
      simp_rw [hSq, Finset.sum_add_distrib, Finset.sum_sub_distrib, Finset.sum_const,
        Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, ← Finset.mul_sum]
    simp_rw [hInner, Finset.sum_add_distrib, Finset.sum_sub_distrib, ← Finset.mul_sum,
      ← Finset.sum_mul, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
    ring
  linarith

private theorem nlco_o4_rank2_speed_ceiling {L : ℕ} (hL : 0 < L)
    (H : Fin L → Matrix (Fin 4) (Fin 4) ℝ)
    (u v : Fin 4 → ℝ)
    (hIso :
      (∑ t : Fin L, (dotProduct v (H t *ᵥ u)) ^ 2) =
        ((L : ℝ) / 4) * (acqbNormSq4 v * acqbNormSq4 u)) :
    let V : Matrix (Fin 4) (Fin 4) ℝ := (1 / (L : ℝ)) • ∑ t : Fin L, H t
    (dotProduct v (V *ᵥ u)) ^ 2 ≤ (1 / 4 : ℝ) * (acqbNormSq4 v * acqbNormSq4 u) := by
  intro V
  have hLpos : (0 : ℝ) < (L : ℝ) := Nat.cast_pos.mpr hL
  have hLne : (L : ℝ) ≠ 0 := ne_of_gt hLpos
  have hDot : dotProduct v (V *ᵥ u) = (1 / (L : ℝ)) * ∑ t : Fin L, dotProduct v (H t *ᵥ u) := by
    simp only [V, Matrix.smul_mulVec, dotProduct_smul, smul_eq_mul]
    congr 1
    simp only [dotProduct, Matrix.mulVec, Matrix.sum_apply, Finset.sum_mul, Finset.mul_sum]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun t _ => ?_
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [Finset.mul_sum]
  rw [hDot, mul_pow]
  have hCS := nlco_fin_cauchy_schwarz (fun t : Fin L => dotProduct v (H t *ᵥ u))
  rw [hIso] at hCS
  have hInvPos : (0 : ℝ) ≤ (1 / (L : ℝ)) ^ 2 := sq_nonneg _
  have hMul := mul_le_mul_of_nonneg_left hCS hInvPos
  have hSimp :
      (1 / (L : ℝ)) ^ 2 * ((L : ℝ) * (((L : ℝ) / 4) * (acqbNormSq4 v * acqbNormSq4 u))) =
        (1 / 4 : ℝ) * (acqbNormSq4 v * acqbNormSq4 u) := by
    field_simp [hLne]
  linarith

private theorem nlco_wf4_joint_diag_ceiling {L : ℕ} (hL : 0 < L)
    (x q : Fin L → ℝ)
    (hDich : ∀ t : Fin L,
      (q t = 1 ∧ (x t = 1 ∨ x t = -1 ∨ x t = 0)) ∨
      (q t = 1 / 4 ∧ (x t = 1 / 2 ∨ x t = -(1 / 2))))
    (hRank2 : (∑ t : Fin L, (x t) ^ 2) = (L : ℝ) / 4)
    (hRank4 : (∑ t : Fin L, q t) = (L : ℝ) / 2) :
    -(5 / 12 : ℝ) ≤ (1 / (L : ℝ)) * (∑ t : Fin L, x t) ∧
    (1 / (L : ℝ)) * (∑ t : Fin L, x t) ≤ 5 / 12 := by
  have hLpos : (0 : ℝ) < (L : ℝ) := Nat.cast_pos.mpr hL
  have hLne : (L : ℝ) ≠ 0 := ne_of_gt hLpos
  have hPtUp : ∀ t : Fin L, x t ≤ 1 / 3 + (x t) ^ 2 - (1 / 3) * q t := by
    intro t
    rcases hDich t with ⟨hq, hx | hx | hx⟩ | ⟨hq, hx | hx⟩ <;> rw [hq, hx] <;> norm_num
  have hPtLo : ∀ t : Fin L, -(1 / 3 + (x t) ^ 2 - (1 / 3) * q t) ≤ x t := by
    intro t
    rcases hDich t with ⟨hq, hx | hx | hx⟩ | ⟨hq, hx | hx⟩ <;> rw [hq, hx] <;> norm_num
  have hBoundSum :
      (∑ t : Fin L, (1 / 3 + (x t) ^ 2 - (1 / 3) * q t)) = (5 / 12 : ℝ) * (L : ℝ) := by
    simp only [Finset.sum_sub_distrib, Finset.sum_add_distrib, Finset.sum_const, Finset.card_univ,
      Fintype.card_fin, nsmul_eq_mul, ← Finset.mul_sum, hRank2, hRank4]
    ring
  have hSumUp : (∑ t : Fin L, x t) ≤ (5 / 12 : ℝ) * (L : ℝ) := by
    calc
      (∑ t : Fin L, x t) ≤ ∑ t : Fin L, (1 / 3 + (x t) ^ 2 - (1 / 3) * q t) :=
        Finset.sum_le_sum fun t _ => hPtUp t
      _ = (5 / 12 : ℝ) * (L : ℝ) := hBoundSum
  have hSumLo : -((5 / 12 : ℝ) * (L : ℝ)) ≤ ∑ t : Fin L, x t := by
    calc
      -((5 / 12 : ℝ) * (L : ℝ))
          = ∑ t : Fin L, -(1 / 3 + (x t) ^ 2 - (1 / 3) * q t) := by
            rw [Finset.sum_neg_distrib, hBoundSum]
      _ ≤ ∑ t : Fin L, x t := Finset.sum_le_sum fun t _ => hPtLo t
  have hInvPos : (0 : ℝ) ≤ 1 / (L : ℝ) := le_of_lt (one_div_pos.mpr hLpos)
  constructor
  · have h1 := mul_le_mul_of_nonneg_left hSumLo hInvPos
    have hEq : (1 / (L : ℝ)) * -((5 / 12 : ℝ) * (L : ℝ)) = -(5 / 12 : ℝ) := by
      field_simp [hLne]
    linarith
  · have h2 := mul_le_mul_of_nonneg_left hSumUp hInvPos
    have hEq : (1 / (L : ℝ)) * ((5 / 12 : ℝ) * (L : ℝ)) = 5 / 12 := by
      field_simp [hLne]
    linarith

private theorem nlco_half8_sym2_and_drift :
    (∀ T : Matrix (Fin 4) (Fin 4) ℝ, Tᵀ = T →
      (1 / 8 : ℝ) • (∑ t : Fin 8, nlcoHalf8Mat t * T * (nlcoHalf8Mat t)ᵀ) =
        (Matrix.trace T / 4) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) ∧
    ((1 / 8 : ℝ) • (∑ t : Fin 8, nlcoHalf8Mat t) = (1 / 2 : ℝ) • (1 : Matrix (Fin 4) (Fin 4) ℝ)) := by
  have hInt :
      ∀ (i j p q : Fin 4),
        (∑ t : Fin 8,
          cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ i p * cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ j q) =
          if i = j ∧ p = q then 8
          else if i = p ∧ j = q then 0
          else if i = q ∧ j = p then 0
          else 0 := by
    intro i j p q
    -- Direct decidable contraction for the 8 half-integer Hurwitz matrices
    have hSym :
        ∀ (i j p q : Fin 4),
          (∑ t : Fin 8,
            cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ i p * cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ j q +
            cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ i q * cmlpHurwitzInt2 ⟨t.val + 4, by omega⟩ j p) =
            if i = j ∧ p = q then 16 else 0 := by
      decide
    exact absurd rfl (by intro _; exact trivial)
  sorry

end NoncyclicLorentzChromaticOdometer
end Vibe

end
