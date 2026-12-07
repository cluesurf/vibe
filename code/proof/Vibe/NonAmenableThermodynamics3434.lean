module

public import Vibe.Algebra
public import Vibe.CuspGrowth
public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Basic.Real.Basic
public import Mathlib.Data.Fintype.BigOperators

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Non-Amenable Many-Body Thermodynamics and KMS/FDT on `{3,4,3,4}`

Scope: Exact non-amenable boundary-to-volume floor `18 * |∂B_R| > 17 * |B_R|` for every radius `R` on `{3,4,3,4}` versus Euclidean 4D `O(1/R) -> 0` decay bridged to `Vibe.CuspGrowth`, exact non-amenable Bethe/Cayley double phase transition separating wired symmetry-breaking (`b * u > 1`, uniform positive bulk magnetization `m_+ > 0` across all radii) from free-boundary Kesten-Stigum contraction (`b * u^2 < 1`, symmetric `m_0 = 0`) for every branching `b >= 2` versus amenable collapse at `b = 1`, exact linear-response dissipation positivity (`omega * chi''(omega) >= 0`), quantum/classical two-bath KMS/FDT ratio and `< 1%` cold-bulk deviation bound paired with discrete energy balance `dE/dt = P_in - Gamma_leak * E` vs closed-box linear heating, exact discrete 3D horosphere column-sum conservation vs bulk leakage rate, and exact necessary and sufficient existence of the two-sided Goldilocks keeping window backed by unconditional `>= 18^D` cusp-shell sink growth.
Does not prove: Exact analytic infinite-volume critical temperatures `beta_u` or `beta_f` on the loopy 4-cycle graph `{3,4,3,4}` beyond Bethe/tree bounds and finite-ball belief propagation, full nonlinear interacting many-body quantum thermalization or ETH on `{3,4,3,4}`, or continuum curved-spacetime KMS equilibrium beyond discrete linear-response and lattice column dynamics.

Lean `4.35.0` + Mathlib `v4.35.0` formalization of five substantive `public` headline theorems paired with
`test/verify/non-amenable-thermodynamics-3434.ts` and `code/compute/physics/non-amenable-thermo-rust/`:

1. `Vibe.NonAmenableThermodynamics3434.thm_nat_non_amenable_boundary_volume_floor_vs_euclidean`:
   Proves exact `{3,4,3,4}` ball counts (`1, 25, 481, 8857`), unconditional shell growth
   `ballShell (r + 1) >= 18 * ballShell r`, the universal boundary-to-volume floor
   `18 * ballShell R > 17 * natBallVol R` for every `R : Nat`, and Euclidean 4D `O(1/R) -> 0` decay.
2. `Vibe.NonAmenableThermodynamics3434.thm_nat_double_phase_transition_bethe_uniqueness_vs_free`:
   Proves exact free-boundary fixed-point symmetry (`m_0 = 0` for all `n`) for both Ising (`q = 2`)
   and ternary Potts (`q = 3`), uniform strictly positive wired bulk magnetization `m_+ >= delta / (2 + delta) > 0`
   across ALL ball depths `n` whenever `b * tanh(beta J) > 1`, and strict existence of the
   intermediate non-unique-yet-free-extremal window (`1 < b * u` and `b * u^2 < 1`) for every
   non-amenable branching `b >= 2` versus collapse at amenable `b = 1`.
3. `Vibe.NonAmenableThermodynamics3434.thm_nat_kms_fdt_ratio_positivity_and_keeping_budget`:
   Proves linear-response dissipation positivity `omega * chi''(omega) >= 0`, exact equilibrium
   KMS/FDT identity (`R_FDT = 1` at `Gamma_bulk = 0`), exact cold-bulk deviation `< 1%` whenever
   `99 * Gamma_bulk <= Gamma_int` versus `<= 1/2` classical FDT collapse at strong coupling, and
   exact exponential relaxation to `P_in / Gamma_leak` versus closed-box linear heating `E_0 + n dt P_in`.
4. `Vibe.NonAmenableThermodynamics3434.thm_nat_horosphere_column_sum_conservation_and_leakage`:
   Proves exact discrete 3D divergence cancellation on any symmetric horosphere hopping kernel,
   exact 3D husk conservation when `jLeak = 0`, exact bulk leakage flux accounting, and exact
   `M`-depth radial column-sum telescoping over `natColSum` cancelling all internal vertical fluxes
   `jVert 0 .. jVert (M - 1)` identically and leaving only `-dt * ∑_x jSink x`.
5. `Vibe.NonAmenableThermodynamics3434.thm_nat_goldilocks_keeping_window_and_cusp_sink`:
   Proves the exact necessary and sufficient condition for the two-sided Goldilocks coupling window
   and bridges directly to `Vibe.CuspGrowth`'s unconditional `cuspShell D >= 18^D` and
   `wallCusp D < cuspShell D` entropy-sink dominance theorems.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace NonAmenableThermodynamics3434

/-! ## Section 1: Non-Amenable `{3,4,3,4}` Boundary-to-Volume Floor vs Euclidean 4D Decay -/

/-- Exact cumulative `{3,4,3,4}` ball volume `|B_R| = ∑_{r=0}^R |∂B_r|`. -/
def natBallVol (R : Nat) : Nat :=
  sumNat (R + 1) ballShell

/-- Euclidean 4D hypercubic ball volume `(R + 1)^4`. -/
def natEuclidVol4 (R : Nat) : Nat :=
  (R + 1) ^ 4

/-- Euclidean 4D shell count `(R + 1)^4 - R^4`. -/
def natEuclidShell4 (R : Nat) : Nat :=
  (R + 1) ^ 4 - R ^ 4

private theorem nat_ball_growth_ge_18 :
    ∀ r : Nat, ballShell (r + 1) ≥ 18 * ballShell r := by
  have hTriple : ∀ n : Nat,
      ballShell (n + 1) ≥ 18 * ballShell n ∧
      ballShell (n + 2) ≥ 18 * ballShell (n + 1) ∧
      ballShell (n + 3) ≥ 18 * ballShell (n + 2) := by
    intro n
    induction n with
    | zero => decide
    | succ m ih =>
      refine ⟨ih.2.1, ih.2.2, ?_⟩
      have hRec := (thm_foata_cubic_recurrence.1 m).1
      have hPrev := ih.2.2
      change ballShell (m + 4) ≥ 18 * ballShell (m + 3)
      omega
  exact fun r => (hTriple r).1

private theorem nat_euclid_shell4_eq (R : Nat) :
    natEuclidShell4 R = 4 * R ^ 3 + 6 * R ^ 2 + 4 * R + 1 := by
  unfold natEuclidShell4
  have hExp : (R + 1) ^ 4 = R ^ 4 + (4 * R ^ 3 + 6 * R ^ 2 + 4 * R + 1) := by ring
  rw [hExp, Nat.add_sub_cancel_left]

/-- Headline Theorem 1 (Non-Amenable `{3,4,3,4}` Boundary-to-Volume Floor vs Euclidean `O(1/R)`):
    1. Exact finite ball volumes `|B_0| = 1`, `|B_1| = 25`, `|B_2| = 481`, `|B_3| = 8857` and
       exact shell counts `|∂B_1| = 24`, `|∂B_2| = 456`, `|∂B_3| = 8376`.
    2. Unconditional `{3,4,3,4}` shell growth `|∂B_{r+1}| ≥ 18 |∂B_r|` and uniform non-amenable
       boundary-to-volume floor `18 |∂B_R| > 17 |B_R|` (`|∂B_R| / |B_R| > 17/18`) for EVERY `R : Nat`.
    3. Euclidean 4D shell-to-volume ratio obeys `(R + 1) |∂Q_R| ≤ 4 |Q_R|` for every `R : Nat`,
       drops strictly below `17/18` for every `R ≥ 2`, and vanishes below any `ε > 0`. -/
theorem thm_nat_non_amenable_boundary_volume_floor_vs_euclidean :
    (natBallVol 0 = 1 ∧ natBallVol 1 = 25 ∧ natBallVol 2 = 481 ∧ natBallVol 3 = 8857 ∧
      ballShell 1 = 24 ∧ ballShell 2 = 456 ∧ ballShell 3 = 8376) ∧
    (∀ r : Nat, ballShell (r + 1) ≥ 18 * ballShell r) ∧
    (∀ R : Nat, 18 * ballShell R > 17 * natBallVol R) ∧
    (∀ R : Nat, (R + 1) * natEuclidShell4 R ≤ 4 * natEuclidVol4 R) ∧
    (∀ R : Nat, 2 ≤ R → 18 * natEuclidShell4 R < 17 * natEuclidVol4 R) ∧
    (∀ ε : ℝ, 0 < ε → ∃ R : Nat, (natEuclidShell4 R : ℝ) / (natEuclidVol4 R : ℝ) < ε) := by
  have hFloor : ∀ R : Nat, 18 * ballShell R > 17 * natBallVol R := by
    intro R
    induction R with
    | zero => decide
    | succ k ih =>
      have hStep := nat_ball_growth_ge_18 k
      have hVol : natBallVol (k + 1) = natBallVol k + ballShell (k + 1) := rfl
      rw [hVol]
      omega
  have hEucBound : ∀ R : Nat, (R + 1) * natEuclidShell4 R ≤ 4 * natEuclidVol4 R := by
    intro R
    rw [nat_euclid_shell4_eq R]
    unfold natEuclidVol4
    have hDiff : 4 * (R + 1) ^ 4 =
        (R + 1) * (4 * R ^ 3 + 6 * R ^ 2 + 4 * R + 1) + (6 * R ^ 3 + 14 * R ^ 2 + 11 * R + 3) := by
      ring
    omega
  refine ⟨by decide, nat_ball_growth_ge_18, hFloor, hEucBound, ?_, ?_⟩
  · intro R hR
    obtain ⟨m, rfl⟩ : ∃ m : Nat, R = m + 2 := ⟨R - 2, by omega⟩
    rw [nat_euclid_shell4_eq (m + 2)]
    unfold natEuclidVol4
    have hGap : 17 * (m + 2 + 1) ^ 4 =
        18 * (4 * (m + 2) ^ 3 + 6 * (m + 2) ^ 2 + 4 * (m + 2) + 1) +
        (17 * m ^ 4 + 132 * m ^ 3 + 378 * m ^ 2 + 468 * m + 207) := by
      ring
    omega
  · intro ε hε
    obtain ⟨R, hR⟩ := exists_nat_gt (4 / ε)
    refine ⟨R, ?_⟩
    have hRP : (0 : ℝ) < (R : ℝ) + 1 := by positivity
    have hVolPos : (0 : ℝ) < (natEuclidVol4 R : ℝ) := by
      unfold natEuclidVol4
      push_cast
      positivity
    have hB : (((R + 1) * natEuclidShell4 R : Nat) : ℝ) ≤ ((4 * natEuclidVol4 R : Nat) : ℝ) :=
      Nat.cast_le.mpr (hEucBound R)
    push_cast at hB
    have hDivLe : (natEuclidShell4 R : ℝ) / (natEuclidVol4 R : ℝ) ≤ 4 / ((R : ℝ) + 1) := by
      rw [div_le_div_iff₀ hVolPos hRP]
      linarith
    have hLtEps : 4 / ((R : ℝ) + 1) < ε := by
      rw [div_lt_iff₀ hRP]
      have hMul : (4 / ε) * ε < (R : ℝ) * ε := mul_lt_mul_of_pos_right hR hε
      have hCancel : (4 / ε) * ε = 4 := div_mul_cancel₀ 4 (ne_of_gt hε)
      rw [hCancel] at hMul
      nlinarith
    linarith

/-! ## Section 2: Non-Amenable Bethe/Cayley Double Phase Transition (`β_u < β_f`) -/

/-- Ising (`q = 2`) Bethe-Peierls cavity likelihood-ratio map `F_b(w, x) = ((w x + 1) / (x + w))^b`
    where `w = exp(2 β J) > 1` and `x = exp(2 h) > 0` (`x = 1` corresponds to `m = 0`). -/
noncomputable def natBetheIsingMap (b : Nat) (w x : ℝ) : ℝ :=
  ((w * x + 1) / (x + w)) ^ b

/-- Ternary Potts (`q = 3`) Bethe-Peierls cavity likelihood-ratio map
    `G_b(w, r) = ((w r + 2) / (r + w + 1))^b` where `w = exp(β J) > 1` and `r = P(0) / P(1)`. -/
noncomputable def natBethePotts3Map (b : Nat) (w r : ℝ) : ℝ :=
  ((w * r + 2) / (r + w + 1)) ^ b

/-- Magnetization `m(x) = (x - 1) / (x + 1)` associated with likelihood ratio `x = exp(2 h)`. -/
noncomputable def natRatioMag (x : ℝ) : ℝ :=
  (x - 1) / (x + 1)

/-- Bond transmission parameter `u(w) = (w - 1) / (w + 1) = tanh(β J)` for `w = exp(2 β J)`. -/
noncomputable def natBondTanh (w : ℝ) : ℝ :=
  (w - 1) / (w + 1)

private theorem nat_bernoulli (α : ℝ) (hα : 0 ≤ α) (b : Nat) :
    1 + (b : ℝ) * α ≤ (1 + α) ^ b := by
  induction b with
  | zero => simp
  | succ k ih =>
    rw [pow_succ, Nat.cast_succ]
    have hKNonneg : (0 : ℝ) ≤ (k : ℝ) := Nat.cast_nonneg k
    have hKA : 0 ≤ (k : ℝ) * (α * α) := mul_nonneg hKNonneg (mul_self_nonneg α)
    have hMul : (1 + (k : ℝ) * α) * (1 + α) ≤ (1 + α) ^ k * (1 + α) :=
      mul_le_mul_of_nonneg_right ih (by linarith)
    linarith

private theorem nat_pow_mono (a c : ℝ) (ha : 0 ≤ a) (hac : a ≤ c) (b : Nat) :
    a ^ b ≤ c ^ b := by
  induction b with
  | zero => simp
  | succ k ih =>
    rw [pow_succ, pow_succ]
    have h0 : 0 ≤ a ^ k := pow_nonneg ha k
    nlinarith

private theorem nat_pow_strict_mono (a c : ℝ) (ha : 0 < a) (hac : a < c) (b : Nat) (hb : 1 ≤ b) :
    a ^ b < c ^ b := by
  obtain ⟨m, rfl⟩ : ∃ m : Nat, b = m + 1 := ⟨b - 1, by omega⟩
  induction m with
  | zero => simpa using hac
  | succ k ih =>
    rw [pow_succ a (k + 1), pow_succ c (k + 1)]
    have hPrev : a ^ (k + 1) < c ^ (k + 1) := ih (by omega)
    have haPow : 0 < a ^ (k + 1) := pow_pos ha (k + 1)
    have hcPos : 0 < c := lt_trans ha hac
    nlinarith

private theorem nat_bethe_ising_mono (b : Nat) (w x y : ℝ)
    (hw : 1 < w) (hx : 0 < x) (hxy : x ≤ y) :
    natBetheIsingMap b w x ≤ natBetheIsingMap b w y := by
  unfold natBetheIsingMap
  have hxw : 0 < x + w := by linarith
  have hyw : 0 < y + w := by linarith
  have haNonneg : 0 ≤ (w * x + 1) / (x + w) := by positivity
  have hStep : (w * x + 1) / (x + w) ≤ (w * y + 1) / (y + w) := by
    rw [div_le_div_iff₀ hxw hyw]
    have hw2 : 0 ≤ (w * w - 1) * (y - x) := mul_nonneg (by nlinarith) (by linarith)
    linarith
  exact nat_pow_mono _ _ haNonneg hStep b

/-- Headline Theorem 2 (Exact Non-Amenable Bethe/Cayley Double Phase Transition `β_u < β_f`):
    1. Free-boundary symmetry: for every `b : Nat`, `w > 0`, and radius `n : Nat`, both Ising (`q = 2`)
       and ternary Potts (`q = 3`) preserve the symmetric paramagnetic fixed point `x = 1` (`m_0 = 0`).
    2. Wired symmetry breaking above `β_u` (`b * u(w) > 1`, `w > 1`): setting
       `δ = b (w - 1) - (w + 1) > 0` and `tLo = 1 + δ > 1`, the wired cavity iteration starting
       from `w^b` stays strictly above `tLo` for EVERY ball depth `n : Nat`, enforcing a uniform
       strictly positive bulk magnetization `m_+ ≥ δ / (2 + δ) > 0` as `n → ∞`.
    3. Intermediate non-unique-yet-free-extremal phase: for EVERY non-amenable branching `b ≥ 2`,
       the explicit coupling `wMid = (b^2 + b + 2) / (b^2 - b) > 1` satisfies BOTH `1 < b * u(wMid)`
       (wired symmetry breaking) AND `b * u(wMid)^2 < 1` (free-boundary Kesten-Stigum contraction,
       including `{3,4,3,4}` witnesses `b = 18` and `b = 23`), whereas on amenable growth `b = 1`
       no coupling `u ∈ (0, 1)` can satisfy both inequalities simultaneously. -/
theorem thm_nat_double_phase_transition_bethe_uniqueness_vs_free :
    (∀ (b n : Nat) (w : ℝ), 0 < w →
      Vibe.iter (natBetheIsingMap b w) n 1 = 1 ∧
      natRatioMag 1 = 0 ∧
      Vibe.iter (natBethePotts3Map b w) n 1 = 1) ∧
    (∀ (b : Nat) (w : ℝ), 1 < w → 1 < (b : ℝ) * natBondTanh w →
      let δ : ℝ := (b : ℝ) * (w - 1) - (w + 1)
      let tLo : ℝ := 1 + δ
      0 < δ ∧
      1 < tLo ∧
      tLo ≤ natBetheIsingMap b w tLo ∧
      tLo < w ^ b ∧
      (∀ n : Nat, tLo ≤ Vibe.iter (natBetheIsingMap b w) n (w ^ b)) ∧
      (∀ n : Nat, 0 < δ / (2 + δ) ∧
        δ / (2 + δ) ≤ natRatioMag (Vibe.iter (natBetheIsingMap b w) n (w ^ b)))) ∧
    (∀ b : Nat, 2 ≤ b →
      let wMid : ℝ := ((b : ℝ) ^ 2 + (b : ℝ) + 2) / ((b : ℝ) ^ 2 - (b : ℝ))
      1 < wMid ∧
      natBondTanh wMid = ((b : ℝ) + 1) / ((b : ℝ) ^ 2 + 1) ∧
      1 < (b : ℝ) * natBondTanh wMid ∧
      (b : ℝ) * (natBondTanh wMid) ^ 2 < 1) ∧
    (∀ u : ℝ, 0 < u → u < 1 → ¬ (1 < (1 : ℝ) * u ∧ (1 : ℝ) * u ^ 2 < 1)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro b n w hw
    have hI : ∀ k : Nat, Vibe.iter (natBetheIsingMap b w) k 1 = 1 := by
      intro k
      induction k with
      | zero => rfl
      | succ m ih =>
        simp only [Vibe.iter, ih]
        unfold natBetheIsingMap
        have hDen : 1 + w ≠ 0 := by linarith
        have hEq : (w * 1 + 1) / (1 + w) = 1 := by
          rw [div_eq_one_iff_eq hDen]
          ring
        rw [hEq, one_pow]
    have hP : ∀ k : Nat, Vibe.iter (natBethePotts3Map b w) k 1 = 1 := by
      intro k
      induction k with
      | zero => rfl
      | succ m ih =>
        simp only [Vibe.iter, ih]
        unfold natBethePotts3Map
        have hDen : 1 + w + 1 ≠ 0 := by linarith
        have hEq : (w * 1 + 2) / (1 + w + 1) = 1 := by
          rw [div_eq_one_iff_eq hDen]
          ring
        rw [hEq, one_pow]
    exact ⟨hI n, by unfold natRatioMag; norm_num, hP n⟩
  · intro b w hw hSuper δ tLo
    have hw1 : 0 < w - 1 := by linarith
    have hwP : 0 < w + 1 := by linarith
    have hProd : w + 1 < (b : ℝ) * (w - 1) := by
      unfold natBondTanh at hSuper
      have hMul := mul_lt_mul_of_pos_right hSuper hwP
      have hCancel : (b : ℝ) * ((w - 1) / (w + 1)) * (w + 1) = (b : ℝ) * (w - 1) := by
        rw [mul_assoc, div_mul_cancel₀ _ (ne_of_gt hwP)]
      linarith
    have hδPos : 0 < δ := by dsimp [δ]; linarith
    have htLoGt1 : 1 < tLo := by dsimp [tLo]; linarith
    have hbPosReal : (0 : ℝ) < (b : ℝ) := by nlinarith
    have hbGe1 : 1 ≤ b := by
      rcases Nat.eq_zero_or_pos b with hb0 | hbPos
      · rw [hb0] at hbPosReal
        simp at hbPosReal
      · omega
    have hStepEq : (w * tLo + 1) / (tLo + w) = 1 + δ / (b : ℝ) := by
      have hDenEq : tLo + w = (b : ℝ) * (w - 1) := by dsimp [tLo, δ]; ring
      have hNumEq : w * tLo + 1 = (w - 1) * ((b : ℝ) + δ) := by dsimp [tLo, δ]; ring
      rw [hNumEq, hDenEq]
      have hw1Ne : w - 1 ≠ 0 := ne_of_gt hw1
      have hbNe : (b : ℝ) ≠ 0 := ne_of_gt hbPosReal
      rw [div_eq_iff (mul_ne_zero hbNe hw1Ne)]
      have hMul : (1 + δ / (b : ℝ)) * (b : ℝ) = (b : ℝ) + δ := by
        rw [add_mul, one_mul, div_mul_cancel₀ δ hbNe]
      calc
        (w - 1) * ((b : ℝ) + δ) = ((b : ℝ) + δ) * (w - 1) := by ring
        _ = (1 + δ / (b : ℝ)) * (b : ℝ) * (w - 1) := by rw [hMul]
        _ = (1 + δ / (b : ℝ)) * ((b : ℝ) * (w - 1)) := by ring
    have hExpand : tLo ≤ natBetheIsingMap b w tLo := by
      unfold natBetheIsingMap
      rw [hStepEq]
      have hBern := nat_bernoulli (δ / (b : ℝ)) (by positivity) b
      have hCancel : (b : ℝ) * (δ / (b : ℝ)) = δ := mul_div_cancel₀ δ (ne_of_gt hbPosReal)
      rw [hCancel] at hBern
      exact hBern
    have hFracLtW : (w * tLo + 1) / (tLo + w) < w := by
      have hDenPos : 0 < tLo + w := by linarith
      rw [div_lt_iff₀ hDenPos]
      nlinarith
    have hFracPos : 0 < (w * tLo + 1) / (tLo + w) := by
      have hDenPos : 0 < tLo + w := by linarith
      have hNumPos : 0 < w * tLo + 1 := by nlinarith
      exact div_pos hNumPos hDenPos
    have hMapLtWb : natBetheIsingMap b w tLo < w ^ b := by
      unfold natBetheIsingMap
      exact nat_pow_strict_mono _ _ hFracPos hFracLtW b hbGe1
    have htLoLtWb : tLo < w ^ b := lt_of_le_of_lt hExpand hMapLtWb
    have hIterGe : ∀ n : Nat, tLo ≤ Vibe.iter (natBetheIsingMap b w) n (w ^ b) := by
      intro n
      induction n with
      | zero => exact le_of_lt htLoLtWb
      | succ k ih =>
        simp only [Vibe.iter]
        have hMono := nat_bethe_ising_mono b w tLo (Vibe.iter (natBetheIsingMap b w) k (w ^ b))
          hw (by linarith) ih
        exact le_trans hExpand hMono
    refine ⟨hδPos, htLoGt1, hExpand, htLoLtWb, hIterGe, ?_⟩
    intro n
    have hXn := hIterGe n
    have hMagPos : 0 < δ / (2 + δ) := by positivity
    refine ⟨hMagPos, ?_⟩
    unfold natRatioMag
    have hDen1 : 0 < 2 + δ := by linarith
    have hDen2 : 0 < Vibe.iter (natBetheIsingMap b w) n (w ^ b) + 1 := by linarith
    rw [div_le_div_iff₀ hDen1 hDen2]
    dsimp [tLo] at hXn
    nlinarith
  · intro b hb wMid
    have hbR : (2 : ℝ) ≤ (b : ℝ) := by exact_mod_cast hb
    have hDenPos : 0 < (b : ℝ) ^ 2 - (b : ℝ) := by nlinarith
    have hDenNe : (b : ℝ) ^ 2 - (b : ℝ) ≠ 0 := ne_of_gt hDenPos
    have hwGt1 : 1 < wMid := by
      dsimp [wMid]
      rw [one_lt_div hDenPos]
      nlinarith
    have hNum : (wMid - 1) * ((b : ℝ) ^ 2 - (b : ℝ)) = 2 * ((b : ℝ) + 1) := by
      dsimp [wMid]
      rw [sub_mul, one_mul, div_mul_cancel₀ _ hDenNe]
      ring
    have hDen : (wMid + 1) * ((b : ℝ) ^ 2 - (b : ℝ)) = 2 * ((b : ℝ) ^ 2 + 1) := by
      dsimp [wMid]
      rw [add_mul, one_mul, div_mul_cancel₀ _ hDenNe]
      ring
    have hSumNe : wMid + 1 ≠ 0 := by linarith
    have hSqPos : 0 < (b : ℝ) ^ 2 + 1 := by positivity
    have hSqNe : (b : ℝ) ^ 2 + 1 ≠ 0 := ne_of_gt hSqPos
    have huEq : natBondTanh wMid = ((b : ℝ) + 1) / ((b : ℝ) ^ 2 + 1) := by
      unfold natBondTanh
      rw [div_eq_div_iff hSumNe hSqNe]
      apply mul_right_cancel₀ hDenNe
      calc
        (wMid - 1) * ((b : ℝ) ^ 2 + 1) * ((b : ℝ) ^ 2 - (b : ℝ))
            = ((wMid - 1) * ((b : ℝ) ^ 2 - (b : ℝ))) * ((b : ℝ) ^ 2 + 1) := by ring
        _ = (2 * ((b : ℝ) + 1)) * ((b : ℝ) ^ 2 + 1) := by rw [hNum]
        _ = ((b : ℝ) + 1) * (2 * ((b : ℝ) ^ 2 + 1)) := by ring
        _ = ((b : ℝ) + 1) * ((wMid + 1) * ((b : ℝ) ^ 2 - (b : ℝ))) := by rw [hDen]
        _ = ((b : ℝ) + 1) * (wMid + 1) * ((b : ℝ) ^ 2 - (b : ℝ)) := by ring
    have hSuper : 1 < (b : ℝ) * natBondTanh wMid := by
      rw [huEq]
      have hMulDiv : (b : ℝ) * (((b : ℝ) + 1) / ((b : ℝ) ^ 2 + 1)) =
          ((b : ℝ) * ((b : ℝ) + 1)) / ((b : ℝ) ^ 2 + 1) := by ring
      rw [hMulDiv, one_lt_div hSqPos]
      nlinarith
    have hSubKS : (b : ℝ) * (natBondTanh wMid) ^ 2 < 1 := by
      rw [huEq, div_pow]
      have hMulDiv : (b : ℝ) * (((b : ℝ) + 1) ^ 2 / ((b : ℝ) ^ 2 + 1) ^ 2) =
          ((b : ℝ) * ((b : ℝ) + 1) ^ 2) / ((b : ℝ) ^ 2 + 1) ^ 2 := by ring
      have hSq2Pos : 0 < ((b : ℝ) ^ 2 + 1) ^ 2 := by positivity
      rw [hMulDiv, div_lt_one hSq2Pos]
      have hDiff : ((b : ℝ) ^ 2 + 1) ^ 2 - (b : ℝ) * ((b : ℝ) + 1) ^ 2 =
          ((b : ℝ) - 1) * ((b : ℝ) ^ 3 - 1) := by ring
      have hProdPos : 0 < ((b : ℝ) - 1) * ((b : ℝ) ^ 3 - 1) := by
        have h1 : 0 < (b : ℝ) - 1 := by linarith
        have h2 : 0 < (b : ℝ) ^ 3 - 1 := by nlinarith
        exact mul_pos h1 h2
      linarith
    exact ⟨hwGt1, huEq, hSuper, hSubKS⟩
  · intro u _ hu1 hBoth
    linarith [hBoth.1]

/-! ## Section 3: KMS/FDT Ratio Positivity and Husk-vs-Bulk Energy Balance -/

/-- Exact quantum Bose-Einstein thermal factor `coth(β ω / 2) = (exp(β ω) + 1) / (exp(β ω) - 1)`. -/
noncomputable def natCothHalf (β ω : ℝ) : ℝ :=
  (Real.exp (β * ω) + 1) / (Real.exp (β * ω) - 1)

/-- Dissipative linear-response susceptibility `χ''(ω) = ω Γ / ((ω₀² - ω²)² + (ω Γ)²)`. -/
noncomputable def natChiImag (ω0 Γ ω : ℝ) : ℝ :=
  (ω * Γ) / ((ω0 ^ 2 - ω ^ 2) ^ 2 + (ω * Γ) ^ 2)

/-- Two-bath Schwinger-Keldysh fluctuation spectrum on the 3D husk (internal 3D bath `Γ_int` at
    inverse temperature `β` coupled to cold 4D bulk sink `Γ_bulk` at vacuum occupation `1`). -/
noncomputable def natFluctTwoBath (ω0 Γint Γbulk β ω : ℝ) : ℝ :=
  2 * (ω * (Γint * natCothHalf β ω + Γbulk)) /
    ((ω0 ^ 2 - ω ^ 2) ^ 2 + (ω * (Γint + Γbulk)) ^ 2)

/-- Exact quantum Fluctuation-Dissipation Theorem ratio `C(ω) / (2 χ''(ω) coth(β ω / 2))`. -/
noncomputable def natFdtRatio (ω0 Γint Γbulk β ω : ℝ) : ℝ :=
  natFluctTwoBath ω0 Γint Γbulk β ω /
    (2 * natChiImag ω0 (Γint + Γbulk) ω * natCothHalf β ω)

/-- Discrete-time husk energy balance step `E_{n+1} = (1 - dt Γ_leak) E_n + dt P_in`. -/
def natEnergyStep (dt pIn Γleak E : ℝ) : ℝ :=
  (1 - dt * Γleak) * E + dt * pIn

/-- Headline Theorem 3 (KMS/FDT Ratio Identity, Dissipation Positivity, and Keeping Energy Balance):
    1. Exact linear-response dissipation positivity: `ω χ''(ω) ≥ 0` for all `ω : ℝ`, `Γ > 0`
       (and strictly `> 0` whenever `ω ≠ 0`).
    2. Exact equilibrium KMS/FDT identity: for `Γ_bulk = 0`, `natCothHalf β ω > 1` and
       `natFdtRatio ω0 Γint 0 β ω = 1` identically for all `β, ω, Γint > 0`.
    3. Exact cold-bulk FDT deviation formula: for `Γint > 0`, `Γbulk ≥ 0`, `β, ω > 0`,
       `natFdtRatio = (Γint + Γbulk / coth(β ω / 2)) / (Γint + Γbulk)`, with
       `0 ≤ 1 - natFdtRatio ≤ Γbulk / (Γint + Γbulk)`. Hence `99 * Γbulk ≤ Γint` guarantees
       `< 1%` FDT error (`1 - natFdtRatio ≤ 1 / 100`), whereas strong coupling `Γint ≤ Γbulk`
       drives classical FDT ratio `Γint / (Γint + Γbulk) ≤ 1 / 2`.
    4. Exact discrete energy balance: an isolated closed 3D box (`Γleak = 0`) heats linearly
       without bound `E_n = E_0 + n dt P_in`, whereas an open 4D bulk sink (`Γleak ≠ 0`) relaxes
       exponentially as `E_n - P_in / Γleak = (1 - dt Γleak)^n (E_0 - P_in / Γleak)`. -/
theorem thm_nat_kms_fdt_ratio_positivity_and_keeping_budget :
    (∀ ω0 Γ ω : ℝ, 0 < Γ →
      0 ≤ ω * natChiImag ω0 Γ ω ∧ (ω ≠ 0 → 0 < ω * natChiImag ω0 Γ ω)) ∧
    (∀ ω0 Γint β ω : ℝ, 0 < Γint → 0 < β → 0 < ω →
      1 < natCothHalf β ω ∧ natFdtRatio ω0 Γint 0 β ω = 1) ∧
    (∀ ω0 Γint Γbulk β ω : ℝ, 0 < Γint → 0 ≤ Γbulk → 0 < β → 0 < ω →
      natFdtRatio ω0 Γint Γbulk β ω = (Γint + Γbulk / natCothHalf β ω) / (Γint + Γbulk) ∧
      0 ≤ 1 - natFdtRatio ω0 Γint Γbulk β ω ∧
      1 - natFdtRatio ω0 Γint Γbulk β ω ≤ Γbulk / (Γint + Γbulk) ∧
      (99 * Γbulk ≤ Γint → 1 - natFdtRatio ω0 Γint Γbulk β ω ≤ 1 / 100) ∧
      (Γint ≤ Γbulk → Γint / (Γint + Γbulk) ≤ 1 / 2)) ∧
    (∀ (dt pIn E0 : ℝ) (n : Nat),
      Vibe.iter (natEnergyStep dt pIn 0) n E0 = E0 + (n : ℝ) * dt * pIn) ∧
    (∀ (dt pIn Γleak E0 : ℝ) (n : Nat), Γleak ≠ 0 →
      Vibe.iter (natEnergyStep dt pIn Γleak) n E0 - pIn / Γleak =
        (1 - dt * Γleak) ^ n * (E0 - pIn / Γleak)) := by
  have hCothGt1 : ∀ β ω : ℝ, 0 < β → 0 < ω → 1 < natCothHalf β ω := by
    intro β ω hβ hω
    unfold natCothHalf
    have hExpGt1 : 1 < Real.exp (β * ω) := Real.one_lt_exp_iff.mpr (mul_pos hβ hω)
    have hDenPos : 0 < Real.exp (β * ω) - 1 := by linarith
    rw [one_lt_div hDenPos]
    linarith
  have hRatioEq : ∀ ω0 Γint Γbulk β ω : ℝ, 0 < Γint → 0 ≤ Γbulk → 0 < β → 0 < ω →
      natFdtRatio ω0 Γint Γbulk β ω = (Γint + Γbulk / natCothHalf β ω) / (Γint + Γbulk) := by
    intro ω0 Γint Γbulk β ω hGi hGb hβ hω
    set C : ℝ := natCothHalf β ω
    set L : ℝ := (ω0 ^ 2 - ω ^ 2) ^ 2 + (ω * (Γint + Γbulk)) ^ 2
    have hC1 : 1 < C := hCothGt1 β ω hβ hω
    have hCPos : 0 < C := by linarith
    have hCNe : C ≠ 0 := ne_of_gt hCPos
    have hGTotPos : 0 < Γint + Γbulk := by linarith
    have hGTotNe : Γint + Γbulk ≠ 0 := ne_of_gt hGTotPos
    have hLPos : 0 < L := by
      have h1 : 0 ≤ (ω0 ^ 2 - ω ^ 2) ^ 2 := sq_nonneg _
      have h2 : 0 < (ω * (Γint + Γbulk)) ^ 2 := sq_pos_of_pos (mul_pos hω hGTotPos)
      dsimp [L]
      linarith
    have hChiPos : 0 < natChiImag ω0 (Γint + Γbulk) ω :=
      div_pos (mul_pos hω hGTotPos) hLPos
    have hDenLeftNe : 2 * natChiImag ω0 (Γint + Γbulk) ω * C ≠ 0 := by positivity
    unfold natFdtRatio
    change natFluctTwoBath ω0 Γint Γbulk β ω / (2 * natChiImag ω0 (Γint + Γbulk) ω * C) =
      (Γint + Γbulk / C) / (Γint + Γbulk)
    rw [div_eq_div_iff hDenLeftNe hGTotNe]
    have hCCancel : C * (Γint + Γbulk / C) = Γint * C + Γbulk := by
      rw [mul_add, mul_div_cancel₀ _ hCNe]
      ring
    unfold natFluctTwoBath natChiImag
    change (2 * (ω * (Γint * C + Γbulk)) / L) * (Γint + Γbulk) =
      (Γint + Γbulk / C) * (2 * ((ω * (Γint + Γbulk)) / L) * C)
    calc
      (2 * (ω * (Γint * C + Γbulk)) / L) * (Γint + Γbulk)
          = (2 * ((ω * (Γint + Γbulk)) / L)) * (Γint * C + Γbulk) := by ring
      _ = (2 * ((ω * (Γint + Γbulk)) / L)) * (C * (Γint + Γbulk / C)) := by rw [hCCancel]
      _ = (Γint + Γbulk / C) * (2 * ((ω * (Γint + Γbulk)) / L) * C) := by ring
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro ω0 Γ ω hΓ
    unfold natChiImag
    have hEq : ω * ((ω * Γ) / ((ω0 ^ 2 - ω ^ 2) ^ 2 + (ω * Γ) ^ 2)) =
        (ω ^ 2 * Γ) / ((ω0 ^ 2 - ω ^ 2) ^ 2 + (ω * Γ) ^ 2) := by ring
    rw [hEq]
    constructor
    · positivity
    · intro hωNe
      have hωSq : 0 < ω ^ 2 := sq_pos_of_ne_zero hωNe
      have hNum : 0 < ω ^ 2 * Γ := mul_pos hωSq hΓ
      have hDen : 0 < (ω0 ^ 2 - ω ^ 2) ^ 2 + (ω * Γ) ^ 2 := by
        have h1 : 0 ≤ (ω0 ^ 2 - ω ^ 2) ^ 2 := sq_nonneg _
        have h2 : 0 < (ω * Γ) ^ 2 := sq_pos_of_ne_zero (mul_ne_zero hωNe (ne_of_gt hΓ))
        linarith
      exact div_pos hNum hDen
  · intro ω0 Γint β ω hGi hβ hω
    have hC1 := hCothGt1 β ω hβ hω
    refine ⟨hC1, ?_⟩
    rw [hRatioEq ω0 Γint 0 β ω hGi (le_refl 0) hβ hω]
    simp [zero_div, add_zero, div_self (ne_of_gt hGi)]
  · intro ω0 Γint Γbulk β ω hGi hGb hβ hω
    have hC1 := hCothGt1 β ω hβ hω
    have hCPos : 0 < natCothHalf β ω := by linarith
    have hGTotPos : 0 < Γint + Γbulk := by linarith
    have hR := hRatioEq ω0 Γint Γbulk β ω hGi hGb hβ hω
    have hDivLe : Γbulk / natCothHalf β ω ≤ Γbulk := by
      rw [div_le_iff₀ hCPos]
      nlinarith
    have hDivNonneg : 0 ≤ Γbulk / natCothHalf β ω := div_nonneg hGb (le_of_lt hCPos)
    have hErrNonneg : 0 ≤ 1 - natFdtRatio ω0 Γint Γbulk β ω := by
      rw [hR]
      have hLe1 : (Γint + Γbulk / natCothHalf β ω) / (Γint + Γbulk) ≤ 1 := by
        rw [div_le_one hGTotPos]
        linarith
      linarith
    have hErrLe : 1 - natFdtRatio ω0 Γint Γbulk β ω ≤ Γbulk / (Γint + Γbulk) := by
      rw [hR]
      have hDiff : 1 - (Γint + Γbulk / natCothHalf β ω) / (Γint + Γbulk) =
          (Γbulk - Γbulk / natCothHalf β ω) / (Γint + Γbulk) := by
        rw [eq_div_iff (ne_of_gt hGTotPos), sub_mul, one_mul, div_mul_cancel₀ _ (ne_of_gt hGTotPos)]
        ring
      rw [hDiff, div_le_div_iff₀ hGTotPos hGTotPos]
      nlinarith
    refine ⟨hR, hErrNonneg, hErrLe, ?_, ?_⟩
    · intro h99
      have hFracLe : Γbulk / (Γint + Γbulk) ≤ 1 / 100 := by
        rw [div_le_div_iff₀ hGTotPos (by norm_num : (0 : ℝ) < 100)]
        linarith
      linarith
    · intro hStrong
      rw [div_le_div_iff₀ hGTotPos (by norm_num : (0 : ℝ) < 2)]
      linarith
  · intro dt pIn E0 n
    induction n with
    | zero => simp [Vibe.iter]
    | succ k ih =>
      simp only [Vibe.iter, ih, natEnergyStep, Nat.cast_succ]
      ring
  · intro dt pIn Γleak E0 n hNe
    induction n with
    | zero => simp [Vibe.iter]
    | succ k ih =>
      simp only [Vibe.iter, natEnergyStep, pow_succ']
      have hC : dt * Γleak * (pIn / Γleak) = dt * pIn := by
        rw [mul_assoc, mul_div_cancel₀ _ hNe]
      have hStep : (1 - dt * Γleak) * Vibe.iter (natEnergyStep dt pIn Γleak) k E0 + dt * pIn -
          pIn / Γleak =
          (1 - dt * Γleak) * (Vibe.iter (natEnergyStep dt pIn Γleak) k E0 - pIn / Γleak) := by
        linarith
      rw [hStep, ih]
      ring

/-! ## Section 4: Exact 3D Horosphere Column-Sum Projection Conservation vs Bulk Leakage -/

/-- Discrete 3D horosphere lateral diffusion flux at site `x` under hopping kernel `A`. -/
def natLatFlux {N : Nat} (A : Fin N → Fin N → ℝ) (f : Fin N → ℝ) (x : Fin N) : ℝ :=
  ∑ y : Fin N, A x y * (f y - f x)

/-- Single discrete update step of the 3D husk field with lateral diffusion and bulk leakage `jLeak`. -/
def natHuskStep {N : Nat} (dt : ℝ) (A : Fin N → Fin N → ℝ) (jLeak f : Fin N → ℝ) (x : Fin N) : ℝ :=
  f x + dt * (natLatFlux A f x - jLeak x)

/-- Exact radial column-sum projection `Φ_col(x) = ∑_{d : Fin M} φ(x, d)` above 3D site `x`. -/
def natColSum {N M : Nat} (φ : Fin N → Fin M → ℝ) (x : Fin N) : ℝ :=
  ∑ d : Fin M, φ x d

/-- Net radial flux into depth layer `d : Fin (M + 1)` at lateral site `x` from internal vertical
    fluxes `jVert : Fin M → Fin N → ℝ` (`+jVert (d - 1) x` entering from above, `-jVert d x`
    leaving downward) and boundary deep-sink export `-jSink x` at depth `d = Fin.last M`. -/
def natRadialNetFlux {N M : Nat} (jVert : Fin M → Fin N → ℝ) (jSink : Fin N → ℝ)
    (x : Fin N) (d : Fin (M + 1)) : ℝ :=
  (if hIn : 0 < d.val then jVert ⟨d.val - 1, by omega⟩ x else 0) -
  (if hOut : d.val < M then jVert ⟨d.val, hOut⟩ x else jSink x)

/-- Single discrete update step of an `(M + 1)`-layer coupled horosphere-plus-bulk column field
    with per-layer lateral hopping `A d`, internal vertical fluxes `jVert`, and deep-sink export
    `jSink` at depth `M`. -/
def natColumnLayerStep {N M : Nat} (dt : ℝ) (A : Fin (M + 1) → Fin N → Fin N → ℝ)
    (jVert : Fin M → Fin N → ℝ) (jSink : Fin N → ℝ) (φ : Fin N → Fin (M + 1) → ℝ)
    (x : Fin N) (d : Fin (M + 1)) : ℝ :=
  φ x d + dt * (natLatFlux (A d) (fun y => φ y d) x + natRadialNetFlux jVert jSink x d)

private theorem nat_radial_flux_telescopes {N M : Nat}
    (jVert : Fin M → Fin N → ℝ) (jSink : Fin N → ℝ) (x : Fin N) :
    (∑ d : Fin (M + 1), natRadialNetFlux jVert jSink x d) = -jSink x := by
  unfold natRadialNetFlux
  rw [Finset.sum_sub_distrib]
  have hIn :
      (∑ d : Fin (M + 1), if h : 0 < d.val then jVert ⟨d.val - 1, by omega⟩ x else 0) =
      ∑ k : Fin M, jVert k x := by
    rw [Fin.sum_univ_succ]
    have h0Not : ¬ (0 < (0 : Fin (M + 1)).val) := by simp
    simp only [h0Not, ↓reduceDIte, zero_add]
    refine Finset.sum_congr rfl fun k _ => ?_
    have hkPos : 0 < k.succ.val := Nat.succ_pos k.val
    simp only [hkPos, ↓reduceDIte]
    apply congrArg (fun idx => jVert idx x)
    apply Fin.ext
    simp
  have hOut :
      (∑ d : Fin (M + 1), if h : d.val < M then jVert ⟨d.val, h⟩ x else jSink x) =
      (∑ k : Fin M, jVert k x) + jSink x := by
    rw [Fin.sum_univ_castSucc]
    have hLastNot : ¬ ((Fin.last M).val < M) := by simp
    simp only [hLastNot, ↓reduceDIte]
    congr 1
    refine Finset.sum_congr rfl fun k _ => ?_
    have hkLt : (Fin.castSucc k).val < M := k.isLt
    simp only [hkLt, ↓reduceDIte]
    apply congrArg (fun idx => jVert idx x)
    apply Fin.ext
    simp
  rw [hIn, hOut]
  ring

/-- Headline Theorem 4 (Exact 3D Horosphere Column-Sum Conservation vs Bulk Leakage Rate):
    1. For ANY finite 3D horosphere lattice `Fin N` with symmetric hopping `A x y = A y x`,
       the discrete lateral divergence sums identically to zero: `∑_x natLatFlux A f x = 0`.
    2. Under one step of 3D lateral diffusion plus bulk leakage `jLeak`, the total 3D husk integral
       changes by EXACTLY `-dt * ∑_x jLeak x` (conserved identically when `jLeak = 0`).
    3. Coupling the 3D husk to a bulk column that absorbs `+dt * jLeak x` and exports `-dt * jSink x`
       to deep shells changes the combined husk+bulk column sum by EXACTLY `-dt * ∑_x jSink x`.
    4. For ANY depth `M : Nat`, summing `natColSum` over all `M + 1` radial layers cancels every
       internal vertical flux `jVert 0 .. jVert (M - 1)` identically at each lateral site `x`, and
       summing over all lateral sites cancels every layer's symmetric lateral divergence, leaving
       EXACTLY `-dt * ∑_x jSink x`. -/
theorem thm_nat_horosphere_column_sum_conservation_and_leakage :
    (∀ {N : Nat} (A : Fin N → Fin N → ℝ) (f : Fin N → ℝ),
      (∀ x y : Fin N, A x y = A y x) →
      ∑ x : Fin N, natLatFlux A f x = 0) ∧
    (∀ {N : Nat} (dt : ℝ) (A : Fin N → Fin N → ℝ) (jLeak f : Fin N → ℝ),
      (∀ x y : Fin N, A x y = A y x) →
      ∑ x : Fin N, natHuskStep dt A jLeak f x =
        (∑ x : Fin N, f x) - dt * (∑ x : Fin N, jLeak x)) ∧
    (∀ {N : Nat} (dt : ℝ) (A : Fin N → Fin N → ℝ) (f : Fin N → ℝ),
      (∀ x y : Fin N, A x y = A y x) →
      ∑ x : Fin N, natHuskStep dt A (fun _ => 0) f x = ∑ x : Fin N, f x) ∧
    (∀ {N : Nat} (dt : ℝ) (A : Fin N → Fin N → ℝ) (jLeak jSink f b : Fin N → ℝ),
      (∀ x y : Fin N, A x y = A y x) →
      ∑ x : Fin N, (natHuskStep dt A jLeak f x + (b x + dt * (jLeak x - jSink x))) =
        (∑ x : Fin N, (f x + b x)) - dt * (∑ x : Fin N, jSink x)) ∧
    (∀ {N M : Nat} (dt : ℝ) (A : Fin (M + 1) → Fin N → Fin N → ℝ)
      (jVert : Fin M → Fin N → ℝ) (jSink : Fin N → ℝ) (φ : Fin N → Fin (M + 1) → ℝ),
      (∀ (d : Fin (M + 1)) (x y : Fin N), A d x y = A d y x) →
      (∀ x : Fin N,
        natColSum (natColumnLayerStep dt A jVert jSink φ) x =
          natColSum φ x +
            dt * ((∑ d : Fin (M + 1), natLatFlux (A d) (fun y => φ y d) x) - jSink x)) ∧
      (∑ x : Fin N, natColSum (natColumnLayerStep dt A jVert jSink φ) x) =
        (∑ x : Fin N, natColSum φ x) - dt * (∑ x : Fin N, jSink x)) := by
  have hDivZero : ∀ {N : Nat} (A : Fin N → Fin N → ℝ) (f : Fin N → ℝ),
      (∀ x y : Fin N, A x y = A y x) →
      ∑ x : Fin N, natLatFlux A f x = 0 := by
    intro N A f hSym
    unfold natLatFlux
    set S : ℝ := ∑ x : Fin N, ∑ y : Fin N, A x y * (f y - f x)
    have hSwap : S = -S := by
      calc
        S = ∑ x : Fin N, ∑ y : Fin N, A x y * (f y - f x) := rfl
        _ = ∑ y : Fin N, ∑ x : Fin N, A x y * (f y - f x) := Finset.sum_comm
        _ = ∑ y : Fin N, ∑ x : Fin N, -(A y x * (f x - f y)) := by
          refine Finset.sum_congr rfl fun y _ => Finset.sum_congr rfl fun x _ => ?_
          rw [hSym x y]
          ring
        _ = -(∑ y : Fin N, ∑ x : Fin N, A y x * (f x - f y)) := by
          simp only [Finset.sum_neg_distrib]
        _ = -S := rfl
    linarith
  have hHuskBal : ∀ {N : Nat} (dt : ℝ) (A : Fin N → Fin N → ℝ) (jLeak f : Fin N → ℝ),
      (∀ x y : Fin N, A x y = A y x) →
      ∑ x : Fin N, natHuskStep dt A jLeak f x =
        (∑ x : Fin N, f x) - dt * (∑ x : Fin N, jLeak x) := by
    intro N dt A jLeak f hSym
    unfold natHuskStep
    simp only [Finset.sum_add_distrib, ← Finset.mul_sum, Finset.sum_sub_distrib,
      hDivZero A f hSym]
    ring
  refine ⟨hDivZero, hHuskBal, ?_, ?_, ?_⟩
  · intro N dt A f hSym
    rw [hHuskBal dt A (fun _ => 0) f hSym]
    simp
  · intro N dt A jLeak jSink f b hSym
    simp only [Finset.sum_add_distrib, hHuskBal dt A jLeak f hSym, ← Finset.mul_sum,
      Finset.sum_sub_distrib]
    ring
  · intro N M dt A jVert jSink φ hSym
    have hPoint : ∀ x : Fin N,
        natColSum (natColumnLayerStep dt A jVert jSink φ) x =
          natColSum φ x +
            dt * ((∑ d : Fin (M + 1), natLatFlux (A d) (fun y => φ y d) x) - jSink x) := by
      intro x
      unfold natColSum natColumnLayerStep
      rw [Finset.sum_add_distrib, ← Finset.mul_sum, Finset.sum_add_distrib,
        nat_radial_flux_telescopes jVert jSink x]
      ring
    refine ⟨hPoint, ?_⟩
    have hSumPt :
        (∑ x : Fin N, natColSum (natColumnLayerStep dt A jVert jSink φ) x) =
        ∑ x : Fin N, (natColSum φ x +
          dt * ((∑ d : Fin (M + 1), natLatFlux (A d) (fun y => φ y d) x) - jSink x)) :=
      Finset.sum_congr rfl fun x _ => hPoint x
    rw [hSumPt, Finset.sum_add_distrib, ← Finset.mul_sum, Finset.sum_sub_distrib, Finset.sum_comm]
    have hLatZero :
        (∑ d : Fin (M + 1), ∑ x : Fin N, natLatFlux (A d) (fun y => φ y d) x) = 0 := by
      refine Finset.sum_eq_zero fun d _ => ?_
      exact hDivZero (A d) (fun y => φ y d) (hSym d)
    rw [hLatZero]
    ring

/-! ## Section 5: Two-Sided Goldilocks Keeping Window & `{3,4,3,4}` Cusp-Sink Dominance -/

/-- Headline Theorem 5 (Exact Two-Sided Goldilocks Coupling Window & `{3,4,3,4}` Cusp Sink):
    1. For any keeping power `pIn > 0`, heating ceiling `dEmax > 0`, internal 3D thermalization rate
       `Γint > 0`, and FDT fidelity tolerance `ε ∈ (0, 1)`, the Goldilocks bulk-coupling window
       `[pIn / dEmax, ε Γint / (1 - ε)]` is nonempty iff `pIn (1 - ε) ≤ dEmax ε Γint`.
    2. Under strict feasibility `pIn (1 - ε) < dEmax ε Γint`, the midpoint coupling `Γmid`
       simultaneously prevents closed-box overheating (`pIn / Γmid < dEmax`) AND guarantees
       strict `< ε` flat-space classical FDT error (`Γmid / (Γint + Γmid) < ε`).
    3. Bridged directly to `Vibe.CuspGrowth`: the 4D `{3,4,3,4}` horosphere cusp-shell sink
       capacity obeys `cuspShell D ≥ 18^D` for every depth `D : Nat` and strictly dominates
       single-face lateral links (`wallCusp D < cuspShell D`) for every `D ≥ 1`. -/
theorem thm_nat_goldilocks_keeping_window_and_cusp_sink :
    (∀ pIn dEmax Γint ε : ℝ, 0 < pIn → 0 < dEmax → 0 < Γint → 0 < ε → ε < 1 →
      (pIn / dEmax ≤ (ε * Γint) / (1 - ε) ↔ pIn * (1 - ε) ≤ dEmax * ε * Γint)) ∧
    (∀ pIn dEmax Γint ε : ℝ, 0 < pIn → 0 < dEmax → 0 < Γint → 0 < ε → ε < 1 →
      pIn * (1 - ε) < dEmax * ε * Γint →
      let Γmid : ℝ := (pIn / dEmax + (ε * Γint) / (1 - ε)) / 2
      0 < Γmid ∧ pIn / Γmid < dEmax ∧ Γmid / (Γint + Γmid) < ε) ∧
    (∀ D : Nat, cuspShell D ≥ 18 ^ D) ∧
    (∀ D : Nat, D ≥ 1 → wallCusp D < cuspShell D) := by
  refine ⟨?_, ?_, thm_unconditional_cusp_shell_exp, thm_unconditional_wall_lt_cusp_shell.2⟩
  · intro pIn dEmax Γint ε _ hdE _ _ hε1
    have h1Sub : 0 < 1 - ε := by linarith
    rw [div_le_div_iff₀ hdE h1Sub]
    constructor <;> intro h <;> linarith
  · intro pIn dEmax Γint ε hpIn hdE hGi hε0 hε1 hStrict Γmid
    have h1Sub : 0 < 1 - ε := by linarith
    have hLt : pIn / dEmax < (ε * Γint) / (1 - ε) := by
      rw [div_lt_div_iff₀ hdE h1Sub]
      linarith
    have hMinPos : 0 < pIn / dEmax := div_pos hpIn hdE
    have hMidGtMin : pIn / dEmax < Γmid := by dsimp [Γmid]; linarith
    have hMidLtMax : Γmid < (ε * Γint) / (1 - ε) := by dsimp [Γmid]; linarith
    have hMidPos : 0 < Γmid := lt_trans hMinPos hMidGtMin
    have hHeatOk : pIn / Γmid < dEmax := by
      rw [div_lt_iff₀ hMidPos]
      have hMul := mul_lt_mul_of_pos_right hMidGtMin hdE
      have hCancel : (pIn / dEmax) * dEmax = pIn := div_mul_cancel₀ pIn (ne_of_gt hdE)
      linarith
    have hFdtOk : Γmid / (Γint + Γmid) < ε := by
      have hDenPos : 0 < Γint + Γmid := by linarith
      rw [div_lt_iff₀ hDenPos]
      have hMul := mul_lt_mul_of_pos_right hMidLtMax h1Sub
      have hCancel : ((ε * Γint) / (1 - ε)) * (1 - ε) = ε * Γint :=
        div_mul_cancel₀ (ε * Γint) (ne_of_gt h1Sub)
      linarith
    exact ⟨hMidPos, hHeatOk, hFdtOk⟩

end NonAmenableThermodynamics3434
end Vibe

end
