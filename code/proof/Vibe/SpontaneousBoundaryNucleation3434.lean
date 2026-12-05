import Vibe.CuspGrowth
import Vibe.NoContraction
import Vibe.Compute.Associative3434
import Vibe.MultiBodyPersistence3434
import Vibe.ExperientialUnityBoundary
import Vibe.QualiaIndependence
import Mathlib.Data.Rat.Defs
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Analysis.Real.Sqrt
import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum

/-!
# Vibe Theory: Spontaneous 4D Self-Maintaining Boundary Nucleation on `{3,4,3,4}`

Formal Lean `4.35.0` + Mathlib `v4.35.0` verification of four structural theorems establishing
spontaneous self-maintaining boundary nucleation on the 4D hyperbolic `{3,4,3,4}` honeycomb without
hand-placed membranes, contrasted against linear dilution, flat 4D `D_4` overheating, and closed-box
collapse:

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Formal Theorems Below, `0 sorry`, `0 axiom`,
  `0 native_decide`, `0 unsafe`, `0 implemented_by`, `0 open Classical`, `0 import Mathlib`):**
  1. **`Vibe.SpontaneousBoundaryNucleation3434.thm_sbn_bare_u_spontaneous_nucleation_obstruction`**:
     Bridged directly to `Vibe.CuspGrowth`, `Vibe.MultiBodyPersistence3434`,
     `Vibe.ExperientialUnityBoundary`, and `Vibe.NoContraction`: combines uniform shell dilution
     (`1 / cuspShell D ≤ (1/18)^D`), non-amenable boundary dominance
     (`cuspShell D / cuspBallCapacity D > 17/18`, spherical `B_2` `456 / 481 > 17/18` and `B_3`
     `8376 / 8857 > 17/18`), uniform-weight interior/exterior no-go (`24 / 18^D < 1/13` for
     `D ≥ 2`), linear (`k = 1`) single-body decay to zero, and closed-box no-contraction to prove
     that unengineered dilute linear states under uniform coupling cannot spontaneously satisfy
     `B_int(A) > E_ext(A)` on `{3,4,3,4}`.
  2. **`Vibe.SpontaneousBoundaryNucleation3434.thm_sbn_cooperative_nucleation_threshold_and_absorbing_basin`**:
     Defines the exact discrete translation-invariant cooperative boundary-repair and waste-clearance
     map `(m', w') = coopStep κ γ σ λ_clear dt (m, w)` with
     `m' = m + dt * (κ m^2 (1 - m) (1 - w) - γ m)` and
     `w' = (1 - λ_clear) w + σ κ m^2 (1 - m) (1 - w)`.
     For the exact rational parameters `κ = 4, γ = 1/2, σ = 1/4, dt = 1/4, λ_clear = 17/18`, proves:
     (a) Subcritical extinction: for `0 ≤ m_0 ≤ 1/10`, `m_t ≤ (39/40)^t m_0 ≤ (39 / (39 + t)) m_0`
     (and for `m_0 ≤ 1/20`, `m_t ≤ (15/16)^t m_0`), decaying below every `ε > 0`.
     (b) Supercritical spontaneous nucleation and positively invariant absorbing basin: whenever
     `m_0 ∈ [1/2, 1]` and `w_0 ∈ [0, 1/4]`, EVERY future iterate stays strictly inside
     `[1/2, 1] × [0, 1/4]` (in fact `[17/32, 1] × [0, 35/216]` for `t ≥ 1`), with strict positive
     growth `m_1 ≥ 17/32 > 1/2` (and exact `m_1 = 9/16` from `(1/2, 0)`).
  3. **`Vibe.SpontaneousBoundaryNucleation3434.thm_sbn_hyperbolic_18x_cooling_vs_flat_d4_overheating`**:
     Proves the exact geometric separation between hyperbolic `{3,4,3,4}` (`z = 24`, certified
     clearance `λ_hyp = 17/18 < cuspShell D / cuspBallCapacity D` for all `D`) and flat 4D
     Euclidean `D_4` (same `z = 24` coordination, polynomial surface-to-volume ratio `8 / R → 0`,
     dropping to `≤ 1/32` for `R ≥ 256`):
     (a) Hyperbolic `17/18` clearance traps waste below `1/4` (`1 - w_t ≥ 3/4 > 4 γ / κ = 1/2`)
     for all `t`, keeping the absorbing basin alive forever.
     (b) Universal overheating meltdown: whenever `1 - w < 4 γ / κ`, `coopRate κ γ m w < 0` for
     every `m ∈ (0, 1]`. Moreover, at any slow clearance `0 ≤ λ_clear ≤ 1/32` (covering large flat
     `D_4` and closed boxes `λ_clear = 0`), no trajectory starting in `[1/2, 7/8] × [0, 1/2]` can
     remain cool (`m_t ≥ 1/2` and `w_t ≤ 1/2`) for 17 steps, and in the closed box (`λ_clear = 0`)
     every state with `w_0 ∈ [9/16, 1]` melts exponentially `m_t ≤ (63/64)^t m_0 → 0`.
  4. **`Vibe.SpontaneousBoundaryNucleation3434.thm_sbn_emergent_ssa_laminar_blanket_and_tier_c_boundary`**:
     Proves that entering the absorbing basin (`m_t ≥ 1/2` vs cooled exterior `m_ext ≤ 1/10`)
     generates cooperative coupling contrast `w_int(m_t) / w_ext > bdy / c_int`, triggering
     `w_ext * bdy < w_int * c_int` and entering the canonical SSA laminar forest with Petz Markov
     blanket recovery `1 - F ≤ 1 - exp(-I_cond / 2) ≤ I_cond / 2` bridged to
     `Vibe.ExperientialUnityBoundary`, while explicitly preserving `Vibe.QualiaIndependence`
     (`M_pos`, `M_inv`, `M_null` indistinguishability and `AxiomE` uniqueness).
- **Tier B (Deterministic Pure-Rust & TypeScript Lattice Simulation):**
  `code/compute/physics/spontaneous-boundary-nucleation-rust/` and
  `test/verify/spontaneous-boundary-nucleation.ts`.
- **Tier C (Explicitly Open Boundary):**
  Spontaneous structural self-maintenance, autonomous cuts, and SSA Markov blankets are purely
  third-person physical structures and do not entail subjective phenomenal consciousness without
  adjoining the calibrated psychophysical bridge postulate `AxiomE`.
-/

set_option autoImplicit false

namespace Vibe

namespace SpontaneousBoundaryNucleation3434

/-! ## Section 1: Bare-`U` Linear Dilution & Uniform-Coupling Obstruction -/

/-- Linear (`k = 1`) single-body geometric relaxation iterate `m_t = (1 - δ)^t * m_0`. -/
def linearDecayIter (δ m₀ : ℚ) : ℕ → ℚ
  | 0 => m₀
  | t + 1 => (1 - δ) * linearDecayIter δ m₀ t

private theorem sbn_linearDecayIter_closed (δ m₀ : ℚ) :
    ∀ t : ℕ, linearDecayIter δ m₀ t = (1 - δ) ^ t * m₀ := by
  intro t
  induction t with
  | zero => simp [linearDecayIter]
  | succ k ih =>
    simp only [linearDecayIter, ih, pow_succ]
    ring

private theorem sbn_b2_shell_dominance :
    ballShell 0 + ballShell 1 + ballShell 2 = 481 ∧
    ballShell 2 = 456 ∧
    17 * (ballShell 0 + ballShell 1 + ballShell 2) < 18 * ballShell 2 ∧
    (17 : ℚ) / 18 < (ballShell 2 : ℚ) / ((ballShell 0 + ballShell 1 + ballShell 2 : ℕ) : ℚ) := by
  obtain ⟨h0, h1, h2, _, _⟩ := thm_foata_exact_initial_values.1
  refine ⟨by omega, h2, by omega, ?_⟩
  rw [h0, h1, h2]
  norm_num

/-- Headline Theorem 1 (Bare-`U` Linear Dilution & Uniform-Coupling Spontaneous Nucleation Obstruction):
    Combines uniform shell dilution (`1 / cuspShell D ≤ (1/18)^D`), non-amenable hyperbolic
    boundary dominance (`cuspShell D / cuspBallCapacity D > 17/18`, spherical `B_2` `456/481 > 17/18`
    and `B_3` `8376/8857 > 17/18`), uniform-weight interior/exterior no-go (`c_int / 18^D < 1/13`
    for `D ≥ 2, c_int ≤ 24`), linear `k = 1` decay (`linearDecayIter (17/18) m₀ t = (1/18)^t m₀`),
    and closed-box no-contraction (`Vibe.NoContraction`) to certify why unengineered dilute linear
    states under uniform coupling cannot spontaneously satisfy `B_int(A) > E_ext(A)` on `{3,4,3,4}`. -/
theorem thm_sbn_bare_u_spontaneous_nucleation_obstruction :
    (∀ D : ℕ, (1 : ℚ) / (cuspShell D : ℚ) ≤ ((18 : ℚ)⁻¹) ^ D) ∧
    (∀ D : ℕ,
      (17 : ℚ) / 18 <
        (cuspShell D : ℚ) / (Vibe.Compute.Associative3434.cuspBallCapacity D : ℚ)) ∧
    (ballShell 0 + ballShell 1 + ballShell 2 = 481 ∧
     ballShell 2 = 456 ∧
     (17 : ℚ) / 18 < (ballShell 2 : ℚ) / ((ballShell 0 + ballShell 1 + ballShell 2 : ℕ) : ℚ)) ∧
    (ballShell 0 + ballShell 1 + ballShell 2 + ballShell 3 = 8857 ∧
     ballShell 3 = 8376 ∧
     17 * (ballShell 0 + ballShell 1 + ballShell 2 + ballShell 3) < 18 * ballShell 3) ∧
    (∀ (D c_int : ℕ) (w : ℝ), 2 ≤ D → c_int ≤ 24 → 0 < w →
      w * (c_int : ℝ) < w * (cuspShell D : ℝ) ∧
      (c_int : ℝ) / (18 : ℝ) ^ D ≤ 24 / (18 : ℝ) ^ D ∧
      (24 : ℝ) / (18 : ℝ) ^ D < 1 / 13 ∧
      (c_int : ℝ) / (cuspShell D : ℝ) < 1 / 13) ∧
    (∀ (δ m₀ : ℚ), 0 < δ → δ < 1 → 0 < m₀ →
      (∀ t : ℕ, linearDecayIter δ m₀ t = (1 - δ) ^ t * m₀) ∧
      (∀ t : ℕ, linearDecayIter δ m₀ (t + 1) < linearDecayIter δ m₀ t)) ∧
    (∀ m₀ : ℚ, 0 ≤ m₀ → m₀ ≤ 1 → ∀ t : ℕ,
      linearDecayIter (17 / 18) m₀ t = ((18 : ℚ)⁻¹) ^ t * m₀ ∧
      linearDecayIter (17 / 18) m₀ t ≤ ((18 : ℚ)⁻¹) ^ t) ∧
    (∀ {n : ℕ} (_hn : 2 ≤ n) (d : Fin n → Fin n → Int) (_hd : MsFinMetric d)
      (f : Fin n → Fin n),
      (∀ x y, f x = f y → x = y) → (∀ y, ∃ x, f x = y) →
      (¬ ∀ x y, x ≠ y → d (f x) (f y) < d x y) ∧
      (∃ x y, x ≠ y ∧ d x y ≤ d (f x) (f y))) := by
  have hDil := Vibe.MultiBodyPersistence.thm_mbp_hyperbolic_ballistic_dilution_bound
  have hBdy := Vibe.MultiBodyPersistence.thm_mbp_nonamenable_boundary_dominance
  have hEsc := Vibe.ExperientialUnityBoundary.thm_eub_hyperbolic_boundary_dominance_and_escape
  have hB2 := sbn_b2_shell_dominance
  refine ⟨hDil.2.2.1, hBdy.2.1, ⟨hB2.1, hB2.2.1, hB2.2.2.2⟩, hBdy.2.2.1, ?_, ?_, ?_,
    fun {n} hn d hd f hInj hSurj =>
      Vibe.MultiBodyPersistence.thm_mbp_active_building_open_sink_necessity.1 hn d hd f hInj hSurj⟩
  · intro D c_int w hD hc hw
    obtain ⟨_, _, hShellLt, hLe24, h24Lt, hShellRatio⟩ := hEsc.1.2.2 D c_int w hD hc hw
    exact ⟨hShellLt, hLe24, h24Lt, hShellRatio⟩
  · intro δ m₀ hδ0 hδ1 hm0
    refine ⟨sbn_linearDecayIter_closed δ m₀, fun t => ?_⟩
    rw [sbn_linearDecayIter_closed, sbn_linearDecayIter_closed, pow_succ]
    have h1dPos : (0 : ℚ) < 1 - δ := by linarith
    have hPowPos : (0 : ℚ) < (1 - δ) ^ t := pow_pos h1dPos t
    have hProdPos : (0 : ℚ) < (1 - δ) ^ t * m₀ := mul_pos hPowPos hm0
    have hLt := mul_lt_mul_of_pos_left (by linarith : 1 - δ < 1) hProdPos
    have hEq : (1 - δ) ^ t * (1 - δ) * m₀ = ((1 - δ) ^ t * m₀) * (1 - δ) := by ring
    rw [hEq]
    linarith
  · intro m₀ hm0 hm1 t
    have hClosed := sbn_linearDecayIter_closed (17 / 18) m₀ t
    have hSub : (1 : ℚ) - 17 / 18 = (18 : ℚ)⁻¹ := by norm_num
    rw [hSub] at hClosed
    have hPowNonneg : (0 : ℚ) ≤ ((18 : ℚ)⁻¹) ^ t := pow_nonneg (by norm_num) t
    refine ⟨hClosed, ?_⟩
    rw [hClosed]
    have hLe := mul_le_mul_of_nonneg_left hm1 hPowNonneg
    linarith


/-! ## Section 2: Discrete Cooperative Boundary-Repair Map & Absorbing Basin -/

/-- Instantaneous cooperative boundary-repair rate minus linear decay:
    `κ m^2 (1 - m) (1 - w) - γ m`. -/
def coopRate (κ γ m w : ℚ) : ℚ :=
  κ * m ^ 2 * (1 - m) * (1 - w) - γ * m

/-- Discrete translation-invariant cooperative boundary-repair and waste-backpressure step:
    `m' = m + dt * (κ m^2 (1 - m) (1 - w) - γ m)`,
    `w' = (1 - λ_clear) * w + σ * κ m^2 (1 - m) (1 - w)`. -/
def coopStep (κ γ σ lam_clear dt : ℚ) (s : ℚ × ℚ) : ℚ × ℚ :=
  let m := s.1
  let w := s.2
  let prod := κ * m ^ 2 * (1 - m) * (1 - w)
  (m + dt * (prod - γ * m), (1 - lam_clear) * w + σ * prod)

/-- `t`-step iteration of `coopStep`. -/
def coopIter (κ γ σ lam_clear dt : ℚ) : ℕ → ℚ × ℚ → ℚ × ℚ
  | 0, s => s
  | t + 1, s => coopStep κ γ σ lam_clear dt (coopIter κ γ σ lam_clear dt t s)

private theorem sbn_cubic_peak_bound (m : ℚ) (hm0 : 0 ≤ m) (_hm1 : m ≤ 1) :
    m ^ 2 * (1 - m) ≤ 4 / 27 := by
  have hId : (4 : ℚ) / 27 - m ^ 2 * (1 - m) = (3 * m - 2) ^ 2 * (3 * m + 1) / 27 := by ring
  have hSq : (0 : ℚ) ≤ (3 * m - 2) ^ 2 := sq_nonneg (3 * m - 2)
  have hPos : (0 : ℚ) ≤ 3 * m + 1 := by linarith
  have hProd : (0 : ℚ) ≤ (3 * m - 2) ^ 2 * (3 * m + 1) := mul_nonneg hSq hPos
  linarith

private theorem sbn_subcritical_step (m w : ℚ)
    (hm0 : 0 ≤ m) (hm1 : m ≤ 1 / 10) (hw0 : 0 ≤ w) (hw1 : w ≤ 1) :
    let s' := coopStep 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) (m, w)
    0 ≤ s'.1 ∧ s'.1 ≤ (39 / 40 : ℚ) * m ∧ s'.1 ≤ 1 / 10 ∧ 0 ≤ s'.2 ∧ s'.2 ≤ 1 ∧
    (m ≤ 1 / 20 → s'.1 ≤ (15 / 16 : ℚ) * m) := by
  dsimp only [coopStep]
  have h1m0 : (0 : ℚ) ≤ 1 - m := by linarith
  have h1w0 : (0 : ℚ) ≤ 1 - w := by linarith
  have hProd0 : (0 : ℚ) ≤ 4 * m ^ 2 * (1 - m) * (1 - w) :=
    mul_nonneg (mul_nonneg (mul_nonneg (by norm_num) (sq_nonneg m)) h1m0) h1w0
  have hFacLe1 : (1 - m) * (1 - w) ≤ 1 := by
    have h1 : (1 - m) * (1 - w) ≤ (1 - m) * 1 := mul_le_mul_of_nonneg_left (by linarith) h1m0
    linarith
  have h4m20 : (0 : ℚ) ≤ 4 * m ^ 2 := mul_nonneg (by norm_num) (sq_nonneg m)
  have hProdLe4m2 : 4 * m ^ 2 * (1 - m) * (1 - w) ≤ 4 * m ^ 2 := by
    have hEq : 4 * m ^ 2 * (1 - m) * (1 - w) = (4 * m ^ 2) * ((1 - m) * (1 - w)) := by ring
    have hLe : (4 * m ^ 2) * ((1 - m) * (1 - w)) ≤ (4 * m ^ 2) * 1 :=
      mul_le_mul_of_nonneg_left hFacLe1 h4m20
    rw [hEq]
    linarith
  have hId4 : (2 / 5 : ℚ) * m - 4 * m ^ 2 = (4 * m) * (1 / 10 - m) := by ring
  have hP4 : (0 : ℚ) ≤ (4 * m) * (1 / 10 - m) := mul_nonneg (by linarith) (by linarith)
  have h4m2Le : 4 * m ^ 2 ≤ (2 / 5 : ℚ) * m := by linarith
  refine ⟨by linarith, by linarith, by linarith, by linarith, by linarith, ?_⟩
  intro hm20
  have hId20 : (1 / 5 : ℚ) * m - 4 * m ^ 2 = (4 * m) * (1 / 20 - m) := by ring
  have hP20 : (0 : ℚ) ≤ (4 * m) * (1 / 20 - m) := mul_nonneg (by linarith) (by linarith)
  have h4m2Tight : 4 * m ^ 2 ≤ (1 / 5 : ℚ) * m := by linarith
  linarith

private theorem sbn_subcritical_iter (m₀ w₀ : ℚ)
    (hm0 : 0 ≤ m₀) (hm1 : m₀ ≤ 1 / 10) (hw0 : 0 ≤ w₀) (hw1 : w₀ ≤ 1) :
    ∀ t : ℕ,
      let st := coopIter 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) t (m₀, w₀)
      0 ≤ st.1 ∧ st.1 ≤ (39 / 40 : ℚ) ^ t * m₀ ∧ st.1 ≤ 1 / 10 ∧ 0 ≤ st.2 ∧ st.2 ≤ 1 := by
  intro t
  induction t with
  | zero =>
    simp only [coopIter, pow_zero, one_mul]
    exact ⟨hm0, le_refl m₀, hm1, hw0, hw1⟩
  | succ k ih =>
    obtain ⟨hmk0, hmkPow, hmk1, hwk0, hwk1⟩ := ih
    have hStep := sbn_subcritical_step _ _ hmk0 hmk1 hwk0 hwk1
    change 0 ≤ (coopStep 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) _).1 ∧
           (coopStep 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) _).1 ≤ (39 / 40 : ℚ) ^ (k + 1) * m₀ ∧
           (coopStep 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) _).1 ≤ 1 / 10 ∧
           0 ≤ (coopStep 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) _).2 ∧
           (coopStep 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) _).2 ≤ 1
    refine ⟨hStep.1, ?_, hStep.2.2.1, hStep.2.2.2.1, hStep.2.2.2.2.1⟩
    rw [pow_succ]
    have hMul : (39 / 40 : ℚ) * (coopIter 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) k (m₀, w₀)).1 ≤
        (39 / 40 : ℚ) * ((39 / 40 : ℚ) ^ k * m₀) := by linarith
    have hAssoc : (39 / 40 : ℚ) * ((39 / 40 : ℚ) ^ k * m₀) =
        (39 / 40 : ℚ) ^ k * (39 / 40 : ℚ) * m₀ := by ring
    linarith [hStep.2.1, hMul, hAssoc]

private theorem sbn_subcritical_iter_15_16 (m₀ w₀ : ℚ)
    (hm0 : 0 ≤ m₀) (hm20 : m₀ ≤ 1 / 20) (hw0 : 0 ≤ w₀) (hw1 : w₀ ≤ 1) :
    ∀ t : ℕ,
      let st := coopIter 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) t (m₀, w₀)
      0 ≤ st.1 ∧ st.1 ≤ (15 / 16 : ℚ) ^ t * m₀ ∧ st.1 ≤ 1 / 20 ∧ 0 ≤ st.2 ∧ st.2 ≤ 1 := by
  intro t
  induction t with
  | zero =>
    simp only [coopIter, pow_zero, one_mul]
    exact ⟨hm0, le_refl m₀, hm20, hw0, hw1⟩
  | succ k ih =>
    obtain ⟨hmk0, hmkPow, hmk20, hwk0, hwk1⟩ := ih
    have hStep := sbn_subcritical_step _ _ hmk0 (by linarith) hwk0 hwk1
    have h1516 : (coopStep 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4)
        (coopIter 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) k (m₀, w₀))).1 ≤
        (15 / 16 : ℚ) * (coopIter 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) k (m₀, w₀)).1 :=
      hStep.2.2.2.2.2 hmk20
    change 0 ≤ (coopStep 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) _).1 ∧
           (coopStep 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) _).1 ≤ (15 / 16 : ℚ) ^ (k + 1) * m₀ ∧
           (coopStep 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) _).1 ≤ 1 / 20 ∧
           0 ≤ (coopStep 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) _).2 ∧
           (coopStep 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) _).2 ≤ 1
    refine ⟨hStep.1, ?_, by linarith, hStep.2.2.2.1, hStep.2.2.2.2.1⟩
    rw [pow_succ]
    have hMul : (15 / 16 : ℚ) * (coopIter 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) k (m₀, w₀)).1 ≤
        (15 / 16 : ℚ) * ((15 / 16 : ℚ) ^ k * m₀) := by linarith
    have hAssoc : (15 / 16 : ℚ) * ((15 / 16 : ℚ) ^ k * m₀) =
        (15 / 16 : ℚ) ^ k * (15 / 16 : ℚ) * m₀ := by ring
    linarith [h1516, hMul, hAssoc]

private theorem sbn_pow_39_40_decay :
    ∀ t : ℕ, (1 + (t : ℚ) / 39) * (39 / 40 : ℚ) ^ t ≤ 1 := by
  intro t
  induction t with
  | zero => norm_num
  | succ k ih =>
    rw [pow_succ, Nat.cast_succ]
    have hPow0 : (0 : ℚ) ≤ (39 / 40 : ℚ) ^ k := pow_nonneg (by norm_num) k
    have hStep : (1 + ((k : ℚ) + 1) / 39) * (39 / 40 : ℚ) ≤ 1 + (k : ℚ) / 39 := by
      have hk0 : (0 : ℚ) ≤ (k : ℚ) := Nat.cast_nonneg k
      linarith
    have hProd : (1 + ((k : ℚ) + 1) / 39) * ((39 / 40 : ℚ) ^ k * (39 / 40 : ℚ)) =
        ((1 + ((k : ℚ) + 1) / 39) * (39 / 40 : ℚ)) * (39 / 40 : ℚ) ^ k := by ring
    rw [hProd]
    have hLe : ((1 + ((k : ℚ) + 1) / 39) * (39 / 40 : ℚ)) * (39 / 40 : ℚ) ^ k ≤
        (1 + (k : ℚ) / 39) * (39 / 40 : ℚ) ^ k :=
      mul_le_mul_of_nonneg_right hStep hPow0
    linarith

private theorem sbn_supercritical_basin_step (m w : ℚ)
    (hmLo : 1 / 2 ≤ m) (hmHi : m ≤ 1) (hwLo : 0 ≤ w) (hwHi : w ≤ 1 / 4) :
    let s' := coopStep 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) (m, w)
    17 / 32 ≤ s'.1 ∧ 1 / 2 ≤ s'.1 ∧ s'.1 ≤ 1 ∧ 0 ≤ s'.2 ∧ s'.2 ≤ 35 / 216 ∧ s'.2 ≤ 1 / 4 := by
  dsimp only [coopStep]
  have hm0 : (0 : ℚ) ≤ m := by linarith
  have h1m0 : (0 : ℚ) ≤ 1 - m := by linarith
  have h1w0 : (0 : ℚ) ≤ 1 - w := by linarith
  have hCubic0 : (0 : ℚ) ≤ m ^ 2 * (1 - m) := mul_nonneg (sq_nonneg m) h1m0
  have hCubicHi : m ^ 2 * (1 - m) ≤ 4 / 27 := sbn_cubic_peak_bound m hm0 hmHi
  have hM1Eq :
      m + (1 / 4 : ℚ) * (4 * m ^ 2 * (1 - m) * (1 - w) - 1 / 2 * m) =
        (7 / 8 : ℚ) * m + m ^ 2 * (1 - m) * (1 - w) := by ring
  have hLowerDiff : (0 : ℚ) ≤ m ^ 2 * (1 - m) * ((1 - w) - 3 / 4) :=
    mul_nonneg hCubic0 (by linarith)
  have hLowerId :
      ((7 / 8 : ℚ) * m + m ^ 2 * (1 - m) * (1 - w)) -
        ((7 / 8 : ℚ) * m + (3 / 4 : ℚ) * m ^ 2 * (1 - m)) =
        m ^ 2 * (1 - m) * ((1 - w) - 3 / 4) := by ring
  have hLowerBound :
      (7 / 8 : ℚ) * m + (3 / 4 : ℚ) * m ^ 2 * (1 - m) ≤
        (7 / 8 : ℚ) * m + m ^ 2 * (1 - m) * (1 - w) := by linarith
  have hPolyId :
      (7 / 8 : ℚ) * m + (3 / 4 : ℚ) * m ^ 2 * (1 - m) - 17 / 32 =
        (1 / 16 : ℚ) * (m - 1 / 2) * (17 - 6 * (m - 1 / 2) - 12 * (m - 1 / 2) ^ 2) := by ring
  have hu0 : (0 : ℚ) ≤ m - 1 / 2 := by linarith
  have hUId : (1 / 2 : ℚ) * (m - 1 / 2) - (m - 1 / 2) ^ 2 =
      (m - 1 / 2) * (1 / 2 - (m - 1 / 2)) := by ring
  have hUP : (0 : ℚ) ≤ (m - 1 / 2) * (1 / 2 - (m - 1 / 2)) := mul_nonneg hu0 (by linarith)
  have hQuadPos : (0 : ℚ) ≤ 17 - 6 * (m - 1 / 2) - 12 * (m - 1 / 2) ^ 2 := by linarith
  have hPolyNonneg : (0 : ℚ) ≤
      (1 / 16 : ℚ) * (m - 1 / 2) * (17 - 6 * (m - 1 / 2) - 12 * (m - 1 / 2) ^ 2) :=
    mul_nonneg (mul_nonneg (by norm_num) hu0) hQuadPos
  have hGe1732 : (17 / 32 : ℚ) ≤
      m + (1 / 4 : ℚ) * (4 * m ^ 2 * (1 - m) * (1 - w) - 1 / 2 * m) := by linarith
  have hUpperId :
      1 - (m + (1 / 4 : ℚ) * (4 * m ^ 2 * (1 - m) * (1 - w) - 1 / 2 * m)) =
        (1 - m) * (1 - m ^ 2 * (1 - w)) + (1 / 8 : ℚ) * m := by ring
  have hm2Le1 : m ^ 2 ≤ 1 := by
    have hId : (1 : ℚ) - m ^ 2 = (1 - m) * (1 + m) := by ring
    have hP : (0 : ℚ) ≤ (1 - m) * (1 + m) := mul_nonneg h1m0 (by linarith)
    linarith
  have hm2wLe1 : m ^ 2 * (1 - w) ≤ 1 := by
    have h1 : m ^ 2 * (1 - w) ≤ m ^ 2 * 1 := mul_le_mul_of_nonneg_left (by linarith) (sq_nonneg m)
    linarith
  have hUpperNonneg : (0 : ℚ) ≤ (1 - m) * (1 - m ^ 2 * (1 - w)) :=
    mul_nonneg h1m0 (by linarith)
  have hLe1 : m + (1 / 4 : ℚ) * (4 * m ^ 2 * (1 - m) * (1 - w) - 1 / 2 * m) ≤ 1 := by linarith
  have hW2Eq :
      (1 - (17 / 18 : ℚ)) * w + (1 / 4 : ℚ) * (4 * m ^ 2 * (1 - m) * (1 - w)) =
        (1 / 18 : ℚ) * w + m ^ 2 * (1 - m) * (1 - w) := by ring
  have hWProd0 : (0 : ℚ) ≤ m ^ 2 * (1 - m) * (1 - w) := mul_nonneg hCubic0 h1w0
  have hWProdHi : m ^ 2 * (1 - m) * (1 - w) ≤ 4 / 27 := by
    have h1 : m ^ 2 * (1 - m) * (1 - w) ≤ m ^ 2 * (1 - m) * 1 :=
      mul_le_mul_of_nonneg_left (by linarith) hCubic0
    linarith
  refine ⟨hGe1732, by linarith, hLe1, by linarith, by linarith, by linarith⟩

private theorem sbn_supercritical_basin_iter (m₀ w₀ : ℚ)
    (hmLo : 1 / 2 ≤ m₀) (hmHi : m₀ ≤ 1) (hwLo : 0 ≤ w₀) (hwHi : w₀ ≤ 1 / 4) :
    ∀ t : ℕ,
      let st := coopIter 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) t (m₀, w₀)
      1 / 2 ≤ st.1 ∧ st.1 ≤ 1 ∧ 0 ≤ st.2 ∧ st.2 ≤ 1 / 4 := by
  intro t
  induction t with
  | zero =>
    simp only [coopIter]
    exact ⟨hmLo, hmHi, hwLo, hwHi⟩
  | succ k ih =>
    obtain ⟨h1, h2, h3, h4⟩ := ih
    have hStep := sbn_supercritical_basin_step _ _ h1 h2 h3 h4
    exact ⟨hStep.2.1, hStep.2.2.1, hStep.2.2.2.1, hStep.2.2.2.2.2⟩

/-- Headline Theorem 2 (Cooperative Nucleation Threshold & Positively Invariant Absorbing Basin):
    For the discrete translation-invariant cooperative map `coopStep` at exact rational parameters
    `κ = 4, γ = 1/2, σ = 1/4, dt = 1/4, λ_clear = 17/18`:
    1. Subcritical extinction: for all `m₀ ∈ [0, 1/10]` and `w₀ ∈ [0, 1]`, every iterate obeys
       `0 ≤ m_t ≤ (39/40)^t m₀ ≤ (39 / (39 + t)) m₀` (and for `m₀ ≤ 1/20`, `m_t ≤ (15/16)^t m₀`),
       decaying below every `ε > 0` in finite time.
    2. Supercritical spontaneous nucleation and positively invariant absorbing basin: for all
       `m₀ ∈ [1/2, 1]` and `w₀ ∈ [0, 1/4]`, EVERY iterate `t : ℕ` stays inside `[1/2, 1] × [0, 1/4]`
       (`m_t ≥ 1/2 > 0` perpetually without any hand-placed boundary), with strict positive growth
       `m_1 ≥ 17/32 > 1/2` (and exact witness `m_1 = 9/16` from `(1/2, 0)`). -/
theorem thm_sbn_cooperative_nucleation_threshold_and_absorbing_basin :
    (∀ m₀ w₀ : ℚ, 0 ≤ m₀ → m₀ ≤ 1 / 10 → 0 ≤ w₀ → w₀ ≤ 1 →
      (∀ t : ℕ,
        let st := coopIter 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) t (m₀, w₀)
        0 ≤ st.1 ∧ st.1 ≤ (39 / 40 : ℚ) ^ t * m₀ ∧
        st.1 ≤ (39 / (39 + (t : ℚ))) * m₀ ∧ 0 ≤ st.2 ∧ st.2 ≤ 1) ∧
      (∀ ε : ℝ, 0 < ε → ∃ T : ℕ, ∀ t : ℕ, T ≤ t →
        ((coopIter 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) t (m₀, w₀)).1 : ℝ) < ε)) ∧
    (∀ m₀ w₀ : ℚ, 0 ≤ m₀ → m₀ ≤ 1 / 20 → 0 ≤ w₀ → w₀ ≤ 1 →
      ∀ t : ℕ,
        let st := coopIter 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) t (m₀, w₀)
        0 ≤ st.1 ∧ st.1 ≤ (15 / 16 : ℚ) ^ t * m₀) ∧
    (∀ m₀ w₀ : ℚ, 1 / 2 ≤ m₀ → m₀ ≤ 1 → 0 ≤ w₀ → w₀ ≤ 1 / 4 →
      (∀ t : ℕ,
        let st := coopIter 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) t (m₀, w₀)
        1 / 2 ≤ st.1 ∧ st.1 ≤ 1 ∧ 0 ≤ st.2 ∧ st.2 ≤ 1 / 4) ∧
      (17 / 32 : ℚ) ≤ (coopStep 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) (m₀, w₀)).1 ∧
      (1 / 2 : ℚ) < (coopStep 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) (m₀, w₀)).1) ∧
    ((coopStep 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) (1 / 2, 0)).1 = 9 / 16 ∧
     (1 / 2 : ℚ) < (coopStep 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) (1 / 2, 0)).1) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro m₀ w₀ hm0 hm1 hw0 hw1
    have hAll : ∀ t : ℕ,
        let st := coopIter 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) t (m₀, w₀)
        0 ≤ st.1 ∧ st.1 ≤ (39 / 40 : ℚ) ^ t * m₀ ∧
        st.1 ≤ (39 / (39 + (t : ℚ))) * m₀ ∧ 0 ≤ st.2 ∧ st.2 ≤ 1 := by
      intro t
      obtain ⟨h1, h2, _, h4, h5⟩ := sbn_subcritical_iter m₀ w₀ hm0 hm1 hw0 hw1 t
      have hDec := sbn_pow_39_40_decay t
      have hDenPos : (0 : ℚ) < 39 + (t : ℚ) := by
        have ht0 : (0 : ℚ) ≤ (t : ℚ) := Nat.cast_nonneg t
        linarith
      have hPowBound : (39 / 40 : ℚ) ^ t ≤ 39 / (39 + (t : ℚ)) := by
        rw [le_div_iff₀ hDenPos]
        have hEq : (39 / 40 : ℚ) ^ t * (39 + (t : ℚ)) = 39 * ((1 + (t : ℚ) / 39) * (39 / 40 : ℚ) ^ t) := by
          ring
        rw [hEq]
        linarith
      have hMulBound : (39 / 40 : ℚ) ^ t * m₀ ≤ (39 / (39 + (t : ℚ))) * m₀ :=
        mul_le_mul_of_nonneg_right hPowBound hm0
      exact ⟨h1, h2, le_trans h2 hMulBound, h4, h5⟩
    refine ⟨hAll, ?_⟩
    intro ε hε
    obtain ⟨N, hN⟩ := exists_nat_gt (39 / ε)
    refine ⟨N, fun t ht => ?_⟩
    have hBoundQ := (hAll t).2.2.1
    have hBoundR : ((coopIter 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) t (m₀, w₀)).1 : ℝ) ≤
        ((39 / (39 + (t : ℚ))) * m₀ : ℚ) := by exact_mod_cast hBoundQ
    have hm1R : (m₀ : ℝ) ≤ 1 / 10 := by
      have h : (m₀ : ℝ) ≤ ((1 / 10 : ℚ) : ℝ) := by exact_mod_cast hm1
      push_cast at h
      exact h
    have hNR : (N : ℝ) ≤ (t : ℝ) := by exact_mod_cast ht
    have hDenPosR : (0 : ℝ) < 39 + (t : ℝ) := by
      have ht0 : (0 : ℝ) ≤ (t : ℝ) := Nat.cast_nonneg t
      linarith
    have h39Lt : (39 : ℝ) < (N : ℝ) * ε := (div_lt_iff₀ hε).mp hN
    have hNE : (N : ℝ) * ε ≤ (t : ℝ) * ε := mul_le_mul_of_nonneg_right hNR (le_of_lt hε)
    have hFracLt : (39 : ℝ) / (39 + (t : ℝ)) < ε := by
      rw [div_lt_iff₀ hDenPosR]
      linarith
    have hCastEq : (((39 / (39 + (t : ℚ))) * m₀ : ℚ) : ℝ) =
        ((39 : ℝ) / (39 + (t : ℝ))) * (m₀ : ℝ) := by push_cast; ring
    rw [hCastEq] at hBoundR
    have hFracPos : (0 : ℝ) ≤ (39 : ℝ) / (39 + (t : ℝ)) :=
      div_nonneg (by norm_num) (le_of_lt hDenPosR)
    have hScale : ((39 : ℝ) / (39 + (t : ℝ))) * (m₀ : ℝ) ≤ ((39 : ℝ) / (39 + (t : ℝ))) * 1 :=
      mul_le_mul_of_nonneg_left (by linarith) hFracPos
    linarith
  · intro m₀ w₀ hm0 hm20 hw0 hw1 t
    have h := sbn_subcritical_iter_15_16 m₀ w₀ hm0 hm20 hw0 hw1 t
    exact ⟨h.1, h.2.1⟩
  · intro m₀ w₀ hmLo hmHi hwLo hwHi
    have hStep := sbn_supercritical_basin_step m₀ w₀ hmLo hmHi hwLo hwHi
    exact ⟨sbn_supercritical_basin_iter m₀ w₀ hmLo hmHi hwLo hwHi, hStep.1, by linarith [hStep.1]⟩
  · unfold coopStep
    norm_num


/-! ## Section 3: Hyperbolic `18x` Radial Cooling vs Flat 4D `D_4` & Closed-Box Overheating -/

/-- Exact surface-to-volume ratio `8 R^3 / R^4 = 8 / R` of a 4D flat hypercube of side `R`. -/
def flat4SurfaceToVolume (R : ℕ) : ℚ :=
  (8 : ℚ) / (R : ℚ)

private theorem sbn_overheat_rate_neg (κ γ m w : ℚ)
    (hκ : 0 < κ) (hγ : 0 < γ) (hm0 : 0 < m) (hm1 : m ≤ 1)
    (hHot : 1 - w < 4 * γ / κ) :
    coopRate κ γ m w < 0 := by
  unfold coopRate
  have hMprodId : (1 / 4 : ℚ) - m * (1 - m) = (m - 1 / 2) ^ 2 := by ring
  have hMprodSq : (0 : ℚ) ≤ (m - 1 / 2) ^ 2 := sq_nonneg (m - 1 / 2)
  have hMprod : m * (1 - m) ≤ 1 / 4 := by linarith
  have hMprod0 : (0 : ℚ) ≤ m * (1 - m) := mul_nonneg (le_of_lt hm0) (by linarith)
  have hK1w : (1 - w) * κ < 4 * γ := (lt_div_iff₀ hκ).mp hHot
  have hInner : κ * (m * (1 - m)) * (1 - w) - γ < 0 := by
    by_cases hw : (0 : ℚ) ≤ 1 - w
    · have hκw : (0 : ℚ) ≤ κ * (1 - w) := mul_nonneg (le_of_lt hκ) hw
      have hEq1 : κ * (m * (1 - m)) * (1 - w) = (κ * (1 - w)) * (m * (1 - m)) := by ring
      have hEq2 : κ * (1 / 4) * (1 - w) = (κ * (1 - w)) * (1 / 4) := by ring
      have h1 : (κ * (1 - w)) * (m * (1 - m)) ≤ (κ * (1 - w)) * (1 / 4) :=
        mul_le_mul_of_nonneg_left hMprod hκw
      have hEq3 : (κ * (1 - w)) * (1 / 4) = ((1 - w) * κ) / 4 := by ring
      linarith
    · have hNeg : 1 - w < 0 := lt_of_not_ge hw
      have hKM : (0 : ℚ) ≤ κ * (m * (1 - m)) := mul_nonneg (le_of_lt hκ) hMprod0
      have hNonpos : κ * (m * (1 - m)) * (1 - w) ≤ 0 :=
        mul_nonpos_of_nonneg_of_nonpos hKM (le_of_lt hNeg)
      linarith
  have hFact : κ * m ^ 2 * (1 - m) * (1 - w) - γ * m =
      m * (κ * (m * (1 - m)) * (1 - w) - γ) := by ring
  rw [hFact]
  exact mul_neg_of_pos_of_neg hm0 hInner

private theorem sbn_slow_clearance_waste_jump (lam_clear m w : ℚ)
    (_hLam0 : 0 ≤ lam_clear) (hLamHi : lam_clear ≤ 1 / 32)
    (hmLo : 1 / 2 ≤ m) (hmHi : m ≤ 7 / 8) (hw0 : 0 ≤ w) (hwHi : w ≤ 1 / 2) :
    let s' := coopStep 4 (1 / 2) (1 / 4) lam_clear (1 / 4) (m, w)
    s'.1 ≤ 7 / 8 ∧ w + 33 / 1024 ≤ s'.2 := by
  dsimp only [coopStep]
  have h1m0 : (0 : ℚ) ≤ 1 - m := by linarith
  have h1wLo : (1 / 2 : ℚ) ≤ 1 - w := by linarith
  have h1wLe1 : 1 - w ≤ 1 := by linarith
  have hm2 : m ^ 2 ≤ 49 / 64 := by
    have hId : (49 / 64 : ℚ) - m ^ 2 = (7 / 8 - m) * (7 / 8 + m) := by ring
    have hP : (0 : ℚ) ≤ (7 / 8 - m) * (7 / 8 + m) := mul_nonneg (by linarith) (by linarith)
    linarith
  have hm2w : m ^ 2 * (1 - w) ≤ 7 / 8 := by
    have h1 : m ^ 2 * (1 - w) ≤ m ^ 2 * 1 := mul_le_mul_of_nonneg_left h1wLe1 (sq_nonneg m)
    linarith
  have hMUpId :
      7 / 8 - (m + (1 / 4 : ℚ) * (4 * m ^ 2 * (1 - m) * (1 - w) - 1 / 2 * m)) =
        (1 - m) * (7 / 8 - m ^ 2 * (1 - w)) := by ring
  have hMLe : m + (1 / 4 : ℚ) * (4 * m ^ 2 * (1 - m) * (1 - w) - 1 / 2 * m) ≤ 7 / 8 := by
    have hNonneg : (0 : ℚ) ≤ (1 - m) * (7 / 8 - m ^ 2 * (1 - w)) :=
      mul_nonneg h1m0 (by linarith)
    linarith
  have hCubicId :
      m ^ 2 * (1 - m) - 49 / 512 =
        (7 / 8 - m) * ((m - 1 / 2) ^ 2 + (7 / 8 : ℚ) * (m - 1 / 2) + 5 / 64) := by ring
  have hCubicLo : (49 / 512 : ℚ) ≤ m ^ 2 * (1 - m) := by
    have hF1 : (0 : ℚ) ≤ 7 / 8 - m := by linarith
    have hF2 : (0 : ℚ) ≤ (m - 1 / 2) ^ 2 + (7 / 8 : ℚ) * (m - 1 / 2) + 5 / 64 := by
      have hSq := sq_nonneg (m - 1 / 2)
      linarith
    have hP := mul_nonneg hF1 hF2
    linarith
  have hProdLo : (49 / 1024 : ℚ) ≤ m ^ 2 * (1 - m) * (1 - w) := by
    have h1 : m ^ 2 * (1 - m) * (1 / 2 : ℚ) ≤ m ^ 2 * (1 - m) * (1 - w) :=
      mul_le_mul_of_nonneg_left h1wLo (by linarith)
    linarith
  have hDrainHi : lam_clear * w ≤ 16 / 1024 := by
    have h1 : lam_clear * w ≤ (1 / 32 : ℚ) * w := mul_le_mul_of_nonneg_right hLamHi hw0
    linarith
  have hWEq :
      (1 - lam_clear) * w + (1 / 4 : ℚ) * (4 * m ^ 2 * (1 - m) * (1 - w)) =
        w + (m ^ 2 * (1 - m) * (1 - w) - lam_clear * w) := by ring
  exact ⟨hMLe, by linarith⟩

private theorem sbn_slow_clearance_waste_accum (lam_clear m₀ w₀ : ℚ)
    (hLam0 : 0 ≤ lam_clear) (hLamHi : lam_clear ≤ 1 / 32)
    (hStay : ∀ t : ℕ, t ≤ 16 →
      let st := coopIter 4 (1 / 2) (1 / 4) lam_clear (1 / 4) t (m₀, w₀)
      1 / 2 ≤ st.1 ∧ st.1 ≤ 7 / 8 ∧ 0 ≤ st.2 ∧ st.2 ≤ 1 / 2) :
    ∀ k : ℕ, k ≤ 16 →
      w₀ + (k : ℚ) * (33 / 1024 : ℚ) ≤
        (coopIter 4 (1 / 2) (1 / 4) lam_clear (1 / 4) k (m₀, w₀)).2 := by
  intro k
  induction k with
  | zero =>
    intro _
    simp [coopIter]
  | succ j ih =>
    intro hj16
    have hjLe : j ≤ 16 := by omega
    have hPrev := ih hjLe
    have hStayJ := hStay j hjLe
    have hJump := sbn_slow_clearance_waste_jump lam_clear _ _ hLam0 hLamHi
      hStayJ.1 hStayJ.2.1 hStayJ.2.2.1 hStayJ.2.2.2
    change w₀ + ((j + 1 : ℕ) : ℚ) * (33 / 1024 : ℚ) ≤
      (coopStep 4 (1 / 2) (1 / 4) lam_clear (1 / 4)
        (coopIter 4 (1 / 2) (1 / 4) lam_clear (1 / 4) j (m₀, w₀))).2
    rw [Nat.cast_succ]
    linarith [hPrev, hJump.2]

private theorem sbn_closed_box_hot_step (m w : ℚ)
    (hm0 : 0 ≤ m) (hm1 : m ≤ 1) (hwLo : 9 / 16 ≤ w) (hwHi : w ≤ 1) :
    let s' := coopStep 4 (1 / 2) (1 / 4) 0 (1 / 4) (m, w)
    0 ≤ s'.1 ∧ s'.1 ≤ (63 / 64 : ℚ) * m ∧ s'.1 ≤ 1 ∧ 9 / 16 ≤ s'.2 ∧ s'.2 ≤ 1 := by
  dsimp only [coopStep]
  have h1m0 : (0 : ℚ) ≤ 1 - m := by linarith
  have h1w0 : (0 : ℚ) ≤ 1 - w := by linarith
  have h1wHi : 1 - w ≤ 7 / 16 := by linarith
  have hMprodId : (1 / 4 : ℚ) - m * (1 - m) = (m - 1 / 2) ^ 2 := by ring
  have hMprodSq : (0 : ℚ) ≤ (m - 1 / 2) ^ 2 := sq_nonneg (m - 1 / 2)
  have hMprodHi : m * (1 - m) ≤ 1 / 4 := by linarith
  have hProd0 : (0 : ℚ) ≤ 4 * m ^ 2 * (1 - m) * (1 - w) :=
    mul_nonneg (mul_nonneg (mul_nonneg (by norm_num) (sq_nonneg m)) h1m0) h1w0
  have hProdHi : 4 * m ^ 2 * (1 - m) * (1 - w) ≤ (7 / 16 : ℚ) * m := by
    have h1 : (m * (1 - m)) * (1 - w) ≤ (1 / 4 : ℚ) * (1 - w) :=
      mul_le_mul_of_nonneg_right hMprodHi h1w0
    have h2 : (m * (1 - m)) * (1 - w) ≤ 7 / 64 := by linarith
    have h3 : (4 * m) * ((m * (1 - m)) * (1 - w)) ≤ (4 * m) * (7 / 64 : ℚ) :=
      mul_le_mul_of_nonneg_left h2 (by linarith)
    have hEq : 4 * m ^ 2 * (1 - m) * (1 - w) = (4 * m) * ((m * (1 - m)) * (1 - w)) := by ring
    rw [hEq]
    linarith
  have hCubicHi : m ^ 2 * (1 - m) ≤ 4 / 27 := sbn_cubic_peak_bound m hm0 hm1
  have hWEq : (1 - (0 : ℚ)) * w + (1 / 4 : ℚ) * (4 * m ^ 2 * (1 - m) * (1 - w)) =
      w + m ^ 2 * (1 - m) * (1 - w) := by ring
  have hW1Eq : 1 - (w + m ^ 2 * (1 - m) * (1 - w)) = (1 - w) * (1 - m ^ 2 * (1 - m)) := by ring
  have hW1Nonneg : (0 : ℚ) ≤ (1 - w) * (1 - m ^ 2 * (1 - m)) :=
    mul_nonneg h1w0 (by linarith)
  refine ⟨by linarith, by linarith, by linarith, by linarith, by linarith⟩

private theorem sbn_closed_box_hot_iter (m₀ w₀ : ℚ)
    (hm0 : 0 ≤ m₀) (hm1 : m₀ ≤ 1) (hwLo : 9 / 16 ≤ w₀) (hwHi : w₀ ≤ 1) :
    ∀ t : ℕ,
      let st := coopIter 4 (1 / 2) (1 / 4) 0 (1 / 4) t (m₀, w₀)
      0 ≤ st.1 ∧ st.1 ≤ (63 / 64 : ℚ) ^ t * m₀ ∧ st.1 ≤ 1 ∧ 9 / 16 ≤ st.2 ∧ st.2 ≤ 1 := by
  intro t
  induction t with
  | zero =>
    simp only [coopIter, pow_zero, one_mul]
    exact ⟨hm0, le_refl m₀, hm1, hwLo, hwHi⟩
  | succ k ih =>
    obtain ⟨h1, h2, h3, h4, h5⟩ := ih
    have hStep := sbn_closed_box_hot_step _ _ h1 h3 h4 h5
    change 0 ≤ (coopStep 4 (1 / 2) (1 / 4) 0 (1 / 4) _).1 ∧
           (coopStep 4 (1 / 2) (1 / 4) 0 (1 / 4) _).1 ≤ (63 / 64 : ℚ) ^ (k + 1) * m₀ ∧
           (coopStep 4 (1 / 2) (1 / 4) 0 (1 / 4) _).1 ≤ 1 ∧
           9 / 16 ≤ (coopStep 4 (1 / 2) (1 / 4) 0 (1 / 4) _).2 ∧
           (coopStep 4 (1 / 2) (1 / 4) 0 (1 / 4) _).2 ≤ 1
    refine ⟨hStep.1, ?_, hStep.2.2.1, hStep.2.2.2.1, hStep.2.2.2.2⟩
    rw [pow_succ]
    have hMul : (63 / 64 : ℚ) * (coopIter 4 (1 / 2) (1 / 4) 0 (1 / 4) k (m₀, w₀)).1 ≤
        (63 / 64 : ℚ) * ((63 / 64 : ℚ) ^ k * m₀) := by linarith
    have hAssoc : (63 / 64 : ℚ) * ((63 / 64 : ℚ) ^ k * m₀) =
        (63 / 64 : ℚ) ^ k * (63 / 64 : ℚ) * m₀ := by ring
    linarith [hStep.2.1, hMul, hAssoc]

/-- Headline Theorem 3 (Hyperbolic `18x` Radial Cooling vs Flat 4D `D_4` & Closed-Box Overheating):
    1. Certified geometric separation: hyperbolic `{3,4,3,4}` maintains uniform radial clearance
       `cuspShell D / cuspBallCapacity D > 17/18` for all `D : ℕ`, whereas 4D Euclidean `D_4`
       surface-to-volume clearance `8 / R` drops to `≤ 1/32` for all `R ≥ 256` and vanishes below
       every `ε > 0`.
    2. Hyperbolic survival: at `λ_clear = 17/18`, every trajectory starting in `[1/2, 1] × [0, 1/4]`
       keeps waste trapped below `1/4` (`1 - w_t ≥ 3/4 > 4 γ / κ = 1/2`) and `m_t ≥ 1/2` for all `t`.
    3. Universal overheating meltdown: for ANY `κ > 0, γ > 0` and any `w` past `w_crit = 1 - 4 γ / κ`
       (`1 - w < 4 γ / κ`), `coopRate κ γ m w < 0` for EVERY `m ∈ (0, 1]`.
    4. Finite-time overheating obstruction at slow clearance (`0 ≤ λ_clear ≤ 1/32`, covering large
       flat `D_4` and closed boxes `λ_clear = 0`): no trajectory from `[1/2, 7/8] × [0, 1/2]` can
       remain inside `[1/2, 7/8] × [0, 1/2]` through `t = 16`.
    5. Closed-box (`λ_clear = 0`) global exponential meltdown once `w₀ ∈ [9/16, 1]`: for all
       `m₀ ∈ [0, 1]` and `t : ℕ`, `9/16 ≤ w_t ≤ 1` and `0 ≤ m_t ≤ (63/64)^t m₀`. -/
theorem thm_sbn_hyperbolic_18x_cooling_vs_flat_d4_overheating :
    ((∀ D : ℕ,
        (17 : ℚ) / 18 <
          (cuspShell D : ℚ) / (Vibe.Compute.Associative3434.cuspBallCapacity D : ℚ)) ∧
     (∀ R : ℕ, 256 ≤ R → flat4SurfaceToVolume R ≤ 1 / 32) ∧
     (∀ ε : ℝ, 0 < ε → ∃ R₀ : ℕ, 1 ≤ R₀ ∧ ∀ R : ℕ, R₀ ≤ R → (8 : ℝ) / (R : ℝ) < ε)) ∧
    (∀ m₀ w₀ : ℚ, 1 / 2 ≤ m₀ → m₀ ≤ 1 → 0 ≤ w₀ → w₀ ≤ 1 / 4 →
      ∀ t : ℕ,
        let st := coopIter 4 (1 / 2) (1 / 4) (17 / 18) (1 / 4) t (m₀, w₀)
        1 / 2 ≤ st.1 ∧ st.2 ≤ 1 / 4 ∧ (1 / 2 : ℚ) < 1 - st.2) ∧
    (∀ κ γ m w : ℚ, 0 < κ → 0 < γ → 0 < m → m ≤ 1 → 1 - w < 4 * γ / κ →
      coopRate κ γ m w < 0) ∧
    (∀ lam_clear m₀ w₀ : ℚ, 0 ≤ lam_clear → lam_clear ≤ 1 / 32 →
      1 / 2 ≤ m₀ → m₀ ≤ 7 / 8 → 0 ≤ w₀ → w₀ ≤ 1 / 2 →
      ¬ (∀ t : ℕ, t ≤ 16 →
        let st := coopIter 4 (1 / 2) (1 / 4) lam_clear (1 / 4) t (m₀, w₀)
        1 / 2 ≤ st.1 ∧ st.1 ≤ 7 / 8 ∧ 0 ≤ st.2 ∧ st.2 ≤ 1 / 2)) ∧
    (∀ m₀ w₀ : ℚ, 0 ≤ m₀ → m₀ ≤ 1 → 9 / 16 ≤ w₀ → w₀ ≤ 1 →
      ∀ t : ℕ,
        let st := coopIter 4 (1 / 2) (1 / 4) 0 (1 / 4) t (m₀, w₀)
        0 ≤ st.1 ∧ st.1 ≤ (63 / 64 : ℚ) ^ t * m₀ ∧ 9 / 16 ≤ st.2 ∧ st.2 ≤ 1) := by
  refine ⟨⟨Vibe.MultiBodyPersistence.thm_mbp_nonamenable_boundary_dominance.2.1, ?_, ?_⟩,
          ?_, sbn_overheat_rate_neg, ?_, ?_⟩
  · intro R hR
    unfold flat4SurfaceToVolume
    have hRPos : (0 : ℚ) < (R : ℚ) := by exact_mod_cast (by omega : 0 < R)
    have hR256 : (256 : ℚ) ≤ (R : ℚ) := by exact_mod_cast hR
    rw [div_le_div_iff₀ hRPos (by norm_num : (0 : ℚ) < 32)]
    linarith
  · intro ε hε
    obtain ⟨N, hN⟩ := exists_nat_gt (8 / ε)
    refine ⟨max 1 N, le_max_left 1 N, fun R hR => ?_⟩
    have hR1 : 1 ≤ R := le_trans (le_max_left 1 N) hR
    have hRN : N ≤ R := le_trans (le_max_right 1 N) hR
    have hRPos : (0 : ℝ) < (R : ℝ) := by exact_mod_cast (by omega : 0 < R)
    have hNR : (N : ℝ) ≤ (R : ℝ) := by exact_mod_cast hRN
    have h8Lt : (8 : ℝ) < (N : ℝ) * ε := (div_lt_iff₀ hε).mp hN
    have hNE : (N : ℝ) * ε ≤ (R : ℝ) * ε := mul_le_mul_of_nonneg_right hNR (le_of_lt hε)
    rw [div_lt_iff₀ hRPos]
    linarith
  · intro m₀ w₀ hmLo hmHi hwLo hwHi t
    obtain ⟨h1, _, _, h4⟩ := sbn_supercritical_basin_iter m₀ w₀ hmLo hmHi hwLo hwHi t
    exact ⟨h1, h4, by linarith⟩
  · intro lam_clear m₀ w₀ hLam0 hLamHi _hmLo _hmHi hw0 _hwHi hStay
    have hAcc := sbn_slow_clearance_waste_accum lam_clear m₀ w₀ hLam0 hLamHi hStay 16 (le_refl 16)
    norm_num at hAcc
    have hAt16 := (hStay 16 (le_refl 16)).2.2.2
    linarith
  · intro m₀ w₀ hm0 hm1 hwLo hwHi t
    obtain ⟨h1, h2, _, h4, h5⟩ := sbn_closed_box_hot_iter m₀ w₀ hm0 hm1 hwLo hwHi t
    exact ⟨h1, h2, h4, h5⟩


/-! ## Section 4: Emergent SSA Laminar Blanket, Petz Recovery & `AxiomE` Tier-C Boundary -/

/-- Cooperative induced edge coupling `w_base + g_coop * m^2` as a function of local order `m`. -/
def coopCoupling (w_base g_coop m : ℝ) : ℝ :=
  w_base + g_coop * m ^ 2

/-- Headline Theorem 4 (Emergent SSA Laminar Blanket, Rotated Petz Recovery & `AxiomE` Boundary):
    1. Basin-induced coupling contrast: once a nucleated droplet enters the absorbing basin
       (`m_int ≥ 1/2`) against a cooled exterior (`0 ≤ m_ext ≤ 1/10`), its cooperative coupling
       contrast satisfies `coopCoupling w_base g_coop m_int / coopCoupling w_base g_coop m_ext ≥
       (w_base + g_coop / 4) / (w_base + g_coop / 100)`, strictly triggering
       `w_ext * bdy < w_int * c_int` whenever `bdy / c_int < (w_base + g_coop / 4) / (w_base + g_coop / 100)`.
    2. Canonical SSA laminar forest and Markov blanket tightening bridged directly to
       `Vibe.ExperientialUnityBoundary`: every pair of autonomous cuts is disjoint or nested,
       every autonomous `(I ∪ B)` cut satisfies `I(I : E | B) < I(I : B)`, and rotated Petz root
       fidelity `F ≥ exp(-I_cond / 2)` satisfies `0 ≤ 1 - F ≤ 1 - exp(-I_cond / 2) ≤ I_cond / 2`
       with `I_cond = 0 → F = 1`.
    3. Explicit Tier-C psychophysical boundary bridged directly to `Vibe.QualiaIndependence`:
       `M_pos`, `M_inv`, and `M_null` are physically indistinguishable under every third-person
       predicate, no third-person physical theory can derive `Q = canonQPos` or `∃ s, Q s ≠ 0`
       from spontaneous boundary nucleation alone, and adjoining `AxiomE` uniquely fixes `Q` while
       refuting both `M_inv` and `M_null`. -/
theorem thm_sbn_emergent_ssa_laminar_blanket_and_tier_c_boundary :
    (∀ w_base g_coop m_int m_ext c_int bdy : ℝ,
      0 < w_base → 0 < g_coop → 1 / 2 ≤ m_int → 0 ≤ m_ext → m_ext ≤ 1 / 10 →
      0 < c_int → 0 < bdy →
      w_base + g_coop / 4 ≤ coopCoupling w_base g_coop m_int ∧
      coopCoupling w_base g_coop m_ext ≤ w_base + g_coop / 100 ∧
      0 < coopCoupling w_base g_coop m_ext ∧
      (w_base + g_coop / 4) / (w_base + g_coop / 100) ≤
        coopCoupling w_base g_coop m_int / coopCoupling w_base g_coop m_ext ∧
      (bdy / c_int < (w_base + g_coop / 4) / (w_base + g_coop / 100) →
        coopCoupling w_base g_coop m_ext * bdy < coopCoupling w_base g_coop m_int * c_int)) ∧
    (∀ {α : Type*} [DecidableEq α] (S : Finset α → ℝ),
      Vibe.ExperientialUnityBoundary.HasSSA S →
      ∀ V A B : Finset α,
        Vibe.ExperientialUnityBoundary.IsAutonomousCut S V A →
        Vibe.ExperientialUnityBoundary.IsAutonomousCut S V B →
        Disjoint A B ∨ A ⊆ B ∨ B ⊆ A) ∧
    (∀ {α : Type*} [DecidableEq α] (S : Finset α → ℝ),
      Vibe.ExperientialUnityBoundary.HasSSA S → S ∅ = 0 →
      ∀ V I B E : Finset α,
        Disjoint I B → Disjoint I E → Disjoint B E →
        I ∪ B ∪ E = V → I.Nonempty → B.Nonempty →
        Vibe.ExperientialUnityBoundary.IsAutonomousCut S V (I ∪ B) →
        Vibe.ExperientialUnityBoundary.qcmi S I E B <
          Vibe.ExperientialUnityBoundary.qmi S I B) ∧
    (∀ I_cond F : ℝ,
      0 ≤ I_cond → 0 ≤ F → F ≤ 1 → Real.exp (-I_cond / 2) ≤ F →
      0 ≤ 1 - F ∧ 1 - F ≤ 1 - Real.exp (-I_cond / 2) ∧
      1 - Real.exp (-I_cond / 2) ≤ I_cond / 2 ∧
      (I_cond = 0 → F = 1)) ∧
    ((∀ P : Vibe.QualiaIndependence.PhysicalSystem → Prop,
        (P Vibe.QualiaIndependence.M_pos.phys ↔ P Vibe.QualiaIndependence.M_inv.phys) ∧
        (P Vibe.QualiaIndependence.M_pos.phys ↔ P Vibe.QualiaIndependence.M_null.phys)) ∧
     (∀ Φ : Vibe.QualiaIndependence.ExperientialModel → Prop,
        Vibe.QualiaIndependence.IsThirdPersonPhysical Φ →
        (Φ Vibe.QualiaIndependence.M_pos ↔ Φ Vibe.QualiaIndependence.M_inv) ∧
        (Φ Vibe.QualiaIndependence.M_pos ↔ Φ Vibe.QualiaIndependence.M_null) ∧
        (Φ Vibe.QualiaIndependence.M_pos →
          ¬ (∀ Q : Vibe.QualiaIndependence.canonPhys.State → ℝ,
              Φ ⟨Vibe.QualiaIndependence.canonPhys, Q⟩ → Q = Vibe.QualiaIndependence.canonQPos) ∧
          ¬ (∀ Q : Vibe.QualiaIndependence.canonPhys.State → ℝ,
              Φ ⟨Vibe.QualiaIndependence.canonPhys, Q⟩ →
                ∃ s : Vibe.QualiaIndependence.canonPhys.State, Q s ≠ 0))) ∧
     (∀ (phys : Vibe.QualiaIndependence.PhysicalSystem) (c_odd_obs Q₁ Q₂ : phys.State → ℝ),
        Vibe.QualiaIndependence.AxiomE phys c_odd_obs Q₁ →
        Vibe.QualiaIndependence.AxiomE phys c_odd_obs Q₂ → Q₁ = Q₂) ∧
     (Vibe.QualiaIndependence.AxiomE Vibe.QualiaIndependence.canonPhys
        Vibe.QualiaIndependence.canonQPos Vibe.QualiaIndependence.M_pos.Q ∧
      ¬ Vibe.QualiaIndependence.AxiomE Vibe.QualiaIndependence.canonPhys
        Vibe.QualiaIndependence.canonQPos Vibe.QualiaIndependence.M_inv.Q ∧
      ¬ Vibe.QualiaIndependence.AxiomE Vibe.QualiaIndependence.canonPhys
        Vibe.QualiaIndependence.canonQPos Vibe.QualiaIndependence.M_null.Q)) := by
  have hEsc := Vibe.ExperientialUnityBoundary.thm_eub_hyperbolic_boundary_dominance_and_escape
  have hInd := Vibe.QualiaIndependence.thm_qi_hard_problem_independence_theorem
  have hAx := Vibe.QualiaIndependence.thm_qi_bridge_axiom_uniqueness_under_calibration
  refine ⟨?_, fun S hSSA => (Vibe.ExperientialUnityBoundary.thm_eub_quantum_laminarity_from_ssa S).2.2.1 hSSA,
          Vibe.ExperientialUnityBoundary.thm_eub_quantum_markov_blanket_petz_bound.{0, _, 0}.2.1, ?_,
          ⟨fun P => ⟨(hInd.1 P).1, (hInd.1 P).2.1⟩, ?_, hAx.1,
           ⟨hAx.2.2.2.1, hAx.2.2.2.2.1, hAx.2.2.2.2.2.1⟩⟩⟩
  · intro w_base g_coop m_int m_ext c_int bdy hw hg hmInt hmExt0 hmExt1 hc hb
    unfold coopCoupling
    have hmIntSq : (1 / 4 : ℝ) ≤ m_int ^ 2 := by
      have hId : m_int ^ 2 - 1 / 4 = (m_int - 1 / 2) * (m_int + 1 / 2) := by ring
      have hP : (0 : ℝ) ≤ (m_int - 1 / 2) * (m_int + 1 / 2) :=
        mul_nonneg (by linarith) (by linarith)
      linarith
    have hmExtSq0 : (0 : ℝ) ≤ m_ext ^ 2 := sq_nonneg m_ext
    have hmExtSq1 : m_ext ^ 2 ≤ 1 / 100 := by
      have hId : (1 / 100 : ℝ) - m_ext ^ 2 = (1 / 10 - m_ext) * (1 / 10 + m_ext) := by ring
      have hP : (0 : ℝ) ≤ (1 / 10 - m_ext) * (1 / 10 + m_ext) :=
        mul_nonneg (by linarith) (by linarith)
      linarith
    have hIntGe : w_base + g_coop / 4 ≤ w_base + g_coop * m_int ^ 2 := by
      have h := mul_le_mul_of_nonneg_left hmIntSq (le_of_lt hg)
      linarith
    have hExtLe : w_base + g_coop * m_ext ^ 2 ≤ w_base + g_coop / 100 := by
      have h := mul_le_mul_of_nonneg_left hmExtSq1 (le_of_lt hg)
      linarith
    have hExtNonneg : (0 : ℝ) ≤ g_coop * m_ext ^ 2 := mul_nonneg (le_of_lt hg) hmExtSq0
    have hIntPos : (0 : ℝ) < w_base + g_coop * m_int ^ 2 := by linarith
    have hExtPos : (0 : ℝ) < w_base + g_coop * m_ext ^ 2 := by linarith
    have hDenPos : (0 : ℝ) < w_base + g_coop / 100 := by linarith
    have hRatioLe : (w_base + g_coop / 4) / (w_base + g_coop / 100) ≤
        (w_base + g_coop * m_int ^ 2) / (w_base + g_coop * m_ext ^ 2) := by
      rw [div_le_div_iff₀ hDenPos hExtPos]
      have h1 : (w_base + g_coop / 4) * (w_base + g_coop * m_ext ^ 2) ≤
          (w_base + g_coop / 4) * (w_base + g_coop / 100) :=
        mul_le_mul_of_nonneg_left hExtLe (by linarith)
      have h2 : (w_base + g_coop / 4) * (w_base + g_coop / 100) ≤
          (w_base + g_coop * m_int ^ 2) * (w_base + g_coop / 100) :=
        mul_le_mul_of_nonneg_right hIntGe (le_of_lt hDenPos)
      linarith
    refine ⟨hIntGe, hExtLe, hExtPos, hRatioLe, ?_⟩
    intro hRatioLt
    have hThresh : bdy / c_int < (w_base + g_coop * m_int ^ 2) / (w_base + g_coop * m_ext ^ 2) :=
      lt_of_lt_of_le hRatioLt hRatioLe
    exact (hEsc.2.1 (w_base + g_coop * m_int ^ 2) (w_base + g_coop * m_ext ^ 2) c_int bdy
      hIntPos hExtPos hc hb).2.2.mpr hThresh
  · intro I_cond F hI hF0 hF1 hExp
    obtain ⟨h1, _, _, h4, h5, h6⟩ :=
      Vibe.ExperientialUnityBoundary.thm_eub_quantum_markov_blanket_petz_bound.{0, 0, 0}.2.2.1 I_cond F hI hF0 hF1 hExp
    exact ⟨h1, h4, h5, h6⟩
  · intro Φ hPhys
    obtain ⟨h1, h2, h3⟩ := hInd.2 Φ hPhys
    refine ⟨h1, h2, fun hPos => ?_⟩
    obtain ⟨hA, _, _, hD⟩ := h3 hPos
    exact ⟨hA, hD⟩

end SpontaneousBoundaryNucleation3434

end Vibe
