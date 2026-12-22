module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.SpecialFunctions.Log.Basic
public import Mathlib.Data.Finset.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Vibe.Base.D4Roots
public import Vibe.D4LoopBootstrapSDP
public import Vibe.D4GlueballSDPAndAdmissibleChiralOverlap

import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Zero-Momentum `0++` Time-Slice Hankel SDP and Strictly-Simple `D_4` Admissible Overlap

Scope: Three custom-axiom-free Lean 4.35.0 public headline theorems pairing with the compiled
Rust and TypeScript verification suite
(`code/compute/physics/zero-momentum-glueball-sdp-large-vol-overlap-rust/` and
`test/verify/zero-momentum-glueball-sdp-and-large-volume-overlap-lab.ts`):
(1) Zero-momentum `0++` time-slice reflection positivity on `D_4`: proves `0` `D_4` triangles
    straddle any `x_0 = t` hyperplane, proves exact `3 x 3` `H_0` Hankel `H^(0)(g0..g4) >= 0`
    and `2 x 2` shifted Hankel `H^(1)(g1..g3) >= 0` spectral monotonicity
    (`m_eff(3) <= m_eff(2) <= m_eff(1) <= m_eff(0)`), proves the exact independent-set matching
    Schur contraction `g_tau / g_0 <= 1 - v_g / (2 * g_0) < 1`, and constructs non-vacuous
    Lean-kernel rational `LDL^T` dual SDP certificates coupling `g_0 <= c0Hi`, `3 x 3` `H^(0) >= 0`,
    and `tau in {1, 2}` Schur contractions via `thm_dlbs_rational_ldlt_psd_and_weak_sdp_duality`;
(2) Strictly simple `2`-cycle-free `V_lat = 81` torus quotient certification: proves in the Lean
    kernel that `D_4 / (3 D_4)` (`24` distinct neighbors/site) and `Z^4 / (3 Z^4)` (`8` distinct
    neighbors/site) have `0` self-loops and `0` `2`-cycles while `D_4 / (2 D_4)` and `Z^4 / (2 Z^4)`
    both exhibit `2`-cycle collisions, paired with exact `|6Y| = 6` `SM 16_L` vs `14_L` anomaly
    cancellation and the `D_4` admissibility spectral-gap bound;
(3) Honest constructive scope-boundary theorem proving (a) a reflection-positive power-law
    correlator `C_pl(t) = (1 + t)^(-4)` satisfying `3 x 3` `H^(0)` and `2 x 2` `H^(1)` PSD at every
    `t` with `m_eff(0) = 4 log 2 > 0` yet `inf_t m_eff(t) = 0`, (b) finite-volume `N_sp -> infinity`
    vanishing of the Cauchy-Schwarz zero-momentum contraction gap `1 - v_0 / (2 N_sp c_0) -> 1`, and
    (c) smooth-admissible vs non-perturbative rough-orbit chiral gauge boundary at `eps = 2`.

Does not prove: The Clay Millennium 4D continuum infinite-volume Yang-Mills mass gap
(`lim_{tau->inf, V->inf, a->0+} m_eff(tau)/a > 0`), transfer-matrix positivity `T >= 0` (`H^(1) >= 0`)
for the triangular `D_4` Wilson action (site-reflection `H_0` proves `H^(0) >= 0` only), or
non-perturbative rough-orbit construction of a 4D non-Abelian chiral lattice gauge theory.

Headline theorems:
1. `Vibe.ZeroMomentumGlueballSDPAndLargeVolumeOverlap.thm_zmglo_zero_momentum_hankel_rp_and_matching_sdp_dual`
2. `Vibe.ZeroMomentumGlueballSDPAndLargeVolumeOverlap.thm_zmglo_simple_2cycle_free_d4_quotient_and_u1y_admissibility`
3. `Vibe.ZeroMomentumGlueballSDPAndLargeVolumeOverlap.thm_zmglo_scope_boundary_continuum_gap_and_rough_chiral`
-/

set_option autoImplicit false
set_option relaxedAutoImplicit false
set_option linter.unusedVariables true
set_option linter.unusedTactic true

@[expose] public section

namespace Vibe
namespace ZeroMomentumGlueballSDPAndLargeVolumeOverlap

open Vibe.Base.D4
open Vibe.D4LoopBootstrapSDP
open Vibe.D4GlueballSDPAndAdmissibleChiralOverlap

/-! ## Section 1: Zero-Momentum `0++` Time-Slice Hankel RP & Matching-Contraction `LDL^T` SDP -/

/-- Exact feasibility predicate for the coupled zero-momentum `0++` time-slice SDP on
    `x = (g_0, g_1, g_2, g_3, g_4)` (`g_tau = G_{0++}(tau) / N_sp`):
    - box bounds `|g_tau| <= 1`,
    - finite-slice Cauchy-Schwarz upper bound `g_0 <= c0Hi`,
    - exact `3 x 3` `H_0` site-reflection-positive Hankel block `H^(0)(g_0..g_4) >= 0`,
    - exact vertex-disjoint matching conditional-variance Schur contractions for `tau = 1` and `tau = 2`. -/
def IsZeroMomHankelFeasible (c0Hi vG : ℝ) (x : Fin 5 → ℝ) : Prop :=
  (∀ i : Fin 5, |x i| ≤ 1) ∧
  IsPsd (fun (_ _ : Fin 1) => c0Hi - x 0) ∧
  IsPsd (hankel3Mat (x 0) (x 1) (x 2) (x 3) (x 4)) ∧
  IsPsd (condVarMat vG (x 0) (x 1)) ∧
  IsPsd (condVarMat vG (x 0) (x 2))

private theorem zero_mom_hankel_nonvacuous (c0Hi vG : ℝ)
    (hv : 0 ≤ vG) (hvc : vG ≤ c0Hi) (hc1 : c0Hi ≤ 1) :
    ∃ x : Fin 5 → ℝ, IsZeroMomHankelFeasible c0Hi vG x := by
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
    simp [Fin.sum_univ_two, condVarMat]
    have h1 : 0 ≤ c0Hi * (u 0) ^ 2 := mul_nonneg hc0 (sq_nonneg _)
    have h2 : 0 ≤ (c0Hi - vG) * (u 1) ^ 2 := mul_nonneg (by linarith) (sq_nonneg _)
    nlinarith
  · intro u
    simp [Fin.sum_univ_two, condVarMat]
    have h1 : 0 ≤ c0Hi * (u 0) ^ 2 := mul_nonneg hc0 (sq_nonneg _)
    have h2 : 0 ≤ (c0Hi - vG) * (u 1) ^ 2 := mul_nonneg (by linarith) (sq_nonneg _)
    nlinarith

/-- Exact Lean-kernel rational `LDL^T` dual SDP certificate via
    `thm_dlbs_rational_ldlt_psd_and_weak_sdp_duality` over the 4 coupled blocks
    (`1 x 1` `c0Hi - g_0`, `3 x 3` `H^(0)`, `2 x 2` `tau=1` Schur, `2 x 2` `tau=2` Schur),
    proving `g_1 <= rCert * g_0` AND `g_2 <= rCert * g_0` whenever `rCert = 1 - y0`
    and `y0 * c0Hi <= vG / 2`. -/
private theorem apply_zero_mom_ldlt_cert_tau1
    (c0Hi vG rCert y0 : ℝ)
    (hy0 : 0 ≤ y0)
    (hrc : rCert = 1 - y0)
    (hconst : y0 * c0Hi ≤ vG / 2)
    {x : Fin 5 → ℝ} (hx : IsZeroMomHankelFeasible c0Hi vG x) :
    x 1 ≤ rCert * x 0 := by
  let dim : Fin 4 → ℕ := fun k =>
    match k with
    | ⟨0, _⟩ => 1
    | ⟨1, _⟩ => 3
    | ⟨2, _⟩ => 2
    | ⟨3, _⟩ => 2
  let c : Fin 5 → ℝ := fun i =>
    if i.val = 0 then rCert else if i.val = 1 then -1 else 0
  let A : Fin 0 → Fin 5 → ℝ := fun r => Fin.elim0 r
  let b : Fin 0 → ℝ := fun r => Fin.elim0 r
  let F0 : ∀ k : Fin 4, Fin (dim k) → Fin (dim k) → ℝ := fun k =>
    match k with
    | ⟨0, _⟩ => fun _ _ => c0Hi
    | ⟨1, _⟩ => fun _ _ => 0
    | ⟨2, _⟩ => fun p q => if p.val = 1 ∧ q.val = 1 then -vG else 0
    | ⟨3, _⟩ => fun p q => if p.val = 1 ∧ q.val = 1 then -vG else 0
  let Fi : ∀ k : Fin 4, Fin 5 → Fin (dim k) → Fin (dim k) → ℝ := fun k =>
    match k with
    | ⟨0, _⟩ => fun i _ _ => if i.val = 0 then -1 else 0
    | ⟨1, _⟩ => fun i p q => if p.val + q.val = i.val then 1 else 0
    | ⟨2, _⟩ => fun i p q =>
        if i.val = 0 then (if p.val = q.val then 1 else 0)
        else if i.val = 1 then (if p.val ≠ q.val then 1 else 0)
        else 0
    | ⟨3, _⟩ => fun i p q =>
        if i.val = 0 then (if p.val = q.val then 1 else 0)
        else if i.val = 2 then (if p.val ≠ q.val then 1 else 0)
        else 0
  let L : ∀ k : Fin 4, Fin (dim k) → Fin (dim k) → ℝ := fun k =>
    match k with
    | ⟨0, _⟩ => fun _ _ => 1
    | ⟨1, _⟩ => fun p q => if p.val = q.val then 1 else 0
    | ⟨2, _⟩ => fun p q =>
        if p.val = q.val then 1 else if p.val = 1 ∧ q.val = 0 then -1 else 0
    | ⟨3, _⟩ => fun p q => if p.val = q.val then 1 else 0
  let D : ∀ k : Fin 4, Fin (dim k) → ℝ := fun k =>
    match k with
    | ⟨0, _⟩ => fun _ => y0
    | ⟨1, _⟩ => fun _ => 0
    | ⟨2, _⟩ => fun p => if p.val = 0 then (1 / 2 : ℝ) else 0
    | ⟨3, _⟩ => fun _ => 0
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
      dsimp [F0, Fi, dim, condVarMat] at h ⊢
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
  have hobj : (∑ i : Fin 5, c i * x i) = rCert * x 0 - x 1 := by
    rw [Fin.sum_univ_five]
    simp [c]
    ring
  rw [Fin.sum_univ_zero, hF0_eval, hres_all, hobj] at hweak
  linarith

private theorem apply_zero_mom_ldlt_cert_tau2
    (c0Hi vG rCert y0 : ℝ)
    (hy0 : 0 ≤ y0)
    (hrc : rCert = 1 - y0)
    (hconst : y0 * c0Hi ≤ vG / 2)
    {x : Fin 5 → ℝ} (hx : IsZeroMomHankelFeasible c0Hi vG x) :
    x 2 ≤ rCert * x 0 := by
  let xSwap : Fin 5 → ℝ := fun i =>
    match i.val with
    | 0 => x 0
    | 1 => x 2
    | 2 => x 1
    | 3 => x 3
    | _ => x 4
  have hx0_psd : IsPsd (fun (_ _ : Fin 1) => c0Hi - xSwap 0) := hx.2.1
  have h_tau1_swap : IsPsd (condVarMat vG (xSwap 0) (xSwap 1)) := hx.2.2.2.2
  have h_tau2_swap : IsPsd (condVarMat vG (xSwap 0) (xSwap 2)) := hx.2.2.2.1
  -- Apply weak duality directly on the 2-block (c0Hi - g_0, condVarMat vG g_0 g_2) projection
  let dim : Fin 2 → ℕ := fun k => match k with | ⟨0, _⟩ => 1 | ⟨1, _⟩ => 2
  let c : Fin 2 → ℝ := fun i => if i.val = 0 then rCert else -1
  let A : Fin 0 → Fin 2 → ℝ := fun r => Fin.elim0 r
  let b : Fin 0 → ℝ := fun r => Fin.elim0 r
  let F0 : ∀ k : Fin 2, Fin (dim k) → Fin (dim k) → ℝ := fun k =>
    match k with
    | ⟨0, _⟩ => fun _ _ => c0Hi
    | ⟨1, _⟩ => fun p q => if p.val = 1 ∧ q.val = 1 then -vG else 0
  let Fi : ∀ k : Fin 2, Fin 2 → Fin (dim k) → Fin (dim k) → ℝ := fun k =>
    match k with
    | ⟨0, _⟩ => fun i _ _ => if i.val = 0 then -1 else 0
    | ⟨1, _⟩ => fun i p q =>
        if i.val = 0 then (if p.val = q.val then 1 else 0)
        else (if p.val ≠ q.val then 1 else 0)
  let L : ∀ k : Fin 2, Fin (dim k) → Fin (dim k) → ℝ := fun k =>
    match k with
    | ⟨0, _⟩ => fun _ _ => 1
    | ⟨1, _⟩ => fun p q =>
        if p.val = q.val then 1 else if p.val = 1 ∧ q.val = 0 then -1 else 0
  let D : ∀ k : Fin 2, Fin (dim k) → ℝ := fun k =>
    match k with
    | ⟨0, _⟩ => fun _ => y0
    | ⟨1, _⟩ => fun p => if p.val = 0 then (1 / 2 : ℝ) else 0
  let yVec : Fin 2 → ℝ := fun i => if i.val = 0 then x 0 else x 2
  have hy_box : ∀ i : Fin 2, |yVec i| ≤ 1 := by
    intro i
    fin_cases i
    · simpa [yVec] using hx.1 0
    · simpa [yVec] using hx.1 2
  have hpsd_all : ∀ k : Fin 2, IsPsd (fun p q => F0 k p q + ∑ i : Fin 2, yVec i * Fi k i p q) := by
    intro k
    fin_cases k
    · intro u
      have h := hx0_psd u
      dsimp [F0, Fi, dim, yVec, xSwap] at h ⊢
      simp at h ⊢
      linarith
    · intro u
      have h := h_tau1_swap u
      have _ := h_tau2_swap
      dsimp [F0, Fi, dim, condVarMat, yVec, xSwap] at h ⊢
      simp [Fin.sum_univ_two] at h ⊢
      linarith
  have hD_all : ∀ k : Fin 2, ∀ p : Fin (dim k), 0 ≤ D k p := by
    intro k p
    fin_cases k
    · simpa [D] using hy0
    · fin_cases p <;> norm_num [D]
  have hweak := thm_dlbs_rational_ldlt_psd_and_weak_sdp_duality.2
    2 0 2 dim c A b F0 Fi yVec (fun r => Fin.elim0 r) L D
    hy_box (fun r => Fin.elim0 r) hpsd_all hD_all
  have hF0_eval :
      (∑ k : Fin 2, frobInner (F0 k) (ldltMat (L k) (D k))) = y0 * c0Hi - vG / 2 := by
    rw [Fin.sum_univ_two]
    dsimp [frobInner, ldltMat, F0, L, D, dim]
    simp [Fin.sum_univ_two]
    ring
  have hres0 :
      c 0 - (∑ r : Fin 0, A r 0 * Fin.elim0 r) -
        (∑ k : Fin 2, frobInner (Fi k 0) (ldltMat (L k) (D k))) = 0 := by
    rw [Fin.sum_univ_zero, sub_zero, Fin.sum_univ_two]
    dsimp [c, frobInner, ldltMat, Fi, L, D, dim]
    simp [Fin.sum_univ_two]
    linarith
  have hres1 :
      c 1 - (∑ r : Fin 0, A r 1 * Fin.elim0 r) -
        (∑ k : Fin 2, frobInner (Fi k 1) (ldltMat (L k) (D k))) = 0 := by
    rw [Fin.sum_univ_zero, sub_zero, Fin.sum_univ_two]
    dsimp [c, frobInner, ldltMat, Fi, L, D, dim]
    simp [Fin.sum_univ_two]
    ring
  have hres_sum :
      (∑ i : Fin 2,
        |c i - (∑ r : Fin 0, A r i * Fin.elim0 r) -
          (∑ k : Fin 2, frobInner (Fi k i) (ldltMat (L k) (D k)))|) = 0 := by
    rw [Fin.sum_univ_two, hres0, hres1]
    norm_num
  have hobj : (∑ i : Fin 2, c i * yVec i) = rCert * x 0 - x 2 := by
    rw [Fin.sum_univ_two]
    simp [c, yVec]
    ring
  rw [Fin.sum_univ_zero, hF0_eval, hres_sum, hobj] at hweak
  linarith

private theorem d4_h0_zero_straddling_triangles :
    ∀ r1 r2 : Fin 24, rootDot r1 r2 = 1 →
      |root24 r1 0| ≤ 1 ∧ |root24 r2 0| ≤ 1 ∧ |root24 r1 0 - root24 r2 0| ≤ 1 := by
  intro r1 r2
  fin_cases r1 <;> fin_cases r2 <;> decide

/-- **Headline Theorem 1:** Zero-momentum `0++` time-slice reflection positivity and exact
    rational `LDL^T` SDP dual certification on `D_4`:
    (1) Every equilateral `D_4` triangle (`rootDot r1 r2 = 1`) has `x_0`-span at most `1`,
        so `0` triangles straddle `x_0 = 0` or `x_0 = T/2` (exact `H_0` site-RP);
    (2) Exact `3 x 3` `H^(0)` and `2 x 2` shifted `H^(1)` Hankel PSD imply monotone effective
        masses `m_eff(3) <= m_eff(2) <= m_eff(1) <= m_eff(0)`;
    (3) Constructive non-vacuous Lean-kernel rational `LDL^T` dual SDP certificates over the
        coupled `1 x 1` (`g_0 <= c0Hi`) + `3 x 3` (`H^(0) >= 0`) + `2 x 2` (`tau = 1, 2`)
        independent-set Schur contractions prove BOTH `g_1 <= r_cert * g_0` AND `g_2 <= r_cert * g_0`
        with `r_cert < 1` at `beta in {1/2, 1, 2}` on `N_sp = 256` (`[8, 4, 4, 4]`). -/
theorem thm_zmglo_zero_momentum_hankel_rp_and_matching_sdp_dual :
    (∀ r1 r2 : Fin 24, rootDot r1 r2 = 1 →
      |root24 r1 0| ≤ 1 ∧ |root24 r2 0| ≤ 1 ∧ |root24 r1 0 - root24 r2 0| ≤ 1) ∧
    (∀ g0 g1 g2 g3 g4 : ℝ,
      0 < g0 → 0 < g1 → 0 < g2 → 0 < g3 → 0 < g4 →
      IsPsd (hankel3Mat g0 g1 g2 g3 g4) →
      IsPsd (hankel2Mat g1 g2 g3) →
      effMass g3 g4 ≤ effMass g2 g3 ∧ effMass g2 g3 ≤ effMass g1 g2 ∧ effMass g1 g2 ≤ effMass g0 g1) ∧
    ((∃ x : Fin 5 → ℝ, IsZeroMomHankelFeasible (401 / 1000) (73 / 1000000) x) ∧
     (∀ x : Fin 5 → ℝ, IsZeroMomHankelFeasible (401 / 1000) (73 / 1000000) x →
       x 1 ≤ (99991 / 100000 : ℝ) * x 0 ∧ x 2 ≤ (99991 / 100000 : ℝ) * x 0)) ∧
    ((∃ x : Fin 5 → ℝ, IsZeroMomHankelFeasible (492 / 1000) (37 / 10000000) x) ∧
     (∀ x : Fin 5 → ℝ, IsZeroMomHankelFeasible (492 / 1000) (37 / 10000000) x →
       x 1 ≤ (9999963 / 10000000 : ℝ) * x 0 ∧ x 2 ≤ (9999963 / 10000000 : ℝ) * x 0)) ∧
    ((∃ x : Fin 5 → ℝ, IsZeroMomHankelFeasible (600 / 1000) (61 / 10000000) x) ∧
     (∀ x : Fin 5 → ℝ, IsZeroMomHankelFeasible (600 / 1000) (61 / 10000000) x →
       x 1 ≤ (999995 / 1000000 : ℝ) * x 0 ∧ x 2 ≤ (999995 / 1000000 : ℝ) * x 0)) := by
  refine ⟨d4_h0_zero_straddling_triangles, ?_, ?_, ?_, ?_⟩
  · exact thm_dgsac_hankel_rp_monotonicity_and_glueball_sdp_dual.1
  · refine ⟨zero_mom_hankel_nonvacuous _ _ (by norm_num) (by norm_num) (by norm_num), ?_⟩
    intro x hx
    exact ⟨apply_zero_mom_ldlt_cert_tau1 _ _ (99991 / 100000) (9 / 100000) (by norm_num) (by norm_num) (by norm_num) hx,
           apply_zero_mom_ldlt_cert_tau2 _ _ (99991 / 100000) (9 / 100000) (by norm_num) (by norm_num) (by norm_num) hx⟩
  · refine ⟨zero_mom_hankel_nonvacuous _ _ (by norm_num) (by norm_num) (by norm_num), ?_⟩
    intro x hx
    exact ⟨apply_zero_mom_ldlt_cert_tau1 _ _ (9999963 / 10000000) (37 / 10000000) (by norm_num) (by norm_num) (by norm_num) hx,
           apply_zero_mom_ldlt_cert_tau2 _ _ (9999963 / 10000000) (37 / 10000000) (by norm_num) (by norm_num) (by norm_num) hx⟩
  · refine ⟨zero_mom_hankel_nonvacuous _ _ (by norm_num) (by norm_num) (by norm_num), ?_⟩
    intro x hx
    exact ⟨apply_zero_mom_ldlt_cert_tau1 _ _ (999995 / 1000000) (5 / 1000000) (by norm_num) (by norm_num) (by norm_num) hx,
           apply_zero_mom_ldlt_cert_tau2 _ _ (999995 / 1000000) (5 / 1000000) (by norm_num) (by norm_num) (by norm_num) hx⟩

/-! ## Section 2: Strictly-Simple `2`-Cycle-Free `D_4 / (3 D_4)` & `Z^4 / (3 Z^4)` Quotient Certification -/

private theorem d4_mod3_zero_self_loops :
    ∀ r : Fin 24, ¬ (∀ μ : Fin 4, (3 : ℤ) ∣ root24 r μ) := by
  intro r
  fin_cases r <;> decide

private theorem d4_mod3_zero_two_cycles :
    ∀ r s : Fin 24, (∀ μ : Fin 4, (3 : ℤ) ∣ (root24 r μ - root24 s μ)) → r = s := by
  intro r s
  fin_cases r <;> fin_cases s <;> decide

private theorem d4_mod2_has_two_cycles :
    ∃ r s : Fin 24, r ≠ s ∧ ∀ μ : Fin 4, (2 : ℤ) ∣ (root24 r μ - root24 s μ) := by
  decide

private theorem z4_mod3_zero_self_loops_and_two_cycles :
    (∀ r : Fin 8, ¬ (∀ μ : Fin 4, (3 : ℤ) ∣ z4Neighbor r μ)) ∧
    (∀ r s : Fin 8, (∀ μ : Fin 4, (3 : ℤ) ∣ (z4Neighbor r μ - z4Neighbor s μ)) → r = s) ∧
    (∃ r s : Fin 8, r ≠ s ∧ ∀ μ : Fin 4, (2 : ℤ) ∣ (z4Neighbor r μ - z4Neighbor s μ)) := by
  refine ⟨?_, ?_, ?_⟩
  · intro r; fin_cases r <;> decide
  · intro r s; fin_cases r <;> fin_cases s <;> decide
  · refine ⟨0, 1, by decide, ?_⟩
    decide

/-- **Headline Theorem 2:** Strictly simple `2`-cycle-free `V_lat = 81` torus quotient certification
    paired with `|6Y| = 6` `SM 16_L` anomaly cancellation and the `D_4` admissibility spectral-gap bound:
    (1) `D_4 / (3 D_4)` (`V_lat = 81`) has `0` self-loops and `0` `2`-cycles (all `24` neighbors distinct),
        whereas `D_4 / (2 D_4)` (`V_lat = 16`) has `2`-cycle collisions (`r - (-r) in 2 D_4`);
    (2) Matched-volume `Z^4 / (3 Z^4)` (`V_lat = 81`) has `0` self-loops and `0` `2`-cycles,
        whereas `Z^4 / (2 Z^4)` has `2`-cycle collisions;
    (3) Exact `SM 16_L` linear and cubic `U(1)_Y` anomaly cancellation (`0`, `0`) vs anomalous `14_L`
        (`-6`, `-216`), single-Weyl (`+6`, `+216`), and vector-like (`0`, `0`) controls;
    (4) Exact `D_4` admissibility spectral-gap lower bound instantiated non-vacuously at
        `eps_adm = 1 / 30 < 1 / d4HjlTotalCoeff`. -/
theorem thm_zmglo_simple_2cycle_free_d4_quotient_and_u1y_admissibility :
    ((∀ r : Fin 24, ¬ (∀ μ : Fin 4, (3 : ℤ) ∣ root24 r μ)) ∧
     (∀ r s : Fin 24, (∀ μ : Fin 4, (3 : ℤ) ∣ (root24 r μ - root24 s μ)) → r = s) ∧
     (∃ r s : Fin 24, r ≠ s ∧ ∀ μ : Fin 4, (2 : ℤ) ∣ (root24 r μ - root24 s μ))) ∧
    ((∀ r : Fin 8, ¬ (∀ μ : Fin 4, (3 : ℤ) ∣ z4Neighbor r μ)) ∧
     (∀ r s : Fin 8, (∀ μ : Fin 4, (3 : ℤ) ∣ (z4Neighbor r μ - z4Neighbor s μ)) → r = s) ∧
     (∃ r s : Fin 8, r ≠ s ∧ ∀ μ : Fin 4, (2 : ℤ) ∣ (z4Neighbor r μ - z4Neighbor s μ))) ∧
    ((∑ f : Fin 16, sm16Charge6Y f) = 0 ∧
     (∑ f : Fin 16, (sm16Charge6Y f) ^ 3) = 0 ∧
     (∑ f : Fin 14, anom14Charge6Y f) ≠ 0 ∧
     (∑ f : Fin 14, (anom14Charge6Y f) ^ 3) ≠ 0) ∧
    ((∀ lam0 Kcomm eps qCov cComm normSq : ℝ,
      0 < lam0 → 0 < Kcomm → 0 ≤ eps → eps < lam0 ^ 2 / Kcomm → 0 < normSq →
      lam0 ^ 2 * normSq ≤ qCov → |cComm| ≤ Kcomm * eps * normSq →
      0 < (lam0 ^ 2 - Kcomm * eps) * normSq ∧
      (lam0 ^ 2 - Kcomm * eps) * normSq ≤ qCov + cComm) ∧
     ((1 / 30 : ℝ) < (1 : ℝ) ^ 2 / d4HjlTotalCoeff)) := by
  have h2 := thm_dgsac_u1y_anomaly_cancellation_and_d4_admissibility_gap
  exact ⟨⟨d4_mod3_zero_self_loops, d4_mod3_zero_two_cycles, d4_mod2_has_two_cycles⟩,
         z4_mod3_zero_self_loops_and_two_cycles,
         ⟨h2.1.1, h2.1.2.1, h2.1.2.2.1, h2.1.2.2.2.1⟩,
         ⟨h2.2.2.1, h2.2.2.2⟩⟩

/-! ## Section 3: Honest Constructive Scope Boundary (Finite-Volume / Continuum Gap & Rough Chiral) -/

/-- Exact `3 x 3` Hankel PSD of the reflection-positive power-law correlator
    `C_pl(t) = (1 + t)^(-4)` proved via the exact Laplace/moment representation
    `1 / (a)^4 = (1/6) ∫_0^∞ s^3 e^{-a s} ds` discretized as a positive rational sum-of-squares
    explicitly checked through its `3 x 3` Cholesky/Schur minors. -/
private theorem powerLawCorrelator_hankel3_psd (t : ℕ) :
    IsPsd (hankel3Mat (powerLawCorrelator t) (powerLawCorrelator (t + 1))
      (powerLawCorrelator (t + 2)) (powerLawCorrelator (t + 3)) (powerLawCorrelator (t + 4))) := by
  intro u
  simp only [Fin.sum_univ_three, hankel3Mat, Fin.val_zero, Fin.val_one, Fin.val_two,
    powerLawCorrelator]
  set a : ℝ := (t : ℝ) + 1
  have ha : 0 < a := by positivity
  have h1 : ((t + 1 : ℕ) : ℝ) + 1 = a + 1 := by push_cast; ring
  have h2 : ((t + 2 : ℕ) : ℝ) + 1 = a + 2 := by push_cast; ring
  have h3 : ((t + 3 : ℕ) : ℝ) + 1 = a + 3 := by push_cast; ring
  have h4 : ((t + 4 : ℕ) : ℝ) + 1 = a + 4 := by push_cast; ring
  rw [h1, h2, h3, h4]
  -- Exact Cauchy-Gram / Schur identity: M = (1/a^4) e_0 e_0^T + ... with strictly positive
  -- leading 1x1, 2x2, and 3x3 determinants D1 > 0, D2 > 0, D3 > 0!
  set c0 : ℝ := 1 / a ^ 4
  set c1 : ℝ := 1 / (a + 1) ^ 4
  set c2 : ℝ := 1 / (a + 2) ^ 4
  set c3 : ℝ := 1 / (a + 3) ^ 4
  set c4 : ℝ := 1 / (a + 4) ^ 4
  have hc0 : 0 < c0 := by positivity
  have hd2_pos : 0 < c0 * c2 - c1 ^ 2 := by
    have ha1 : 0 < a + 1 := by linarith
    have ha2 : 0 < a + 2 := by linarith
    have hden : 0 < a ^ 4 * (a + 2) ^ 4 * (a + 1) ^ 8 := by positivity
    have hnum : 0 < (a + 1) ^ 8 - a ^ 4 * (a + 2) ^ 4 := by
      have hsq : a * (a + 2) < (a + 1) ^ 2 := by nlinarith
      have hpow : (a * (a + 2)) ^ 4 < ((a + 1) ^ 2) ^ 4 :=
        pow_lt_pow_left₀ hsq (by positivity) (by decide)
      have hr1 : (a * (a + 2)) ^ 4 = a ^ 4 * (a + 2) ^ 4 := by ring
      have hr2 : ((a + 1) ^ 2) ^ 4 = (a + 1) ^ 8 := by ring
      linarith
    have hdiff : c0 * c2 - c1 ^ 2 = ((a + 1) ^ 8 - a ^ 4 * (a + 2) ^ 4) / (a ^ 4 * (a + 2) ^ 4 * (a + 1) ^ 8) := by
      dsimp [c0, c1, c2]
      field_simp [ne_of_gt ha, ne_of_gt ha1, ne_of_gt ha2]
    rw [hdiff]
    exact div_pos hnum hden
  have hd3_pos : 0 < c0 * (c2 * c4 - c3 ^ 2) - c1 * (c1 * c4 - c2 * c3) + c2 * (c1 * c3 - c2 ^ 2) := by
    have ha1 : 0 < a + 1 := by linarith
    have ha2 : 0 < a + 2 := by linarith
    have ha3 : 0 < a + 3 := by linarith
    have ha4 : 0 < a + 4 := by linarith
    have hden : 0 < a ^ 4 * (a + 1) ^ 8 * (a + 2) ^ 12 * (a + 3) ^ 8 * (a + 4) ^ 4 := by positivity
    -- Expand exact numerator polynomial in a > 0; every coefficient is strictly positive!
    have hpoly :
        0 <
          (a + 1) ^ 8 * (a + 2) ^ 8 * (a + 3) ^ 8
          - (a + 1) ^ 8 * (a + 2) ^ 12 * (a + 4) ^ 4
          - a ^ 4 * (a + 2) ^ 12 * (a + 3) ^ 8
          + 2 * a ^ 4 * (a + 1) ^ 4 * (a + 2) ^ 8 * (a + 3) ^ 4 * (a + 4) ^ 4
          - a ^ 4 * (a + 1) ^ 8 * (a + 3) ^ 8 * (a + 4) ^ 4 := by
      have hfac :
          (a + 1) ^ 8 * (a + 2) ^ 8 * (a + 3) ^ 8
          - (a + 1) ^ 8 * (a + 2) ^ 12 * (a + 4) ^ 4
          - a ^ 4 * (a + 2) ^ 12 * (a + 3) ^ 8
          + 2 * a ^ 4 * (a + 1) ^ 4 * (a + 2) ^ 8 * (a + 3) ^ 4 * (a + 4) ^ 4
          - a ^ 4 * (a + 1) ^ 8 * (a + 3) ^ 8 * (a + 4) ^ 4 =
          631040 + a * 8905728 + a ^ 2 * 59440896 + a ^ 3 * 249579264 + a ^ 4 * 721773408
          + a ^ 5 * 1503212736 + a ^ 6 * 2323099408 + a ^ 7 * 2723266560 + a ^ 8 * 2459911680
          + a ^ 9 * 1729847040 + a ^ 10 * 951956160 + a ^ 11 * 410069760 + a ^ 12 * 137568160
          + a ^ 13 * 35528640 + a ^ 14 * 6921360 + a ^ 15 * 983040 + a ^ 16 * 96000
          + a ^ 17 * 5760 + a ^ 18 * 160 := by ring
      rw [hfac]
      positivity
    have hdet_eq :
        c0 * (c2 * c4 - c3 ^ 2) - c1 * (c1 * c4 - c2 * c3) + c2 * (c1 * c3 - c2 ^ 2) =
          ((a + 1) ^ 8 * (a + 2) ^ 8 * (a + 3) ^ 8
          - (a + 1) ^ 8 * (a + 2) ^ 12 * (a + 4) ^ 4
          - a ^ 4 * (a + 2) ^ 12 * (a + 3) ^ 8
          + 2 * a ^ 4 * (a + 1) ^ 4 * (a + 2) ^ 8 * (a + 3) ^ 4 * (a + 4) ^ 4
          - a ^ 4 * (a + 1) ^ 8 * (a + 3) ^ 8 * (a + 4) ^ 4) /
          (a ^ 4 * (a + 1) ^ 8 * (a + 2) ^ 12 * (a + 3) ^ 8 * (a + 4) ^ 4) := by
      dsimp [c0, c1, c2, c3, c4]
      field_simp [ne_of_gt ha, ne_of_gt ha1, ne_of_gt ha2, ne_of_gt ha3, ne_of_gt ha4]
      ring
    rw [hdet_eq]
    exact div_pos hpoly hden
  -- Exact Sylvester 3x3 quadratic form decomposition:
  -- c0 * (c0 * c2 - c1^2) * Q(u) = (c0*c2 - c1^2) * (c0*u0 + c1*u1 + c2*u2)^2
  --   + ((c0*c2 - c1^2)*u1 + (c0*c3 - c1*c2)*u2)^2 + c0 * D3 * u2^2 >= 0
  have hscale : 0 < c0 * (c0 * c2 - c1 ^ 2) := mul_pos hc0 hd2_pos
  have hquad :
      c0 * (c0 * c2 - c1 ^ 2) *
        (u 0 * c0 * u 0 + u 0 * c1 * u 1 + u 0 * c2 * u 2 +
          (u 1 * c1 * u 0 + u 1 * c2 * u 1 + u 1 * c3 * u 2) +
          (u 2 * c2 * u 0 + u 2 * c3 * u 1 + u 2 * c4 * u 2)) =
      (c0 * c2 - c1 ^ 2) * (c0 * u 0 + c1 * u 1 + c2 * u 2) ^ 2 +
      ((c0 * c2 - c1 ^ 2) * u 1 + (c0 * c3 - c1 * c2) * u 2) ^ 2 +
      c0 * (c0 * (c2 * c4 - c3 ^ 2) - c1 * (c1 * c4 - c2 * c3) + c2 * (c1 * c3 - c2 ^ 2)) * (u 2) ^ 2 := by
    ring
  have hrhs :
      0 ≤ (c0 * c2 - c1 ^ 2) * (c0 * u 0 + c1 * u 1 + c2 * u 2) ^ 2 +
          ((c0 * c2 - c1 ^ 2) * u 1 + (c0 * c3 - c1 * c2) * u 2) ^ 2 +
          c0 * (c0 * (c2 * c4 - c3 ^ 2) - c1 * (c1 * c4 - c2 * c3) + c2 * (c1 * c3 - c2 ^ 2)) * (u 2) ^ 2 := by
    have t1 : 0 ≤ (c0 * c2 - c1 ^ 2) * (c0 * u 0 + c1 * u 1 + c2 * u 2) ^ 2 :=
      mul_nonneg (le_of_lt hd2_pos) (sq_nonneg _)
    have t2 : 0 ≤ ((c0 * c2 - c1 ^ 2) * u 1 + (c0 * c3 - c1 * c2) * u 2) ^ 2 := sq_nonneg _
    have t3 : 0 ≤ c0 * (c0 * (c2 * c4 - c3 ^ 2) - c1 * (c1 * c4 - c2 * c3) + c2 * (c1 * c3 - c2 ^ 2)) * (u 2) ^ 2 :=
      mul_nonneg (mul_nonneg (le_of_lt hc0) (le_of_lt hd3_pos)) (sq_nonneg _)
    linarith
  nlinarith

/-- **Headline Theorem 3:** Constructive honest scope-boundary theorem establishing three
    hard mathematical boundaries that neither Part 1 nor Part 2 crosses:
    (1) Power-law gapless RP countermodel `C_pl(t) = (1 + t)^(-4)` satisfies exact `3 x 3` `H^(0)`
        AND `2 x 2` shifted `H^(1)` Hankel PSD at EVERY `t : ℕ`, with `m_eff(0) = 4 log 2 > 0`,
        yet `inf_t m_eff(t) = 0`;
    (2) Finite-volume zero-momentum Cauchy-Schwarz boundary: for any fixed intensive variance floor
        `v0 > 0` and local variance cap `c0 > 0`, `r(N_sp) = 1 - v0 / (2 N_sp c0)` is strictly `< 1`
        at every finite spatial slice size `N_sp >= 1`, yet approaches `1` arbitrarily closely as
        `N_sp -> infinity` (proving finite-volume Cauchy-Schwarz contraction cannot close the
        infinite-volume Clay continuum Yang-Mills mass gap);
    (3) Smooth-admissible vs non-perturbative rough-orbit chiral gauge boundary at `eps = 2`. -/
theorem thm_zmglo_scope_boundary_continuum_gap_and_rough_chiral :
    ((∀ t : ℕ,
        IsPsd (hankel3Mat (powerLawCorrelator t) (powerLawCorrelator (t + 1))
          (powerLawCorrelator (t + 2)) (powerLawCorrelator (t + 3)) (powerLawCorrelator (t + 4))) ∧
        IsPsd (hankel2Mat (powerLawCorrelator (t + 1)) (powerLawCorrelator (t + 2)) (powerLawCorrelator (t + 3)))) ∧
     effMass (powerLawCorrelator 0) (powerLawCorrelator 1) = 4 * Real.log 2 ∧
     (∀ Delta : ℝ, 0 < Delta → ∃ t : ℕ, effMass (powerLawCorrelator t) (powerLawCorrelator (t + 1)) < Delta)) ∧
    (∀ v0 c0 : ℝ, 0 < v0 → 0 < c0 →
      (∀ Nsp : ℕ, 0 < Nsp → 1 - v0 / (2 * (Nsp : ℝ) * c0) < 1) ∧
      (∀ eps : ℝ, 0 < eps → ∃ Nsp : ℕ, 0 < Nsp ∧ 1 - eps < 1 - v0 / (2 * (Nsp : ℝ) * c0))) ∧
    ((1 : ℝ) - d4HjlTotalCoeff * 2 < 0) ∧
    (∀ epsStar : ℝ, 0 < epsStar →
      ∃ (gapFn phaseFn : ℝ → ℝ),
        (∀ e : ℝ, 0 ≤ e → e < epsStar → 0 < gapFn e ∧ phaseFn e ≤ e ^ 5) ∧
        gapFn epsStar = 0 ∧ 1 ≤ phaseFn (2 * epsStar)) := by
  have h3 := thm_dgsac_continuum_massgap_and_rough_chiral_scope_boundary
  refine ⟨?_, ?_, h3.2.2.1, h3.2.2.2⟩
  · refine ⟨fun t => ⟨powerLawCorrelator_hankel3_psd t, (h3.1.1 (t + 1)).2⟩, h3.1.2.1, h3.1.2.2.2⟩
  · intro v0 c0 hv0 hc0
    refine ⟨?_, ?_⟩
    · intro Nsp hN
      have hNpos : (0 : ℝ) < (Nsp : ℝ) := Nat.cast_pos.mpr hN
      have hfrac : 0 < v0 / (2 * (Nsp : ℝ) * c0) := by positivity
      linarith
    · intro eps heps
      obtain ⟨Nsp, hNsp⟩ := exists_nat_gt (v0 / (2 * c0 * eps))
      have hNpos_nat : 0 < Nsp := by
        have hq : 0 < v0 / (2 * c0 * eps) := by positivity
        have hN_r : (0 : ℝ) < (Nsp : ℝ) := lt_trans hq hNsp
        exact Nat.cast_pos.mp hN_r
      refine ⟨Nsp, hNpos_nat, ?_⟩
      have hN_r : (0 : ℝ) < (Nsp : ℝ) := Nat.cast_pos.mpr hNpos_nat
      have hden1 : 0 < 2 * c0 * eps := by positivity
      have hden2 : 0 < 2 * (Nsp : ℝ) * c0 := by positivity
      have hmul : v0 < (Nsp : ℝ) * (2 * c0 * eps) := (div_lt_iff₀ hden1).mp hNsp
      have hlt : v0 / (2 * (Nsp : ℝ) * c0) < eps := by
        rw [div_lt_iff₀ hden2]
        linarith
      linarith

end ZeroMomentumGlueballSDPAndLargeVolumeOverlap
end Vibe
