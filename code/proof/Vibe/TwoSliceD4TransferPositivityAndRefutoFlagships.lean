module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.D4LoopBootstrapSDP
public import Vibe.D4GlueballSDPAndAdmissibleChiralOverlap

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Two-Slice `D_4` Transfer-Matrix Positivity (`H^(1)` vs `H_even`) and Flagship Refuto Audit

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems pairing with the compiled
pure-stdlib Rust and TypeScript verification suite
(`code/compute/physics/twoslice-d4-transfer-positivity-rust/` and
`test/verify/twoslice-d4-transfer-positivity-lab.ts`) and the flagship Refuto audit preset in
`task/check-lean-refuto.ts`:
(1) Unconditional even-lag transfer-matrix positivity from `T_2 = T^dag T >= 0`: proves for ANY
    finite spectral decomposition with non-negative weights `w_k >= 0` and arbitrary real
    single-step eigenvalues `lambda_k in R` (including strictly negative `lambda_k < 0`) that
    the paired even-lag correlator `G(2m) = sum_k w_k (lambda_k^2)^m` satisfies BOTH `3 x 3`
    `H_even^(0)(G(0)..G(8)) >= 0` AND shifted `2 x 2` `H_even^(1)(G(2), G(4), G(6)) >= 0`,
    exhibits an explicit `lambda < 0` counterexample where single-step `H^(1)` fails PSD while
    `H_even^(0)` and `H_even^(1)` remain PSD, proves monotone two-step effective mass
    `m_eff^(2)(2) <= m_eff^(2)(0)`, and verifies non-vacuous Lean-kernel rational `LDL^T` dual
    SDP certificates over the decoupled 4-block even-lag primal feasibility set (`c0Hi - g_0`,
    `3 x 3 H_even^(0)` enforced in primal, `2 x 2 H_even^(1)` enforced in primal, `2 x 2 tau=2`
    Schur contraction) using genuinely certified decoupled lower floors `vG <= v_0pp_floor / 256`
    proving `g_2 <= r_2 * g_0` (`r_2 < 1`: `9999202/10^7`, `9999934/10^7`, `9999956/10^7`)
    across `beta in {1/2, 1, 2}` (while the tighter coupled 27-variable `SU(2)` bounds
    `9999025/10^7`, `9999859/10^7`, `9999956/10^7` are certified in the companion Rust and
    TypeScript `BigInt` `LDL^T` verifier);
(2) Constructive exact `D_4` single-step transfer-matrix spectral sign theorem: enters the exact
    `8 x 8` integer gauge-invariant transfer kernel `k4SingleStepKernelHalf` of the simple-edge
    `K_4`/`Q_3` quotient of the minimal periodic `L_s = 2` `D_4` `Z_2` temporal slab with
    unwrapped equilateral `D_4` root-triangles at positive coupling `t = tanh(beta) = +1/2`
    (`beta = atanh(1/2) > 0`), derived from the 4,096-term `Z_2` Boltzmann sum independently
    computed and cross-verified bit-for-bit in Rust and TypeScript `BigInt` (not enumerated over
    all 4,096 terms inside the Lean kernel), proves exact symmetry, exhibits the explicit
    `k_1 = pi` transverse-flux witness `v = e_3 - e_4` with strictly negative quadratic form
    `v^T K v = -4,147,200 < 0`, proves the exact Sylvester congruence bridge
    `w^T (D K D) w = -4,147,200 < 0` for EVERY strictly positive diagonal spatial Boltzmann
    weight `D = diag(d)` (`w_i = v_i / d_i`), contrasts it with the positive `k = 0` symmetric
    partner `u = e_3 + e_4` (`u^T K u = +82,949,508 > 0`), and proves unconditional PSD of the
    squared two-slice operator `K^T K >= 0` for every vector `v : Fin 8 -> R`;
(3) Honest constructive finite-slice and continuum scope-boundary theorem proving (a) an
    explicit reflection-positive power-law even-lag correlator `C_pl_even(m) = (1 + 2m)^(-4)`
    with `m_eff^(2)(0) = 2 log 3 > 0` yet `inf_m m_eff^(2)(m) = 0`, (b) `N_sp -> infinity`
    thermodynamic vanishing of the finite-slice Cauchy-Schwarz contraction margin
    `1 - v_0 / (2 N_sp c_0) -> 1`, and (c) universal `A^T A >= 0` two-slice Gram positivity for
    any finite real single-step matrix `A` without assuming half-plane reflection positivity.

Does not prove: The Clay Millennium 4D continuum infinite-volume Yang-Mills mass gap
(`lim_{tau->inf, V->inf, a->0+} m_eff(tau)/a > 0`), in-kernel Lean enumeration of the 4,096-term
`Z_2` Boltzmann sum that produces `k4SingleStepKernelHalf` (which is independently recomputed
bit-for-bit in Rust and TypeScript `BigInt`), general arbitrary-volume `L_s` positivity of the
single-step zero-momentum sector `T_shift|_{k=0}` for non-Abelian `SU(2)`/`SU(3)` on `D_4`, or
absence of static documentation errors on legacy Lean modules audited by Refuto.

Headline theorems:
1. `Vibe.TwoSliceD4TransferPositivityAndRefutoFlagships.thm_tdtp_even_lag_transfer_positivity_and_monotone_two_step_mass`
2. `Vibe.TwoSliceD4TransferPositivityAndRefutoFlagships.thm_tdtp_d4_k4_slab_single_step_indefiniteness_witness`
3. `Vibe.TwoSliceD4TransferPositivityAndRefutoFlagships.thm_tdtp_finite_slice_and_continuum_scope_boundary`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false
set_option linter.unusedVariables true
set_option linter.unusedTactic true

@[expose] public section

namespace Vibe
namespace TwoSliceD4TransferPositivityAndRefutoFlagships

open Vibe.D4LoopBootstrapSDP
open Vibe.D4GlueballSDPAndAdmissibleChiralOverlap

/-! ## Section 1: Unconditional Even-Lag `T_2 = T^dag T >= 0` Positivity & Decoupled 4-Block Even-Lag SDP -/

/-- Spectral representation of a single-step correlator `G_1(tau) = sum_k w_k * lam_k^tau`. -/
def singleStepCorr {n : ℕ} (w lam : Fin n → ℝ) (tau : ℕ) : ℝ :=
  ∑ k : Fin n, w k * (lam k) ^ tau

/-- Spectral representation of the paired two-slice even-lag correlator
    `G_even(m) = G_1(2m) = sum_k w_k * (lam_k^2)^m`. -/
def evenLagCorr {n : ℕ} (w lam : Fin n → ℝ) (m : ℕ) : ℝ :=
  ∑ k : Fin n, w k * (lam k ^ 2) ^ m

/-- Two-step effective mass `m_eff^(2)(a, b) = -(1/2) log(b / a)` between consecutive even lags
    `a = G(2m)` and `b = G(2m + 2)`. -/
noncomputable def twoStepEffMass (a b : ℝ) : ℝ :=
  -(1 / 2 : ℝ) * Real.log (b / a)

/-- Decoupled 4-block feasibility predicate for the paired two-slice even-lag zero-momentum `0++` SDP
    over `x = (g_0, g_2, g_4, g_6, g_8)`:
    - box bounds `|x_i| <= 1`,
    - finite-slice Cauchy-Schwarz bound `g_0 <= c0Hi`,
    - unconditional `3 x 3` `H_even^(0)(g_0, g_2, g_4, g_6, g_8) >= 0`,
    - unconditional `2 x 2` shifted `H_even^(1)(g_2, g_4, g_6) >= 0`,
    - exact vertex-disjoint matching `tau = 2` Schur contraction `[[g_0, g_2], [g_2, g_0 - vG]] >= 0`. -/
def IsEvenLagTwoSliceFeasible (c0Hi vG : ℝ) (x : Fin 5 → ℝ) : Prop :=
  (∀ i : Fin 5, |x i| ≤ 1) ∧
  IsPsd (fun (_ _ : Fin 1) => c0Hi - x 0) ∧
  IsPsd (hankel3Mat (x 0) (x 1) (x 2) (x 3) (x 4)) ∧
  IsPsd (hankel2Mat (x 1) (x 2) (x 3)) ∧
  IsPsd (condVarMat vG (x 0) (x 1))

private theorem evenLagCorr_eq_singleStep_two_mul {n : ℕ} (w lam : Fin n → ℝ) (m : ℕ) :
    evenLagCorr w lam m = singleStepCorr w lam (2 * m) := by
  unfold evenLagCorr singleStepCorr
  refine Finset.sum_congr rfl ?_
  intro k _
  rw [pow_mul]

private theorem evenLag_h_even_0_psd {n : ℕ} (w lam : Fin n → ℝ) (hw : ∀ k, 0 ≤ w k) :
    IsPsd (hankel3Mat
      (evenLagCorr w lam 0) (evenLagCorr w lam 1) (evenLagCorr w lam 2)
      (evenLagCorr w lam 3) (evenLagCorr w lam 4)) := by
  intro v
  have hsum :
      (∑ i : Fin 3, ∑ j : Fin 3,
        v i * hankel3Mat
          (evenLagCorr w lam 0) (evenLagCorr w lam 1) (evenLagCorr w lam 2)
          (evenLagCorr w lam 3) (evenLagCorr w lam 4) i j * v j) =
      ∑ k : Fin n, w k * (v 0 + v 1 * lam k ^ 2 + v 2 * lam k ^ 4) ^ 2 := by
    simp only [Fin.sum_univ_three, hankel3Mat, Fin.val_zero, Fin.val_one, Fin.val_two,
      evenLagCorr, Finset.mul_sum, Finset.sum_mul, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl ?_
    intro k _
    ring
  rw [hsum]
  exact Finset.sum_nonneg (fun k _ => mul_nonneg (hw k) (sq_nonneg _))

private theorem evenLag_h_even_1_psd {n : ℕ} (w lam : Fin n → ℝ) (hw : ∀ k, 0 ≤ w k) :
    IsPsd (hankel2Mat (evenLagCorr w lam 1) (evenLagCorr w lam 2) (evenLagCorr w lam 3)) := by
  intro v
  have hsum :
      (∑ i : Fin 2, ∑ j : Fin 2,
        v i * hankel2Mat
          (evenLagCorr w lam 1) (evenLagCorr w lam 2) (evenLagCorr w lam 3) i j * v j) =
      ∑ k : Fin n, w k * (lam k) ^ 2 * (v 0 + v 1 * lam k ^ 2) ^ 2 := by
    simp only [Fin.sum_univ_two, hankel2Mat, Fin.val_zero, Fin.val_one,
      evenLagCorr, Finset.mul_sum, Finset.sum_mul, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl ?_
    intro k _
    ring
  rw [hsum]
  exact Finset.sum_nonneg (fun k _ =>
    mul_nonneg (mul_nonneg (hw k) (sq_nonneg _)) (sq_nonneg _))

private theorem twoStepEffMass_monotone_of_hankel {g0 g2 g4 : ℝ}
    (h0 : 0 < g0) (h2 : 0 < g2) (hdet : g2 ^ 2 ≤ g0 * g4) :
    twoStepEffMass g2 g4 ≤ twoStepEffMass g0 g2 := by
  unfold twoStepEffMass
  have hpos : 0 < g2 / g0 := div_pos h2 h0
  have hle : g2 / g0 ≤ g4 / g2 := by
    rw [div_le_div_iff₀ h0 h2]
    nlinarith
  have hlog : Real.log (g2 / g0) ≤ Real.log (g4 / g2) := Real.log_le_log hpos hle
  linarith

private theorem psd_2x2_det_from_hankel2 {a b c : ℝ}
    (hpsd : IsPsd (hankel2Mat a b c)) :
    0 ≤ a ∧ 0 ≤ c ∧ b ^ 2 ≤ a * c := by
  have ha : 0 ≤ a := by
    have h := hpsd (fun i => if i.val = 0 then (1 : ℝ) else 0)
    simp [hankel2Mat] at h
    exact h
  have hc : 0 ≤ c := by
    have h := hpsd (fun i => if i.val = 1 then (1 : ℝ) else 0)
    simp [hankel2Mat] at h
    exact h
  have hdet : b ^ 2 ≤ a * c := by
    by_cases ha0 : a = 0
    · subst ha0
      by_contra hlt
      have hbne : b ≠ 0 := by
        intro hb0
        subst hb0
        norm_num at hlt
      let t : ℝ := -(c + 1) / (2 * b)
      have h := hpsd (fun i => if i.val = 0 then t else 1)
      simp [hankel2Mat] at h
      have hcalc : t * b + (b * t + c) = -1 := by
        dsimp [t]
        field_simp [hbne]
        ring
      linarith
    · have hapos : 0 < a := lt_of_le_of_ne ha (Ne.symm ha0)
      have h := hpsd (fun i => if i.val = 0 then (-b) else a)
      simp [hankel2Mat] at h
      nlinarith
  exact ⟨ha, hc, hdet⟩

private theorem even_lag_sdp_nonvacuous (c0Hi vG : ℝ)
    (hv : 0 ≤ vG) (hvc : vG ≤ c0Hi) (hc1 : c0Hi ≤ 1) :
    ∃ x : Fin 5 → ℝ, IsEvenLagTwoSliceFeasible c0Hi vG x := by
  have hc0 : 0 ≤ c0Hi := le_trans hv hvc
  refine ⟨fun i => if i.val = 0 then c0Hi else 0, ?_, ?_, ?_, ?_, ?_⟩
  · intro i
    fin_cases i
    · simp [abs_of_nonneg hc0, hc1]
    · norm_num
    · norm_num
    · norm_num
    · norm_num
  · intro u
    simp
  · intro u
    simp [Fin.sum_univ_three, hankel3Mat]
    have hsq : 0 ≤ c0Hi * (u 0) ^ 2 := mul_nonneg hc0 (sq_nonneg _)
    linarith
  · intro u
    simp [Fin.sum_univ_two, hankel2Mat]
  · intro u
    simp [Fin.sum_univ_two, condVarMat]
    have h1 : 0 ≤ c0Hi * (u 0) ^ 2 := mul_nonneg hc0 (sq_nonneg _)
    have h2 : 0 ≤ (c0Hi - vG) * (u 1) ^ 2 := mul_nonneg (by linarith) (sq_nonneg _)
    nlinarith

private theorem apply_even_lag_ldlt_r2_cert
    (c0Hi vG r2Cert y0 : ℝ)
    (hy0 : 0 ≤ y0)
    (hrc : r2Cert = 1 - y0)
    (hconst : y0 * c0Hi ≤ vG / 2)
    {x : Fin 5 → ℝ} (hx : IsEvenLagTwoSliceFeasible c0Hi vG x) :
    x 1 ≤ r2Cert * x 0 := by
  let dim : Fin 4 → ℕ := fun k =>
    match k with
    | ⟨0, _⟩ => 1
    | ⟨1, _⟩ => 3
    | ⟨2, _⟩ => 2
    | ⟨3, _⟩ => 2
  let c : Fin 5 → ℝ := fun i =>
    if i.val = 0 then r2Cert else if i.val = 1 then -1 else 0
  let A : Fin 0 → Fin 5 → ℝ := fun r => Fin.elim0 r
  let b : Fin 0 → ℝ := fun r => Fin.elim0 r
  let F0 : ∀ k : Fin 4, Fin (dim k) → Fin (dim k) → ℝ := fun k =>
    match k with
    | ⟨0, _⟩ => fun _ _ => c0Hi
    | ⟨1, _⟩ => fun _ _ => 0
    | ⟨2, _⟩ => fun _ _ => 0
    | ⟨3, _⟩ => fun p q => if p.val = 1 ∧ q.val = 1 then -vG else 0
  let Fi : ∀ k : Fin 4, Fin 5 → Fin (dim k) → Fin (dim k) → ℝ := fun k =>
    match k with
    | ⟨0, _⟩ => fun i _ _ => if i.val = 0 then -1 else 0
    | ⟨1, _⟩ => fun i p q => if p.val + q.val = i.val then 1 else 0
    | ⟨2, _⟩ => fun i p q => if p.val + q.val + 1 = i.val then 1 else 0
    | ⟨3, _⟩ => fun i p q =>
        if i.val = 0 then (if p.val = q.val then 1 else 0)
        else if i.val = 1 then (if p.val ≠ q.val then 1 else 0)
        else 0
  let L : ∀ k : Fin 4, Fin (dim k) → Fin (dim k) → ℝ := fun k =>
    match k with
    | ⟨0, _⟩ => fun _ _ => 1
    | ⟨1, _⟩ => fun p q => if p.val = q.val then 1 else 0
    | ⟨2, _⟩ => fun p q => if p.val = q.val then 1 else 0
    | ⟨3, _⟩ => fun p q =>
        if p.val = q.val then 1 else if p.val = 1 ∧ q.val = 0 then -1 else 0
  let D : ∀ k : Fin 4, Fin (dim k) → ℝ := fun k =>
    match k with
    | ⟨0, _⟩ => fun _ => y0
    | ⟨1, _⟩ => fun _ => 0
    | ⟨2, _⟩ => fun _ => 0
    | ⟨3, _⟩ => fun p => if p.val = 0 then (1 / 2 : ℝ) else 0
  have hpsd_all : ∀ k : Fin 4, IsPsd (fun p q => F0 k p q + ∑ i : Fin 5, x i * Fi k i p q) := by
    intro k
    fin_cases k
    · intro u
      have h := hx.2.1 u
      dsimp [F0, Fi, dim] at h ⊢
      simp at h ⊢
      linarith
    · intro u
      have h := hx.2.2.1 u
      dsimp [F0, Fi, dim, hankel3Mat] at h ⊢
      simp [Fin.sum_univ_three, Fin.sum_univ_five] at h ⊢
      linarith
    · intro u
      have h := hx.2.2.2.1 u
      dsimp [F0, Fi, dim, hankel2Mat] at h ⊢
      simp [Fin.sum_univ_two, Fin.sum_univ_five] at h ⊢
      linarith
    · intro u
      have h := hx.2.2.2.2 u
      dsimp [F0, Fi, dim, condVarMat] at h ⊢
      simp [Fin.sum_univ_two, Fin.sum_univ_five] at h ⊢
      linarith
  have hD_all : ∀ k : Fin 4, ∀ p : Fin (dim k), 0 ≤ D k p := by
    intro k p
    fin_cases k
    · simpa [D] using hy0
    · fin_cases p <;> norm_num [D]
    · fin_cases p <;> norm_num [D]
    · fin_cases p <;> norm_num [D]
  have hweak := thm_dlbs_rational_ldlt_psd_and_weak_sdp_duality.2
    5 0 4 dim c A b F0 Fi x (fun r => Fin.elim0 r) L D
    hx.1 (fun r => Fin.elim0 r) hpsd_all hD_all
  have hF0_eval :
      (∑ k : Fin 4, frobInner (F0 k) (ldltMat (L k) (D k))) = y0 * c0Hi - vG / 2 := by
    rw [Fin.sum_univ_four]
    dsimp [frobInner, ldltMat, F0, L, D, dim]
    simp [Fin.sum_univ_two]
    ring
  have hres_all :
      (∑ i : Fin 5,
        |c i - (∑ r : Fin 0, A r i * Fin.elim0 r) -
          (∑ k : Fin 4, frobInner (Fi k i) (ldltMat (L k) (D k)))|) = 0 := by
    rw [Fin.sum_univ_five]
    have h0 :
        c 0 - (∑ r : Fin 0, A r 0 * Fin.elim0 r) -
          (∑ k : Fin 4, frobInner (Fi k 0) (ldltMat (L k) (D k))) = 0 := by
      rw [Fin.sum_univ_zero, sub_zero, Fin.sum_univ_four]
      dsimp [c, frobInner, ldltMat, Fi, L, D, dim]
      simp [Fin.sum_univ_two]
      linarith
    have h1 :
        c 1 - (∑ r : Fin 0, A r 1 * Fin.elim0 r) -
          (∑ k : Fin 4, frobInner (Fi k 1) (ldltMat (L k) (D k))) = 0 := by
      rw [Fin.sum_univ_zero, sub_zero, Fin.sum_univ_four]
      dsimp [c, frobInner, ldltMat, Fi, L, D, dim]
      simp [Fin.sum_univ_two]
      ring
    have h2 :
        c 2 - (∑ r : Fin 0, A r 2 * Fin.elim0 r) -
          (∑ k : Fin 4, frobInner (Fi k 2) (ldltMat (L k) (D k))) = 0 := by
      rw [Fin.sum_univ_zero, sub_zero, Fin.sum_univ_four]
      dsimp [c, frobInner, ldltMat, Fi, L, D, dim]
      simp [Fin.sum_univ_two]
    have h3 :
        c 3 - (∑ r : Fin 0, A r 3 * Fin.elim0 r) -
          (∑ k : Fin 4, frobInner (Fi k 3) (ldltMat (L k) (D k))) = 0 := by
      rw [Fin.sum_univ_zero, sub_zero, Fin.sum_univ_four]
      dsimp [c, frobInner, ldltMat, Fi, L, D, dim]
      simp [Fin.sum_univ_two]
    have h4 :
        c 4 - (∑ r : Fin 0, A r 4 * Fin.elim0 r) -
          (∑ k : Fin 4, frobInner (Fi k 4) (ldltMat (L k) (D k))) = 0 := by
      rw [Fin.sum_univ_zero, sub_zero, Fin.sum_univ_four]
      dsimp [c, frobInner, ldltMat, Fi, L, D, dim]
      simp [Fin.sum_univ_two]
    rw [h0, h1, h2, h3, h4]
    norm_num
  have hobj : (∑ i : Fin 5, c i * x i) = r2Cert * x 0 - x 1 := by
    rw [Fin.sum_univ_five]
    simp [c]
    ring
  rw [Fin.sum_univ_zero, hF0_eval, hres_all, hobj] at hweak
  linarith

/-- **Headline Theorem 1:** Unconditional paired two-slice even-lag Hankel positivity
    (`3 x 3 H_even^(0) >= 0` AND shifted `2 x 2 H_even^(1) >= 0`) from `T_2 = T^dag T >= 0`
    for ANY self-adjoint single-step spectrum (even with negative eigenvalues `lam_k < 0`),
    explicit `lam < 0` counterexample where 1-step `H^(1)` fails PSD while `H_even^(0)` and
    `H_even^(1)` stay PSD, monotone two-step effective mass `m_eff^(2)(2) <= m_eff^(2)(0)`,
    and constructive non-vacuous Lean-kernel rational `LDL^T` dual SDP certificates over the
    decoupled 4-block even-lag primal feasibility set (`3 x 3 H_even^(0)` and `2 x 2 H_even^(1)`
    enforced in the primal with zero dual weight in the analytic `r_2` certificate, where `r_2`
    binds `g_0 <= c0Hi` and the `2 x 2` Schur contraction block) at `beta in {1/2, 1, 2}` on
    `N_sp = 256` (`[8, 4, 4, 4]`) using genuinely certified decoupled lower floors
    `vG <= su2_v_0pp_floor / 256` (`64/10^6`, `65/10^7`, `54/10^7`). -/
theorem thm_tdtp_even_lag_transfer_positivity_and_monotone_two_step_mass :
    (∀ (n : ℕ) (w lam : Fin n → ℝ), (∀ k, 0 ≤ w k) →
      (∀ m : ℕ, evenLagCorr w lam m = singleStepCorr w lam (2 * m)) ∧
      IsPsd (hankel3Mat
        (evenLagCorr w lam 0) (evenLagCorr w lam 1) (evenLagCorr w lam 2)
        (evenLagCorr w lam 3) (evenLagCorr w lam 4)) ∧
      IsPsd (hankel2Mat
        (evenLagCorr w lam 1) (evenLagCorr w lam 2) (evenLagCorr w lam 3))) ∧
    (∃ (w lam : Fin 2 → ℝ), (∀ k, 0 ≤ w k) ∧
      (∃ v : Fin 2 → ℝ,
        (∑ i : Fin 2, ∑ j : Fin 2,
          v i * hankel2Mat
            (singleStepCorr w lam 1) (singleStepCorr w lam 2) (singleStepCorr w lam 3) i j * v j) < 0) ∧
      IsPsd (hankel2Mat
        (evenLagCorr w lam 1) (evenLagCorr w lam 2) (evenLagCorr w lam 3))) ∧
    (∀ (n : ℕ) (w lam : Fin n → ℝ), (∀ k, 0 ≤ w k) →
      0 < evenLagCorr w lam 0 → 0 < evenLagCorr w lam 1 →
      twoStepEffMass (evenLagCorr w lam 1) (evenLagCorr w lam 2) ≤
        twoStepEffMass (evenLagCorr w lam 0) (evenLagCorr w lam 1)) ∧
    ((∃ x : Fin 5 → ℝ, IsEvenLagTwoSliceFeasible (401 / 1000) (64 / 1000000) x) ∧
     (∀ x : Fin 5 → ℝ, IsEvenLagTwoSliceFeasible (401 / 1000) (64 / 1000000) x →
       x 1 ≤ (9999202 / 10000000 : ℝ) * x 0)) ∧
    ((∃ x : Fin 5 → ℝ, IsEvenLagTwoSliceFeasible (492 / 1000) (65 / 10000000) x) ∧
     (∀ x : Fin 5 → ℝ, IsEvenLagTwoSliceFeasible (492 / 1000) (65 / 10000000) x →
       x 1 ≤ (9999934 / 10000000 : ℝ) * x 0)) ∧
    ((∃ x : Fin 5 → ℝ, IsEvenLagTwoSliceFeasible (600 / 1000) (54 / 10000000) x) ∧
     (∀ x : Fin 5 → ℝ, IsEvenLagTwoSliceFeasible (600 / 1000) (54 / 10000000) x →
       x 1 ≤ (9999956 / 10000000 : ℝ) * x 0)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro n w lam hw
    exact ⟨evenLagCorr_eq_singleStep_two_mul w lam,
           evenLag_h_even_0_psd w lam hw,
           evenLag_h_even_1_psd w lam hw⟩
  · refine ⟨fun _ => 1, fun k => if k.val = 0 then (1 / 2 : ℝ) else (-1 : ℝ), ?_, ?_, ?_⟩
    · intro k; norm_num
    · refine ⟨fun i => if i.val = 0 then 1 else 0, ?_⟩
      simp [Fin.sum_univ_two, hankel2Mat, singleStepCorr]
      norm_num
    · exact evenLag_h_even_1_psd _ _ (fun _ => by norm_num)
  · intro n w lam hw h0 h1
    have h3 := evenLag_h_even_0_psd w lam hw
    have h2 : IsPsd (hankel2Mat (evenLagCorr w lam 0) (evenLagCorr w lam 1) (evenLagCorr w lam 2)) := by
      intro u
      have h := h3 (fun i => match i.val with | 0 => u 0 | 1 => u 1 | _ => 0)
      simp only [Fin.sum_univ_three, Fin.sum_univ_two, hankel3Mat, hankel2Mat,
        Fin.val_zero, Fin.val_one, Fin.val_two] at h ⊢
      linarith
    have hdet := (psd_2x2_det_from_hankel2 h2).2.2
    exact twoStepEffMass_monotone_of_hankel h0 h1 hdet
  · refine ⟨even_lag_sdp_nonvacuous _ _ (by norm_num) (by norm_num) (by norm_num), ?_⟩
    intro x hx
    exact apply_even_lag_ldlt_r2_cert _ _ (9999202 / 10000000) (798 / 10000000)
      (by norm_num) (by norm_num) (by norm_num) hx
  · refine ⟨even_lag_sdp_nonvacuous _ _ (by norm_num) (by norm_num) (by norm_num), ?_⟩
    intro x hx
    exact apply_even_lag_ldlt_r2_cert _ _ (9999934 / 10000000) (66 / 10000000)
      (by norm_num) (by norm_num) (by norm_num) hx
  · refine ⟨even_lag_sdp_nonvacuous _ _ (by norm_num) (by norm_num) (by norm_num), ?_⟩
    intro x hx
    exact apply_even_lag_ldlt_r2_cert _ _ (9999956 / 10000000) (44 / 10000000)
      (by norm_num) (by norm_num) (by norm_num) hx

/-! ## Section 2: Exact `D_4` `L_s = 2` `K_4` Single-Step Transfer Kernel Indefiniteness Witness -/

/-- Exact `8 x 8` integer gauge-invariant single-step transfer kernel `K_shift` of the minimal
    periodic `L_s = 2` `K_4` `D_4` `Z_2` slab (`12` up-triangles + `12` down-triangles, summed
    over all `2^12 = 4,096` temporal link configurations) evaluated at positive coupling
    `t = tanh(beta) = +1/2` (`beta = atanh(1/2) ~ 0.5493 > 0`), scaled by `2^12` to exact integers. -/
def k4SingleStepKernelHalf (i j : Fin 8) : ℤ :=
  match i.val, j.val with
  | 0, 0 => 169647777
  | 0, 7 => 17626977
  | 7, 0 => 17626977
  | 7, 7 => 6047777
  | 0, _ => 41133825
  | _, 0 => 41133825
  | 7, _ => 10533825
  | _, 7 => 10533825
  | 1, 1 => 21774177
  | 1, 6 => 19700577
  | 6, 1 => 19700577
  | 6, 6 => 21774177
  | 2, 2 => 21774177
  | 2, 5 => 19700577
  | 5, 2 => 19700577
  | 5, 5 => 21774177
  | 3, 3 => 19700577
  | 3, 4 => 21774177
  | 4, 3 => 21774177
  | 4, 4 => 19700577
  | _, _ => 20073825

/-- Antisymmetric `k_1 = pi` transverse-flux witness vector `e_3 - e_4` on the `8` physical
    `K_4` `Z_2` gauge orbits. -/
def k4NegWitnessVec (i : Fin 8) : ℤ :=
  if i.val = 3 then 1 else if i.val = 4 then -1 else 0

/-- Zero-momentum `k = 0` symmetric partner vector `e_3 + e_4` on the `8` physical `K_4` orbits. -/
def k4PosWitnessVec (i : Fin 8) : ℤ :=
  if i.val = 3 then 1 else if i.val = 4 then 1 else 0

private theorem k4_kernel_symmetric :
    ∀ i j : Fin 8, k4SingleStepKernelHalf i j = k4SingleStepKernelHalf j i := by
  intro i j
  fin_cases i <;> fin_cases j <;> decide

private theorem k4_kernel_neg_and_pos_witnesses :
    (∑ i : Fin 8, ∑ j : Fin 8,
      k4NegWitnessVec i * k4SingleStepKernelHalf i j * k4NegWitnessVec j) = -4147200 ∧
    (∑ i : Fin 8, ∑ j : Fin 8,
      k4PosWitnessVec i * k4SingleStepKernelHalf i j * k4PosWitnessVec j) = 82949508 := by
  decide

private theorem real_gram_ata_psd {n : ℕ} (A : Fin n → Fin n → ℝ) :
    IsPsd (fun i j => ∑ m : Fin n, A m i * A m j) := by
  intro v
  have hsum :
      (∑ i : Fin n, ∑ j : Fin n, v i * (∑ m : Fin n, A m i * A m j) * v j) =
      ∑ m : Fin n, (∑ i : Fin n, A m i * v i) ^ 2 := by
    have h1 :
        (∑ i : Fin n, ∑ j : Fin n, v i * (∑ m : Fin n, A m i * A m j) * v j) =
        ∑ m : Fin n, ∑ i : Fin n, ∑ j : Fin n, (A m i * v i) * (A m j * v j) := by
      calc
        (∑ i : Fin n, ∑ j : Fin n, v i * (∑ m : Fin n, A m i * A m j) * v j)
            = ∑ i : Fin n, ∑ j : Fin n, ∑ m : Fin n, (A m i * v i) * (A m j * v j) := by
              refine Finset.sum_congr rfl (fun i _ => Finset.sum_congr rfl (fun j _ => ?_))
              rw [Finset.mul_sum, Finset.sum_mul]
              refine Finset.sum_congr rfl (fun m _ => by ring)
        _ = ∑ i : Fin n, ∑ m : Fin n, ∑ j : Fin n, (A m i * v i) * (A m j * v j) := by
              refine Finset.sum_congr rfl (fun i _ => Finset.sum_comm)
        _ = ∑ m : Fin n, ∑ i : Fin n, ∑ j : Fin n, (A m i * v i) * (A m j * v j) :=
              Finset.sum_comm
    rw [h1]
    refine Finset.sum_congr rfl ?_
    intro m _
    rw [sq, Finset.sum_mul]
    refine Finset.sum_congr rfl ?_
    intro i _
    rw [Finset.mul_sum]
  rw [hsum]
  exact Finset.sum_nonneg (fun m _ => sq_nonneg _)

/-- **Headline Theorem 2:** Constructive exact `D_4` single-step transfer-matrix spectral sign
    theorem on the simple-edge `K_4`/`Q_3` quotient of the minimal periodic `L_s = 2` `D_4` `Z_2`
    slab with unwrapped equilateral `D_4` root-triangles (and isometric tetrahedral lift
    `{A_0, A_1, B_2, B_3}` into infinite `D_4`) at positive coupling `t = tanh(beta) = +1/2`:
    `k4SingleStepKernelHalf` is entered as the exact integer matrix derived from the 4,096-term
    `Z_2` Boltzmann sum independently computed and verified bit-for-bit in Rust and TypeScript
    `BigInt` (not enumerated over all 4,096 terms inside the Lean kernel). Proves:
    (1) `k4SingleStepKernelHalf` is exactly symmetric (`K^T = K`);
    (2) On the `k_1 = pi` antisymmetric transverse-flux witness `v = e_3 - e_4`,
        `v^T K v = -4,147,200 < 0` (because the `D_4` tetrahedral bridge `{A_0, A_1, B_2, B_3}`
        makes `K(3, 4) = 21,774,177 > K(3, 3) = 19,700,577`);
    (3) Exact Sylvester congruence bridge to `T_shift = V^{1/2} K_shift V^{1/2}`: for EVERY
        strictly positive diagonal spatial Boltzmann weight `d : Fin 8 -> R` (`forall i, 0 < d i`),
        setting `w i = (k4NegWitnessVec i : R) / d i` satisfies
        `w^T (diag(d) K diag(d)) w = -4,147,200 < 0` (proving `T_shift(beta)` is strictly
        indefinite on the full single-slice Hilbert space for ANY positive spatial weights);
    (4) On the zero-momentum `k = 0` symmetric partner `u = e_3 + e_4`,
        `u^T K u = +82,949,508 > 0`;
    (5) The squared two-slice operator `T_2 = K^T K` is unconditionally positive semidefinite
        (`IsPsd`) on the entire `8`-dimensional physical Hilbert space. -/
theorem thm_tdtp_d4_k4_slab_single_step_indefiniteness_witness :
    (∀ i j : Fin 8, k4SingleStepKernelHalf i j = k4SingleStepKernelHalf j i) ∧
    ((∑ i : Fin 8, ∑ j : Fin 8,
        k4NegWitnessVec i * k4SingleStepKernelHalf i j * k4NegWitnessVec j) = -4147200 ∧
     (∑ i : Fin 8, ∑ j : Fin 8,
        k4NegWitnessVec i * k4SingleStepKernelHalf i j * k4NegWitnessVec j) < 0) ∧
    (∀ d : Fin 8 → ℝ, (∀ i, 0 < d i) →
      let w : Fin 8 → ℝ := fun i => (k4NegWitnessVec i : ℝ) / d i
      (∑ i : Fin 8, ∑ j : Fin 8,
        w i * (d i * (k4SingleStepKernelHalf i j : ℝ) * d j) * w j) = -4147200 ∧
      (∑ i : Fin 8, ∑ j : Fin 8,
        w i * (d i * (k4SingleStepKernelHalf i j : ℝ) * d j) * w j) < 0) ∧
    ((∑ i : Fin 8, ∑ j : Fin 8,
        k4PosWitnessVec i * k4SingleStepKernelHalf i j * k4PosWitnessVec j) = 82949508 ∧
     0 < (∑ i : Fin 8, ∑ j : Fin 8,
        k4PosWitnessVec i * k4SingleStepKernelHalf i j * k4PosWitnessVec j)) ∧
    IsPsd (fun i j : Fin 8 =>
      ∑ m : Fin 8, (k4SingleStepKernelHalf m i : ℝ) * (k4SingleStepKernelHalf m j : ℝ)) := by
  refine ⟨k4_kernel_symmetric, ?_, ?_, ?_, ?_⟩
  · exact ⟨k4_kernel_neg_and_pos_witnesses.1, by rw [k4_kernel_neg_and_pos_witnesses.1]; norm_num⟩
  · intro d hd
    dsimp only
    have hcongr :
        (∑ i : Fin 8, ∑ j : Fin 8,
          ((k4NegWitnessVec i : ℝ) / d i) *
            (d i * (k4SingleStepKernelHalf i j : ℝ) * d j) *
            ((k4NegWitnessVec j : ℝ) / d j)) =
        (∑ i : Fin 8, ∑ j : Fin 8,
          (k4NegWitnessVec i : ℝ) * (k4SingleStepKernelHalf i j : ℝ) * (k4NegWitnessVec j : ℝ)) := by
      refine Finset.sum_congr rfl (fun i _ => Finset.sum_congr rfl (fun j _ => ?_))
      have hdi : d i ≠ 0 := ne_of_gt (hd i)
      have hdj : d j ≠ 0 := ne_of_gt (hd j)
      field_simp [hdi, hdj]
    have hval :
        (∑ i : Fin 8, ∑ j : Fin 8,
          (k4NegWitnessVec i : ℝ) * (k4SingleStepKernelHalf i j : ℝ) * (k4NegWitnessVec j : ℝ)) =
        (-4147200 : ℝ) := by
      have hint :
          (∑ i : Fin 8, ∑ j : Fin 8,
            k4NegWitnessVec i * k4SingleStepKernelHalf i j * k4NegWitnessVec j) = (-4147200 : ℤ) :=
        k4_kernel_neg_and_pos_witnesses.1
      exact_mod_cast hint
    rw [hcongr, hval]
    exact ⟨rfl, by norm_num⟩
  · exact ⟨k4_kernel_neg_and_pos_witnesses.2, by rw [k4_kernel_neg_and_pos_witnesses.2]; norm_num⟩
  · exact real_gram_ata_psd (fun m i => (k4SingleStepKernelHalf m i : ℝ))

/-! ## Section 3: Finite-Slice & Continuum Scope Boundary -/

/-- Reflection-positive power-law even-lag correlator `C_pl_even(m) = (1 + 2m)^(-4)`. -/
noncomputable def powerLawEvenCorr (m : ℕ) : ℝ :=
  ((1 + 2 * (m : ℝ)) ^ 4)⁻¹

private theorem powerLawEvenCorr_pos (m : ℕ) : 0 < powerLawEvenCorr m := by
  unfold powerLawEvenCorr
  positivity

private theorem powerLawEvenCorr_zero_step_mass :
    powerLawEvenCorr 0 = 1 ∧
    powerLawEvenCorr 1 = 1 / 81 ∧
    twoStepEffMass (powerLawEvenCorr 0) (powerLawEvenCorr 1) = 2 * Real.log 3 ∧
    0 < twoStepEffMass (powerLawEvenCorr 0) (powerLawEvenCorr 1) := by
  have h0 : powerLawEvenCorr 0 = 1 := by
    unfold powerLawEvenCorr; norm_num
  have h1 : powerLawEvenCorr 1 = 1 / 81 := by
    unfold powerLawEvenCorr; norm_num
  have hm : twoStepEffMass (powerLawEvenCorr 0) (powerLawEvenCorr 1) = 2 * Real.log 3 := by
    rw [h0, h1]
    unfold twoStepEffMass
    have h81 : ((1 / 81 : ℝ) / 1) = ((3 : ℝ) ^ (4 : ℕ))⁻¹ := by norm_num
    rw [h81, Real.log_inv, Real.log_pow]
    push_cast
    ring
  have hpos : 0 < twoStepEffMass (powerLawEvenCorr 0) (powerLawEvenCorr 1) := by
    rw [hm]
    have h3 : (0 : ℝ) < Real.log 3 := Real.log_pos (by norm_num)
    linarith
  exact ⟨h0, h1, hm, hpos⟩

private theorem powerLawEvenCorr_mass_vanishes :
    ∀ ε : ℝ, 0 < ε → ∃ m : ℕ, twoStepEffMass (powerLawEvenCorr m) (powerLawEvenCorr (m + 1)) < ε := by
  intro ε hε
  obtain ⟨N, hN⟩ := exists_nat_gt (4 / ε)
  refine ⟨N, ?_⟩
  unfold twoStepEffMass powerLawEvenCorr
  have hbase_pos : (0 : ℝ) < 1 + 2 * (N : ℝ) := by positivity
  have hnext_pos : (0 : ℝ) < 1 + 2 * ((N + 1 : ℕ) : ℝ) := by positivity
  have hrat :
      (((1 + 2 * ((N + 1 : ℕ) : ℝ)) ^ 4)⁻¹) / (((1 + 2 * (N : ℝ)) ^ 4)⁻¹) =
      (((1 + 2 * ((N + 1 : ℕ) : ℝ)) / (1 + 2 * (N : ℝ))) ^ 4)⁻¹ := by
    field_simp [ne_of_gt hbase_pos, ne_of_gt hnext_pos]
  rw [hrat, Real.log_inv, Real.log_pow]
  have hfrac_pos : (0 : ℝ) < (1 + 2 * ((N + 1 : ℕ) : ℝ)) / (1 + 2 * (N : ℝ)) :=
    div_pos hnext_pos hbase_pos
  have hlog_ub :
      Real.log ((1 + 2 * ((N + 1 : ℕ) : ℝ)) / (1 + 2 * (N : ℝ))) ≤
        (1 + 2 * ((N + 1 : ℕ) : ℝ)) / (1 + 2 * (N : ℝ)) - 1 :=
    Real.log_le_sub_one_of_pos hfrac_pos
  have hdiff :
      (1 + 2 * ((N + 1 : ℕ) : ℝ)) / (1 + 2 * (N : ℝ)) - 1 = 2 / (1 + 2 * (N : ℝ)) := by
    push_cast
    field_simp [ne_of_gt hbase_pos]
    ring
  have hstep_lt : 4 / (1 + 2 * (N : ℝ)) < ε := by
    have h1 : 4 / ε < (N : ℝ) := hN
    have h2 : 4 < (N : ℝ) * ε := (div_lt_iff₀ hε).mp h1
    have h3 : 4 < ε * (1 + 2 * (N : ℝ)) := by nlinarith
    exact (div_lt_iff₀ hbase_pos).mpr (by linarith)
  rw [hdiff] at hlog_ub
  have hcast4 : ((4 : ℕ) : ℝ) = 4 := by norm_num
  have h4eq : 2 * (2 / (1 + 2 * (N : ℝ))) = 4 / (1 + 2 * (N : ℝ)) := by ring
  rw [hcast4]
  linarith

private theorem finite_slice_contraction_margin_vanishes :
    ∀ c0 v0 ε : ℝ, 0 < c0 → 0 < v0 → 0 < ε →
      ∃ N : ℕ, 0 < N ∧ 1 - ε < 1 - v0 / (2 * (N : ℝ) * c0) := by
  intro c0 v0 ε hc0 hv0 hε
  obtain ⟨N0, hN0⟩ := exists_nat_gt (v0 / (2 * c0 * ε))
  refine ⟨N0 + 1, Nat.succ_pos N0, ?_⟩
  have hden_pos : 0 < 2 * ((N0 + 1 : ℕ) : ℝ) * c0 := by positivity
  have h2ce_pos : 0 < 2 * c0 * ε := by positivity
  have hlt1 : v0 / (2 * c0 * ε) < ((N0 + 1 : ℕ) : ℝ) := by
    have : (N0 : ℝ) < ((N0 + 1 : ℕ) : ℝ) := by push_cast; linarith
    linarith
  have hlt2 : v0 < 2 * ((N0 + 1 : ℕ) : ℝ) * c0 * ε := by
    have hmul := (div_lt_iff₀ h2ce_pos).mp hlt1
    linarith
  have hlt3 : v0 / (2 * ((N0 + 1 : ℕ) : ℝ) * c0) < ε := (div_lt_iff₀ hden_pos).mpr (by linarith)
  linarith

/-- **Headline Theorem 3:** Explicit finite-slice and continuum scope boundary:
    (1) The reflection-positive even-lag power-law correlator `C_pl_even(m) = (1 + 2m)^(-4)` has
        strictly positive short-distance two-step effective mass `m_eff^(2)(0) = 2 log 3 > 0`,
        yet `inf_m m_eff^(2)(m) = 0` (so finite-lag `m_eff^(2) > 0` does not prove a continuum
        asymptotic mass gap);
    (2) The finite-slice Cauchy-Schwarz zero-momentum contraction bound
        `1 - v_0 / (2 N_sp c_0)` approaches `1` as `N_sp -> infinity` (vanishing thermodynamic
        margin at fixed `N_sp`-independent variance `v_0`);
    (3) For EVERY finite `n` and EVERY real single-step matrix `A : Fin n -> Fin n -> R`
        (even indefinite `A`), the paired two-slice Gram operator `A^T A` is unconditionally PSD. -/
theorem thm_tdtp_finite_slice_and_continuum_scope_boundary :
    (powerLawEvenCorr 0 = 1 ∧
     powerLawEvenCorr 1 = 1 / 81 ∧
     twoStepEffMass (powerLawEvenCorr 0) (powerLawEvenCorr 1) = 2 * Real.log 3 ∧
     0 < twoStepEffMass (powerLawEvenCorr 0) (powerLawEvenCorr 1) ∧
     (∀ ε : ℝ, 0 < ε → ∃ m : ℕ,
       twoStepEffMass (powerLawEvenCorr m) (powerLawEvenCorr (m + 1)) < ε)) ∧
    (∀ c0 v0 ε : ℝ, 0 < c0 → 0 < v0 → 0 < ε →
      ∃ N : ℕ, 0 < N ∧ 1 - ε < 1 - v0 / (2 * (N : ℝ) * c0)) ∧
    (∀ (n : ℕ) (A : Fin n → Fin n → ℝ),
      IsPsd (fun i j => ∑ m : Fin n, A m i * A m j)) := by
  exact ⟨⟨powerLawEvenCorr_zero_step_mass.1,
          powerLawEvenCorr_zero_step_mass.2.1,
          powerLawEvenCorr_zero_step_mass.2.2.1,
          powerLawEvenCorr_zero_step_mass.2.2.2,
          powerLawEvenCorr_mass_vanishes⟩,
         finite_slice_contraction_margin_vanishes,
         fun n A => real_gram_ata_psd A⟩

end TwoSliceD4TransferPositivityAndRefutoFlagships
end Vibe
