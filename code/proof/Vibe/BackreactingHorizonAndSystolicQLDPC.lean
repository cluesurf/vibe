module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.Deriv.Basic
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.ZMod.Basic

import Mathlib.Analysis.Calculus.Deriv.Add
import Mathlib.Analysis.Calculus.Deriv.Inv
import Mathlib.Analysis.Calculus.Deriv.Mul
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Dynamically Backreacting Regular Horizon and Systole-Certified 4D Hyperbolic qLDPC

Scope: Constructive formalization of five structural pillars accompanying the pure-Rust engine
`code/compute/physics/backreacting-horizon-systolic-qldpc-rust/`, the TypeScript engine
`code/physics/backreacting-horizon-and-systolic-qldpc.ts`, and the fail-closed verification suite
`test/verify/backreacting-horizon-and-systolic-qldpc.ts`:
1. Discrete closed-loop Hayward backreaction `M_{t+1} = max(M_crit, M_t - kappa * Phi_t)`:
   monotone mass decay bounded below by the extremal mass `M_crit = (3 sqrt 3 / 4) l_0 > 0`,
   exact global nonsingular Kretschmann curvature ceiling `0 < K_H(M, l_0, r) <= 24 / l_0^4`, and
   exact extremal zero-temperature coalescence `f_H(M_crit, l_0, sqrt 3 l_0) = 0` with vanishing
   surface gravity `f_H'(M_crit, l_0, sqrt 3 l_0) = 0`.
2. Fine-grained unitary Page curve turnover and subadditivity bound `S_rad(t) <= min(n_rad(t), n_BH(t))`
   with exact Schmidt binary purity, extremal-remnant plateau ceiling `S_rad(t_end) <= n_rem` when a
   nonzero Hayward remnant remains, exact return to `0` at complete zero-remnant evaporation, strict
   separation from non-unitary Hawking trace-out divergence past Page time, and the stylized asymptotic
   Hayden-Preskill coherent-information threshold flip between old and young black holes (the subadditivity
   ceiling is stated as a structural hypothesis in Lean and verified on live 512-dimensional pure states
   in Rust and TypeScript).
3. Exact rational sign dichotomy for the flat-space overlap Lichnerowicz diagnostic under the 4D
   Seeley-DeWitt Weyl fermion weight `w_Weyl(r_lich) = -2 + 3 * r_lich` (continuum covariant-Laplacian
   curvature `-2` plus lattice Lichnerowicz shift `+3 * r_lich`), proving `Spin(10)` scalar threshold
   `N_0,min(r_lich) = 276 - 144 * r_lich` and showing that bare fermions, `SM + 3 nu_R`, `Spin(10) 10_H`,
   `220_H`, and `307_H` all stay strictly negative across the measured negative Lichnerowicz window
   `r_lich in [-9/10, -1/4]`.
4. Exact `ZMod 3` CSS chain-complex exactness (`H_X H_Z^T = 0`) and single-shot meta-check
   invariance (`M_X (H_X e + delta) = M_X delta`, zero false positives on clean syndromes), plus
   an explicit 4-simplex chain complex witness verifying `d_1 d_2 = 0`, `d_2 d_3 = 0`, `d_3 d_4 = 0`.
5. Exact deck-group orbit-reduction soundness for exhaustive low-weight logical exclusion, paired
   with a kernel-verified separation between a weight-4-free `GF(3)` CSS code (`d_Z >= 5`, zero
   non-stabilizer logicals of Hamming weight `<= 4`) and a defective CSS cover containing an
   explicit weight-4 `Z`-logical witness.
Does not prove: Full continuum 4D non-perturbative quantum gravity (the coupled horizon-bath
dynamics is a Tier B semi-classical/effective backreaction model), microscopic emergence of
black-hole evaporation directly from unmodified bare `U`, full curved-background lattice evaluation
of the covariant-Laplacian geometric curvature weight `w_geom` in overlap induced gravity (Tier C open),
4D Brillouin-zone quadrature inside Lean, deriving von Neumann subadditivity directly from reduced
density matrices inside Lean, an infinite asymptotic power-law distance family `d = Theta(n^alpha)`
as `n -> infinity`, or an infinite-volume single-shot circuit threshold theorem.

Five unconditional public headline theorems in `Vibe.BackreactingHorizonAndSystolicQLDPC`:
1. `thm_bhsq_hayward_backreaction_monotone_and_extremal_regular`
2. `thm_bhsq_unitary_page_turnover_and_subadditivity_bound`
3. `thm_bhsq_curved_overlap_spin10_effective_sign_dichotomy`
4. `thm_bhsq_gf3_chain_complex_exactness_and_metacheck_sound`
5. `thm_bhsq_exhaustive_low_weight_logical_exclusion_certificate`
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace BackreactingHorizonAndSystolicQLDPC

/-! ## Section 1: Closed-Loop Hayward Backreaction Monotonicity and Extremal Regularity -/

/-- Exact Hayward extremal critical mass `M_crit = (3 √3 / 4) l₀`. -/
noncomputable def bhsqHaywardCritMass (l0 : ℝ) : ℝ :=
  (3 * Real.sqrt 3 / 4) * l0

/-- Hayward regular black-hole metric lapse `f_H(M, l₀, r) = 1 - 2 M r² / (r³ + 2 M l₀²)`. -/
noncomputable def bhsqHaywardLapse (M l0 r : ℝ) : ℝ :=
  1 - (2 * M * r ^ 2) / (r ^ 3 + 2 * M * l0 ^ 2)

/-- Exact Hayward Kretschmann scalar `K_H(M, l₀, r) = R_{abcd} R^{abcd}`. -/
noncomputable def bhsqHaywardKretschmann (M l0 r : ℝ) : ℝ :=
  let x := r ^ 3
  let b := 2 * M * l0 ^ 2
  48 * M ^ 2 *
    (x ^ 4 - 4 * x ^ 3 * b + 18 * x ^ 2 * b ^ 2 - 2 * x * b ^ 3 + 2 * b ^ 4) /
    (x + b) ^ 6

/-- One beat of the closed-loop dynamical horizon mass update
    `M_{t+1} = max(M_crit, M_t - κ Φ_out(t))`. -/
noncomputable def bhsqMassStep (mCrit kappa flux mCur : ℝ) : ℝ :=
  max mCrit (mCur - kappa * flux)

/-- Discrete trajectory generated by `M(0) = M₀` and `M(t+1) = max(M_crit, M(t) - κ Φ(t))`. -/
noncomputable def bhsqMassTrajectory (m0 mCrit kappa : ℝ) (flux : ℕ → ℝ) : ℕ → ℝ
  | 0 => m0
  | t + 1 => bhsqMassStep mCrit kappa (flux t) (bhsqMassTrajectory m0 mCrit kappa flux t)

private theorem bhsq_kret_poly_pos (x b : ℝ) (hb : 0 < b) :
    0 < x ^ 4 - 4 * x ^ 3 * b + 18 * x ^ 2 * b ^ 2 - 2 * x * b ^ 3 + 2 * b ^ 4 := by
  have hId :
      x ^ 4 - 4 * x ^ 3 * b + 18 * x ^ 2 * b ^ 2 - 2 * x * b ^ 3 + 2 * b ^ 4 =
      x ^ 2 * (x - 2 * b) ^ 2 + b ^ 2 * (13 * x ^ 2 + (x - b) ^ 2 + b ^ 2) := by ring
  rw [hId]
  have h1 : 0 ≤ x ^ 2 * (x - 2 * b) ^ 2 := by positivity
  have h2 : 0 < b ^ 2 * (13 * x ^ 2 + (x - b) ^ 2 + b ^ 2) := by positivity
  linarith

private theorem bhsq_kret_ceiling_poly (x b : ℝ) (hx : 0 ≤ x) (hb : 0 ≤ b) :
    b ^ 2 * (x ^ 4 - 4 * x ^ 3 * b + 18 * x ^ 2 * b ^ 2 - 2 * x * b ^ 3 + 2 * b ^ 4) ≤
      2 * (x + b) ^ 6 := by
  have hDiff :
      2 * (x + b) ^ 6 -
        b ^ 2 * (x ^ 4 - 4 * x ^ 3 * b + 18 * x ^ 2 * b ^ 2 - 2 * x * b ^ 3 + 2 * b ^ 4) =
      2 * x ^ 6 + 12 * x ^ 5 * b + 29 * x ^ 4 * b ^ 2 + 44 * x ^ 3 * b ^ 3 +
        12 * x ^ 2 * b ^ 4 + 14 * x * b ^ 5 := by ring
  have hNonneg :
      0 ≤ 2 * x ^ 6 + 12 * x ^ 5 * b + 29 * x ^ 4 * b ^ 2 + 44 * x ^ 3 * b ^ 3 +
        12 * x ^ 2 * b ^ 4 + 14 * x * b ^ 5 := by positivity
  linarith

private theorem bhsq_traj_ge_crit (m0 mCrit kappa : ℝ) (flux : ℕ → ℝ)
    (hm0 : mCrit ≤ m0) (t : ℕ) :
    mCrit ≤ bhsqMassTrajectory m0 mCrit kappa flux t := by
  cases t with
  | zero => exact hm0
  | succ k => exact le_max_left mCrit _

private theorem bhsq_traj_step_le (m0 mCrit kappa : ℝ) (flux : ℕ → ℝ)
    (hm0 : mCrit ≤ m0) (hkap : 0 ≤ kappa) (hflux : ∀ t, 0 ≤ flux t) (t : ℕ) :
    bhsqMassTrajectory m0 mCrit kappa flux (t + 1) ≤
      bhsqMassTrajectory m0 mCrit kappa flux t := by
  have hGe := bhsq_traj_ge_crit m0 mCrit kappa flux hm0 t
  have hProd : 0 ≤ kappa * flux t := mul_nonneg hkap (hflux t)
  show max mCrit (bhsqMassTrajectory m0 mCrit kappa flux t - kappa * flux t) ≤
    bhsqMassTrajectory m0 mCrit kappa flux t
  exact max_le hGe (by linarith)

private theorem bhsq_traj_antitone (m0 mCrit kappa : ℝ) (flux : ℕ → ℝ)
    (hm0 : mCrit ≤ m0) (hkap : 0 ≤ kappa) (hflux : ∀ t, 0 ≤ flux t)
    {t₁ t₂ : ℕ} (hle : t₁ ≤ t₂) :
    bhsqMassTrajectory m0 mCrit kappa flux t₂ ≤
      bhsqMassTrajectory m0 mCrit kappa flux t₁ := by
  induction hle with
  | refl => exact le_rfl
  | step _ ih => exact le_trans (bhsq_traj_step_le m0 mCrit kappa flux hm0 hkap hflux _) ih

/-- **Headline Theorem 1 (Closed-Loop Hayward Backreaction Monotonicity and Extremal Regularity):**
    For any initial mass `M₀ ≥ M_crit > 0`, coupling `κ ≥ 0`, and nonnegative outgoing flux
    `Φ(t) ≥ 0`:
    1. Every beat preserves the extremal floor `M_crit ≤ M(t)`, decays monotonically
       `M(t + 1) ≤ M(t)` (hence `t₁ ≤ t₂ → M(t₂) ≤ M(t₁)`), and satisfies the step budget
       `0 ≤ M(t) - M(t + 1) ≤ κ Φ(t)`.
    2. For every `M > 0`, `l₀ > 0`, and `r ≥ 0`, the Hayward Kretschmann invariant hits
       `K_H(M, l₀, 0) = 24 / l₀⁴` at the core and satisfies the strict global nonsingular bound
       `0 < K_H(M, l₀, r) ≤ 24 / l₀⁴`.
    3. At the extremal regular core `M = M_crit = (3 √3 / 4) l₀`, the outer and inner horizons
       coalesce at `r_ext = √3 l₀` with `f_H(M_crit, l₀, r_ext) = 0` AND vanishing radial
       derivative `HasDerivAt (bhsqHaywardLapse M_crit l₀) 0 r_ext` (zero surface gravity and
       zero Hawking temperature `T_H = 0`). -/
theorem thm_bhsq_hayward_backreaction_monotone_and_extremal_regular :
    (∀ (m0 mCrit kappa : ℝ) (flux : ℕ → ℝ),
      0 < mCrit → mCrit ≤ m0 → 0 ≤ kappa → (∀ t, 0 ≤ flux t) →
      (∀ t, mCrit ≤ bhsqMassTrajectory m0 mCrit kappa flux t) ∧
      (∀ t, bhsqMassTrajectory m0 mCrit kappa flux (t + 1) ≤
            bhsqMassTrajectory m0 mCrit kappa flux t) ∧
      (∀ t₁ t₂, t₁ ≤ t₂ →
        bhsqMassTrajectory m0 mCrit kappa flux t₂ ≤
        bhsqMassTrajectory m0 mCrit kappa flux t₁) ∧
      (∀ t, 0 ≤ bhsqMassTrajectory m0 mCrit kappa flux t -
                bhsqMassTrajectory m0 mCrit kappa flux (t + 1) ∧
            bhsqMassTrajectory m0 mCrit kappa flux t -
              bhsqMassTrajectory m0 mCrit kappa flux (t + 1) ≤ kappa * flux t)) ∧
    (∀ M l0 : ℝ, 0 < M → 0 < l0 →
      bhsqHaywardKretschmann M l0 0 = 24 / l0 ^ 4 ∧
      ∀ r : ℝ, 0 ≤ r →
        0 < bhsqHaywardKretschmann M l0 r ∧ bhsqHaywardKretschmann M l0 r ≤ 24 / l0 ^ 4) ∧
    (∀ l0 : ℝ, 0 < l0 →
      bhsqHaywardLapse (bhsqHaywardCritMass l0) l0 (Real.sqrt 3 * l0) = 0 ∧
      HasDerivAt (bhsqHaywardLapse (bhsqHaywardCritMass l0) l0) 0 (Real.sqrt 3 * l0)) := by
  have hSq3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hS3Pos : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  refine ⟨?_, ?_, ?_⟩
  · intro m0 mCrit kappa flux _ hm0 hkap hflux
    refine ⟨bhsq_traj_ge_crit m0 mCrit kappa flux hm0,
            bhsq_traj_step_le m0 mCrit kappa flux hm0 hkap hflux,
            fun _ _ hle => bhsq_traj_antitone m0 mCrit kappa flux hm0 hkap hflux hle,
            ?_⟩
    intro t
    have hStep := bhsq_traj_step_le m0 mCrit kappa flux hm0 hkap hflux t
    have hMax : bhsqMassTrajectory m0 mCrit kappa flux t - kappa * flux t ≤
        bhsqMassTrajectory m0 mCrit kappa flux (t + 1) :=
      le_max_right mCrit _
    exact ⟨by linarith, by linarith⟩
  · intro M l0 hM hl0
    have hMNe : M ≠ 0 := ne_of_gt hM
    have hl0Ne : l0 ≠ 0 := ne_of_gt hl0
    refine ⟨?_, ?_⟩
    · unfold bhsqHaywardKretschmann
      field_simp [hMNe, hl0Ne]
      ring
    · intro r hr
      unfold bhsqHaywardKretschmann
      set x := r ^ 3
      set b := 2 * M * l0 ^ 2
      have hx : 0 ≤ x := by positivity
      have hb : 0 < b := by positivity
      have hDen : 0 < (x + b) ^ 6 := by positivity
      have hPolyPos := bhsq_kret_poly_pos x b hb
      have hPolyLe := bhsq_kret_ceiling_poly x b hx (le_of_lt hb)
      constructor
      · exact div_pos (by positivity) hDen
      · have hl04 : 0 < l0 ^ 4 := by positivity
        rw [div_le_div_iff₀ hDen hl04]
        have hLHS :
            48 * M ^ 2 *
              (x ^ 4 - 4 * x ^ 3 * b + 18 * x ^ 2 * b ^ 2 - 2 * x * b ^ 3 + 2 * b ^ 4) * l0 ^ 4 =
            12 * (b ^ 2 *
              (x ^ 4 - 4 * x ^ 3 * b + 18 * x ^ 2 * b ^ 2 - 2 * x * b ^ 3 + 2 * b ^ 4)) := by
          simp only [b]; ring
        have hRHS : 24 * (x + b) ^ 6 = 12 * (2 * (x + b) ^ 6) := by ring
        rw [hLHS, hRHS]
        linarith
  · intro l0 hl0
    set Mc := bhsqHaywardCritMass l0
    set re := Real.sqrt 3 * l0
    have hMcPos : 0 < Mc := by unfold Mc bhsqHaywardCritMass; positivity
    have hDenPos : 0 < re ^ 3 + 2 * Mc * l0 ^ 2 := by positivity
    have hDenNe : re ^ 3 + 2 * Mc * l0 ^ 2 ≠ 0 := ne_of_gt hDenPos
    have hCubeEq : re ^ 3 = 4 * Mc * l0 ^ 2 := by
      unfold Mc bhsqHaywardCritMass re
      calc (Real.sqrt 3 * l0) ^ 3 = Real.sqrt 3 ^ 2 * Real.sqrt 3 * l0 ^ 3 := by ring
        _ = 3 * Real.sqrt 3 * l0 ^ 3 := by rw [hSq3]
        _ = 4 * ((3 * Real.sqrt 3 / 4) * l0) * l0 ^ 2 := by ring
    refine ⟨?_, ?_⟩
    · unfold bhsqHaywardLapse
      rw [sub_eq_zero, eq_div_iff hDenNe, one_mul]
      calc re ^ 3 + 2 * Mc * l0 ^ 2 = 4 * Mc * l0 ^ 2 + 2 * Mc * l0 ^ 2 := by rw [hCubeEq]
        _ = 2 * Mc * (3 * l0 ^ 2) := by ring
        _ = 2 * Mc * (Real.sqrt 3 ^ 2 * l0 ^ 2) := by rw [hSq3]
        _ = 2 * Mc * re ^ 2 := by simp only [re]; ring
    · unfold bhsqHaywardLapse
      have hNum : HasDerivAt (fun r : ℝ => 2 * Mc * r ^ 2) (4 * Mc * re) re := by
        have h1 : HasDerivAt (fun r : ℝ => r ^ 2) ((2 : ℕ) * re ^ (2 - 1)) re :=
          hasDerivAt_pow 2 re
        have h2 := h1.const_mul (2 * Mc)
        convert h2 using 1
        ring
      have hDen : HasDerivAt (fun r : ℝ => r ^ 3 + 2 * Mc * l0 ^ 2) (3 * re ^ 2) re := by
        have h1 : HasDerivAt (fun r : ℝ => r ^ 3) ((3 : ℕ) * re ^ (3 - 1)) re :=
          hasDerivAt_pow 3 re
        have h2 := h1.add_const (2 * Mc * l0 ^ 2)
        convert h2 using 1
      have hDiv := hNum.fun_div hDen hDenNe
      have hSub := hDiv.const_sub 1
      have hZero :
          -(4 * Mc * re * (re ^ 3 + 2 * Mc * l0 ^ 2) - 2 * Mc * re ^ 2 * (3 * re ^ 2)) /
            (re ^ 3 + 2 * Mc * l0 ^ 2) ^ 2 = 0 := by
        have hNumZero :
            4 * Mc * re * (re ^ 3 + 2 * Mc * l0 ^ 2) - 2 * Mc * re ^ 2 * (3 * re ^ 2) = 0 := by
          calc 4 * Mc * re * (re ^ 3 + 2 * Mc * l0 ^ 2) - 2 * Mc * re ^ 2 * (3 * re ^ 2)
              = 2 * Mc * re * (4 * Mc * l0 ^ 2 - re ^ 3) := by ring
            _ = 2 * Mc * re * (4 * Mc * l0 ^ 2 - 4 * Mc * l0 ^ 2) := by rw [hCubeEq]
            _ = 0 := by ring
        rw [hNumZero, neg_zero, zero_div]
      have hSub0 :
          HasDerivAt (fun r : ℝ => 1 - (2 * Mc * r ^ 2) / (r ^ 3 + 2 * Mc * l0 ^ 2)) 0 re := by
        have hEq :
            -(4 * Mc * re * (re ^ 3 + 2 * Mc * l0 ^ 2) - 2 * Mc * re ^ 2 * (3 * re ^ 2)) /
              (re ^ 3 + 2 * Mc * l0 ^ 2) ^ 2 =
            -((4 * Mc * re * (re ^ 3 + 2 * Mc * l0 ^ 2) - 2 * Mc * re ^ 2 * (3 * re ^ 2)) /
              (re ^ 3 + 2 * Mc * l0 ^ 2) ^ 2) := by ring
        rw [← hEq, hZero] at hSub
        exact hSub
      exact hSub0

/-! ## Section 2: Unitary Page Turnover, Schmidt Purity, and Hayden-Preskill Coherent Info -/

/-- Unitary fine-grained Page entropy envelope `min(n_rad, n_tot - n_rad)`. -/
noncomputable def bhsqPageCeiling (nTot nRad : ℝ) : ℝ :=
  min nRad (nTot - nRad)

/-- Non-unitary Hawking thermal trace-out entropy `S_Hawking(n_rad) = n_rad`. -/
def bhsqHawkingEntropy (nRad : ℝ) : ℝ :=
  nRad

/-- Binary Schmidt subsystem purity `Tr(ρ²) = p² + (1 - p)²`. -/
def bhsqBinaryPurity (p : ℝ) : ℝ :=
  p ^ 2 + (1 - p) ^ 2

/-- Page-level Hayden-Preskill coherent information `I_c(R ⟩ E ∪ Rad_late)` for a 1-qubit diary
    dropped into a black hole with `n_B` internal qubits, `n_E` early radiation qubits, and
    `k` late emitted qubits (`0 ≤ k ≤ n_B + 1`). -/
noncomputable def bhsqHaydenPreskillCoherentInfo (nB nE k : ℝ) : ℝ :=
  min (nE + k) (nB + 2 - k) - min (1 + nE + k) (nB + 1 - k)

/-- **Headline Theorem 2 (Unitary Page Turnover, Extremal-Remnant Ceiling, and Hayden-Preskill Flip):**
    Scope note: Part (2) derives the Page turnover, remnant plateau ceiling, and Hawking trace-out
    separation structurally from the unitary subadditivity hypothesis
    `0 ≤ S_rad(t) ≤ min(n_rad(t), n_tot - n_rad(t))` (verified numerically on 512-dimensional
    unitary pure states in Rust and TypeScript rather than constructed from reduced density matrices
    inside Lean). Part (3) formalizes the stylized asymptotic Page-entropy Hayden-Preskill formula
    `bhsqHaydenPreskillCoherentInfo` (while Rust and TypeScript evaluate exact Petz recovery
    fidelities directly on the 256-dimensional 8-qubit scrambled pure state).
    1. Exact binary Schmidt purity: for every `p ∈ [0, 1]`, `Tr(ρ²) = 1 - 2 p (1 - p) ≤ 1`, with
       `Tr(ρ²) = 1` iff `p = 0 ∨ p = 1` (exact disentanglement).
    2. For any `n_tot > 0` and any fine-grained radiation entropy `S_rad(t)` obeying unitary
       subadditivity `0 ≤ S_rad(t) ≤ min(n_rad(t), n_tot - n_rad(t))` with `0 ≤ n_rad(t) ≤ n_tot`:
       - initial entropy vanishes (`n_rad(0) = 0 → S_rad(0) = 0`),
       - every beat stays below the Page peak (`S_rad(t) ≤ n_tot / 2`),
       - extremal Hayward remnant endpoint (`0 < n_rem < n_tot / 2`, `n_rad(t_end) = n_tot - n_rem`):
         `S_rad(t_end) ≤ n_rem < n_tot / 2 < n_tot - n_rem = S_Hawking(t_end)` (turnover onto a
         remnant-bounded plateau rather than artificial zero),
       - complete zero-remnant evaporation (`n_rad(T) = n_tot`): `S_rad(T) = 0` and
         `S_Hawking(n_tot) - S_rad(T) = n_tot > 0`,
       - every post-Page beat strictly separates from the non-unitary Hawking trace-out control.
    3. Stylized asymptotic Hayden-Preskill coherent-information threshold: for an old black hole
       (`n_E = n_B ≥ 1`), `I_c = -1` at `k = 0` and flips immediately to `I_c = +1` for every
       `1 ≤ k ≤ n_B + 1`, whereas for a young black hole (`n_E = 0`), `I_c = -1` throughout
       `0 ≤ k ≤ n_B / 2`. -/
theorem thm_bhsq_unitary_page_turnover_and_subadditivity_bound :
    (∀ p : ℝ, 0 ≤ p → p ≤ 1 →
      bhsqBinaryPurity p = 1 - 2 * p * (1 - p) ∧
      bhsqBinaryPurity p ≤ 1 ∧
      (bhsqBinaryPurity p = 1 ↔ p = 0 ∨ p = 1)) ∧
    (∀ (nTot : ℝ) (nRad sRad : ℝ → ℝ),
      0 < nTot →
      (∀ t, 0 ≤ nRad t ∧ nRad t ≤ nTot) →
      (∀ t, 0 ≤ sRad t ∧ sRad t ≤ bhsqPageCeiling nTot (nRad t)) →
      (∀ t₀, nRad t₀ = 0 → sRad t₀ = 0) ∧
      (∀ t, sRad t ≤ nTot / 2) ∧
      (∀ tRem nRem, 0 < nRem → nRem < nTot / 2 → nRad tRem = nTot - nRem →
        sRad tRem ≤ nRem ∧ sRad tRem < nTot / 2 ∧ nTot / 2 < bhsqHawkingEntropy (nRad tRem) ∧
        nTot - 2 * nRem ≤ bhsqHawkingEntropy (nRad tRem) - sRad tRem) ∧
      (∀ tF, nRad tF = nTot → sRad tF = 0 ∧ bhsqHawkingEntropy (nRad tF) - sRad tF = nTot) ∧
      (∀ t, nTot / 2 < nRad t →
        sRad t ≤ nTot - nRad t ∧ sRad t < nTot / 2 ∧ nTot / 2 < bhsqHawkingEntropy (nRad t))) ∧
    (∀ nB : ℝ, 1 ≤ nB →
      bhsqHaydenPreskillCoherentInfo nB nB 0 = -1 ∧
      (∀ k : ℝ, 1 ≤ k → k ≤ nB + 1 → bhsqHaydenPreskillCoherentInfo nB nB k = 1) ∧
      (∀ k : ℝ, 0 ≤ k → k ≤ nB / 2 → bhsqHaydenPreskillCoherentInfo nB 0 k = -1)) := by
  refine ⟨?_, ?_, ?_⟩
  · intro p hp0 hp1
    unfold bhsqBinaryPurity
    have hId : p ^ 2 + (1 - p) ^ 2 = 1 - 2 * p * (1 - p) := by ring
    refine ⟨hId, ?_, ?_⟩
    · nlinarith
    · rw [hId]
      constructor
      · intro hEq
        have hProd : p * (1 - p) = 0 := by linarith
        rcases mul_eq_zero.mp hProd with h0 | h1
        · exact Or.inl h0
        · exact Or.inr (by linarith)
      · intro hDisj
        rcases hDisj with rfl | rfl <;> norm_num
  · intro nTot nRad sRad _ _ hBound
    refine ⟨?_, ?_, ?_, ?_, ?_⟩
    · intro t₀ h0
      have ⟨hLo, hHi⟩ := hBound t₀
      unfold bhsqPageCeiling at hHi
      have hLe : sRad t₀ ≤ nRad t₀ := le_trans hHi (min_le_left _ _)
      linarith
    · intro t
      have hHi := (hBound t).2
      unfold bhsqPageCeiling at hHi
      have h1 : sRad t ≤ nRad t := le_trans hHi (min_le_left _ _)
      have h2 : sRad t ≤ nTot - nRad t := le_trans hHi (min_le_right _ _)
      linarith
    · intro tRem nRem hRemPos hRemHalf hRadRem
      have hHi := (hBound tRem).2
      unfold bhsqPageCeiling at hHi
      have hLe : sRad tRem ≤ nTot - nRad tRem := le_trans hHi (min_le_right _ _)
      unfold bhsqHawkingEntropy
      exact ⟨by linarith, by linarith, by linarith, by linarith⟩
    · intro tF hF
      have ⟨hLo, hHi⟩ := hBound tF
      unfold bhsqPageCeiling at hHi
      have hLe : sRad tF ≤ nTot - nRad tF := le_trans hHi (min_le_right _ _)
      have hZero : sRad tF = 0 := by linarith
      unfold bhsqHawkingEntropy
      exact ⟨hZero, by linarith⟩
    · intro t hPost
      have hHi := (hBound t).2
      unfold bhsqPageCeiling at hHi
      have hRem : sRad t ≤ nTot - nRad t := le_trans hHi (min_le_right _ _)
      unfold bhsqHawkingEntropy
      exact ⟨hRem, by linarith, hPost⟩
  · intro nB hnB
    unfold bhsqHaydenPreskillCoherentInfo
    refine ⟨?_, ?_, ?_⟩
    · rw [min_eq_left (by linarith), min_eq_left (by linarith)]
      ring
    · intro k hk1 hkHi
      rw [min_eq_right (by linarith), min_eq_right (by linarith)]
      ring
    · intro k hk0 hkHalf
      rw [min_eq_left (by linarith), min_eq_left (by linarith)]
      ring

/-! ## Section 3: Lichnerowicz-Shift `w_Weyl = -2 + 3 * r_lich` Induced-Gravity Sign Dichotomy -/

/-- Full 4D Seeley-DeWitt Weyl fermion weight decomposing into the continuum covariant-Laplacian
    geometric curvature term (`-2`) plus the Lichnerowicz scalar shift (`+3 · r_lich`):
    `w_Weyl(r_lich) = -2 + 3 · r_lich` (calibrating to `w_Weyl(1) = +1` in the continuum IR).
    Note: computing the curved-background lattice geometric term `w_geom` remains Tier C open. -/
def bhsqWeylWeightRat (rLich : ℚ) : ℚ :=
  -2 + 3 * rLich

/-- Exact rational Sakharov-Visser one-loop induced-gravity coefficient at minimal coupling `ξ = 0`
    under the continuum geometric curvature term `-2` plus lattice Lichnerowicz shift `+3 · r_lich`:
    `N_eff(N₀, N_Weyl, N₁, r_lich) = N₀ + N_Weyl · (-2 + 3 · r_lich) - 4 N₁`. -/
def bhsqNeffRat (n0 nWeyl n1 rLich : ℚ) : ℚ :=
  n0 + nWeyl * bhsqWeylWeightRat rLich - 4 * n1

/-- Exact minimum real scalar multiplicity `N₀,min(r_lich)` required for attractive `N_eff > 0`
    in `Spin(10)` (`N_Weyl = 48, N₁ = 45, ξ = 0`): `276 - 144 · r_lich`. -/
def bhsqSpin10MinScalarsRat (rLich : ℚ) : ℚ :=
  276 - 144 * rLich

/-- **Headline Theorem 3 (Lichnerowicz-Shift `w_Weyl = -2 + 3 r_lich` `Spin(10)` Sign Dichotomy):**
    Scope note: This theorem formalizes the exact rational sign dichotomy of
    `N_eff = N₀ + N_Weyl · (-2 + 3 r_lich) - 4 N₁`, combining the 4D continuum covariant-Laplacian
    curvature term `w_geom = -2` with the measured flat-space overlap Lichnerowicz ratio `r_lich`.
    Full curved-background lattice evaluation of `w_geom` remains explicitly Tier C open.
    1. Continuum IR calibration (`r_lich = 1`): `w_Weyl(1) = +1` and `N₀,min(1) = 132`.
    2. Bare fermions (`0, 16, 0` and `0, 48, 0`) stay repulsive (`N_eff < 0`) iff `r_lich < 2 / 3`.
    3. Exact `Spin(10)` (`N_Weyl = 48, N₁ = 45`) scalar threshold:
       `N_eff > 0 ↔ 276 - 144 · r_lich < N₀`, giving exact thresholds:
       - `SM + 3 ν_R` (`4, 48, 12`): `N_eff < 0 ↔ r_lich < 35 / 36`,
       - `Spin(10) 10_H` (`10, 48, 45`): `N_eff < 0 ↔ r_lich < 133 / 72`,
       - `Spin(10) 220_H` (`220, 48, 45`): `N_eff < 0 ↔ r_lich < 7 / 18`,
       - `Spin(10) 307_H` (`307, 48, 45`): `N_eff < 0 ↔ r_lich < -31 / 144`,
       - `Spin(10) 472_H` (`472, 48, 45`): `N_eff > 0 ↔ -49 / 36 < r_lich`.
    4. Across the entire measured negative Lichnerowicz scan bracket `-9 / 10 ≤ r_lich ≤ -1 / 4`
       (covering all `m₀ ∈ [0.25, 1.50]`, where `r_lich ∈ [-0.885153, -0.250380]`):
       `w_Weyl < -2`, `N₀,min ≥ 312`, and bare fermions, `SM + 3 ν_R`, `Spin(10) 10_H`,
       `Spin(10) 220_H`, AND `Spin(10) 307_H` are ALL strictly negative (`N_eff < 0`), while only
       `Spin(10) 472_H` stays strictly positive (`N_eff > 0`) under the continuum `w_geom = -2` ansatz. -/
theorem thm_bhsq_curved_overlap_spin10_effective_sign_dichotomy :
    (bhsqWeylWeightRat 1 = 1 ∧ bhsqSpin10MinScalarsRat 1 = 132) ∧
    (∀ rLich : ℚ,
      (bhsqNeffRat 0 16 0 rLich < 0 ↔ rLich < (2 : ℚ) / 3) ∧
      (bhsqNeffRat 0 48 0 rLich < 0 ↔ rLich < (2 : ℚ) / 3)) ∧
    (∀ n0 rLich : ℚ,
      0 < bhsqNeffRat n0 48 45 rLich ↔ bhsqSpin10MinScalarsRat rLich < n0) ∧
    (∀ rLich : ℚ,
      (bhsqNeffRat 4 48 12 rLich < 0 ↔ rLich < (35 : ℚ) / 36) ∧
      (bhsqNeffRat 10 48 45 rLich < 0 ↔ rLich < (133 : ℚ) / 72) ∧
      (bhsqNeffRat 220 48 45 rLich < 0 ↔ rLich < (7 : ℚ) / 18) ∧
      (bhsqNeffRat 307 48 45 rLich < 0 ↔ rLich < -((31 : ℚ) / 144)) ∧
      (0 < bhsqNeffRat 472 48 45 rLich ↔ -((49 : ℚ) / 36) < rLich)) ∧
    (∀ rLich : ℚ, -((9 : ℚ) / 10) ≤ rLich → rLich ≤ -((1 : ℚ) / 4) →
      bhsqWeylWeightRat rLich < -2 ∧
      (312 : ℚ) ≤ bhsqSpin10MinScalarsRat rLich ∧
      bhsqNeffRat 0 16 0 rLich < 0 ∧
      bhsqNeffRat 0 48 0 rLich < 0 ∧
      bhsqNeffRat 4 48 12 rLich < 0 ∧
      bhsqNeffRat 10 48 45 rLich < 0 ∧
      bhsqNeffRat 220 48 45 rLich < 0 ∧
      bhsqNeffRat 307 48 45 rLich < 0 ∧
      0 < bhsqNeffRat 472 48 45 rLich) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · unfold bhsqWeylWeightRat bhsqSpin10MinScalarsRat
    constructor <;> norm_num
  · intro rLich
    unfold bhsqNeffRat bhsqWeylWeightRat
    exact ⟨⟨fun h => by linarith, fun h => by linarith⟩,
           ⟨fun h => by linarith, fun h => by linarith⟩⟩
  · intro n0 rLich
    unfold bhsqNeffRat bhsqWeylWeightRat bhsqSpin10MinScalarsRat
    exact ⟨fun h => by linarith, fun h => by linarith⟩
  · intro rLich
    unfold bhsqNeffRat bhsqWeylWeightRat
    exact ⟨⟨fun h => by linarith, fun h => by linarith⟩,
           ⟨fun h => by linarith, fun h => by linarith⟩,
           ⟨fun h => by linarith, fun h => by linarith⟩,
           ⟨fun h => by linarith, fun h => by linarith⟩,
           ⟨fun h => by linarith, fun h => by linarith⟩⟩
  · intro rLich hLo hHi
    unfold bhsqNeffRat bhsqWeylWeightRat bhsqSpin10MinScalarsRat
    refine ⟨by linarith, by linarith, by linarith, by linarith, by linarith,
            by linarith, by linarith, by linarith, by linarith⟩

/-! ## Section 4: `ZMod 3` CSS Chain-Complex Exactness and Single-Shot Meta-Check Soundness -/

/-- Matrix-vector product `(A v)_i = ∑_j A i j · v j` over `ZMod 3`. -/
def matVecMul3 {m n : ℕ} (A : Fin m → Fin n → ZMod 3) (v : Fin n → ZMod 3) : Fin m → ZMod 3 :=
  fun i => ∑ j : Fin n, A i j * v j

/-- Matrix-matrix product `(A B)_{i, j} = ∑_r A i r · B r j` over `ZMod 3`. -/
def matMul3 {m k n : ℕ} (A : Fin m → Fin k → ZMod 3) (B : Fin k → Fin n → ZMod 3) :
    Fin m → Fin n → ZMod 3 :=
  fun i j => ∑ r : Fin k, A i r * B r j

/-- Matrix transpose over `ZMod 3`. -/
def transpose3 {m n : ℕ} (A : Fin m → Fin n → ZMod 3) : Fin n → Fin m → ZMod 3 :=
  fun j i => A i j

private theorem matVecMul3_add {m n : ℕ} (A : Fin m → Fin n → ZMod 3)
    (v w : Fin n → ZMod 3) :
    matVecMul3 A (fun j => v j + w j) = fun i => matVecMul3 A v i + matVecMul3 A w i := by
  funext i
  unfold matVecMul3
  simp only [mul_add, Finset.sum_add_distrib]

private theorem matVecMul3_assoc {m k n : ℕ}
    (A : Fin m → Fin k → ZMod 3) (B : Fin k → Fin n → ZMod 3) (v : Fin n → ZMod 3) :
    matVecMul3 A (matVecMul3 B v) = matVecMul3 (matMul3 A B) v := by
  funext i
  unfold matVecMul3 matMul3
  simp only [Finset.mul_sum, Finset.sum_mul, ← mul_assoc]
  exact Finset.sum_comm

private theorem matVecMul3_zero_mat {m n : ℕ} (v : Fin n → ZMod 3) :
    matVecMul3 (fun (_ : Fin m) (_ : Fin n) => (0 : ZMod 3)) v = 0 := by
  funext i
  unfold matVecMul3
  simp

/-- Explicit simplicial 4-simplex `Δ⁴` boundary operators `∂₁, ∂₂, ∂₃, ∂₄` over `ZMod 3`
    with face vector `(5, 10, 10, 5, 1)`. -/
def simplex4Edges : Fin 10 → Fin 5 × Fin 5
  | 0 => (0, 1) | 1 => (0, 2) | 2 => (0, 3) | 3 => (0, 4) | 4 => (1, 2)
  | 5 => (1, 3) | 6 => (1, 4) | 7 => (2, 3) | 8 => (2, 4) | 9 => (3, 4)

def simplex4Faces : Fin 10 → Fin 5 × Fin 5 × Fin 5
  | 0 => (0, 1, 2) | 1 => (0, 1, 3) | 2 => (0, 1, 4) | 3 => (0, 2, 3) | 4 => (0, 2, 4)
  | 5 => (0, 3, 4) | 6 => (1, 2, 3) | 7 => (1, 2, 4) | 8 => (1, 3, 4) | 9 => (2, 3, 4)

def simplex4Tets : Fin 5 → Fin 5 × Fin 5 × Fin 5 × Fin 5
  | 0 => (1, 2, 3, 4) | 1 => (0, 2, 3, 4) | 2 => (0, 1, 3, 4)
  | 3 => (0, 1, 2, 4) | 4 => (0, 1, 2, 3)

def simplex4D1 : Fin 5 → Fin 10 → ZMod 3 := fun v e =>
  let (a, b) := simplex4Edges e
  if v = b then 1 else if v = a then 2 else 0

def simplex4D2 : Fin 10 → Fin 10 → ZMod 3 := fun e f =>
  let (a, b, c) := simplex4Faces f
  let ed := simplex4Edges e
  if ed = (b, c) then 1 else if ed = (a, c) then 2 else if ed = (a, b) then 1 else 0

def simplex4D3 : Fin 10 → Fin 5 → ZMod 3 := fun f t =>
  let (a, b, c, d) := simplex4Tets t
  let fa := simplex4Faces f
  if fa = (b, c, d) then 1
  else if fa = (a, c, d) then 2
  else if fa = (a, b, d) then 1
  else if fa = (a, b, c) then 2
  else 0

def simplex4D4 : Fin 5 → Fin 1 → ZMod 3 := fun t _ =>
  if t.val % 2 = 0 then 1 else 2

/-- **Headline Theorem 4 (`GF(3)` Chain-Complex Exactness and Single-Shot Meta-Check Soundness):**
    For arbitrary finite-dimensional `ZMod 3` CSS parity-check and meta-check matrices
    `(M_X, H_X, H_Z, M_Z)`:
    1. CSS orthogonality `H_X H_Zᵀ = 0` forces every `Z`-stabilizer `H_Zᵀ u` into `ker(H_X)` and
       leaves every `H_X`-syndrome invariant under stabilizer addition `H_X (e + H_Zᵀ u) = H_X e`.
    2. Meta-check exactness `M_X H_X = 0` forces exact single-shot meta-syndrome invariance
       `M_X (H_X e + δ) = M_X δ` for all data errors `e` and measurement faults `δ`: clean
       syndromes (`δ = 0`) vanish identically under `M_X`, and any nonzero meta-syndrome
       `M_X (H_X e + δ) ≠ 0` certifies a genuine measurement fault `δ ≠ 0` with zero false positives.
    3. Dual meta-check exactness `M_Z H_Z = 0` yields the symmetric invariance
       `M_Z (H_Z e + δ) = M_Z δ`.
    4. The explicit 4-simplex chain complex `(∂₁, ∂₂, ∂₃, ∂₄)` over `ZMod 3` satisfies exact
       boundary composition `∂₁ ∂₂ = 0`, `∂₂ ∂₃ = 0`, and `∂₃ ∂₄ = 0`. -/
theorem thm_bhsq_gf3_chain_complex_exactness_and_metacheck_sound :
    (∀ {mX n mZ : ℕ} (HX : Fin mX → Fin n → ZMod 3) (HZ : Fin mZ → Fin n → ZMod 3),
      matMul3 HX (transpose3 HZ) = (fun _ _ => 0) →
      (∀ u : Fin mZ → ZMod 3, matVecMul3 HX (matVecMul3 (transpose3 HZ) u) = 0) ∧
      (∀ (e : Fin n → ZMod 3) (u : Fin mZ → ZMod 3),
        matVecMul3 HX (fun q => e q + matVecMul3 (transpose3 HZ) u q) = matVecMul3 HX e)) ∧
    (∀ {m0 mX n : ℕ} (MX : Fin m0 → Fin mX → ZMod 3) (HX : Fin mX → Fin n → ZMod 3),
      matMul3 MX HX = (fun _ _ => 0) →
      (∀ (e : Fin n → ZMod 3) (δ : Fin mX → ZMod 3),
        matVecMul3 MX (fun c => matVecMul3 HX e c + δ c) = matVecMul3 MX δ) ∧
      (∀ e : Fin n → ZMod 3, matVecMul3 MX (matVecMul3 HX e) = 0) ∧
      (∀ (e : Fin n → ZMod 3) (δ : Fin mX → ZMod 3),
        matVecMul3 MX (fun c => matVecMul3 HX e c + δ c) ≠ 0 → δ ≠ 0)) ∧
    (∀ {m4 mZ n : ℕ} (MZ : Fin m4 → Fin mZ → ZMod 3) (HZ : Fin mZ → Fin n → ZMod 3),
      matMul3 MZ HZ = (fun _ _ => 0) →
      ∀ (e : Fin n → ZMod 3) (δ : Fin mZ → ZMod 3),
        matVecMul3 MZ (fun c => matVecMul3 HZ e c + δ c) = matVecMul3 MZ δ) ∧
    (matMul3 simplex4D1 simplex4D2 = (fun _ _ => 0) ∧
     matMul3 simplex4D2 simplex4D3 = (fun _ _ => 0) ∧
     matMul3 simplex4D3 simplex4D4 = (fun _ _ => 0)) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · intro mX n mZ HX HZ hOrth
    have hKill : ∀ u : Fin mZ → ZMod 3, matVecMul3 HX (matVecMul3 (transpose3 HZ) u) = 0 := by
      intro u
      rw [matVecMul3_assoc, hOrth, matVecMul3_zero_mat]
    refine ⟨hKill, ?_⟩
    intro e u
    rw [matVecMul3_add, hKill u]
    funext i
    simp
  · intro m0 mX n MX HX hMeta
    have hClean : ∀ e : Fin n → ZMod 3, matVecMul3 MX (matVecMul3 HX e) = 0 := by
      intro e
      rw [matVecMul3_assoc, hMeta, matVecMul3_zero_mat]
    have hInv : ∀ (e : Fin n → ZMod 3) (δ : Fin mX → ZMod 3),
        matVecMul3 MX (fun c => matVecMul3 HX e c + δ c) = matVecMul3 MX δ := by
      intro e δ
      rw [matVecMul3_add, hClean e]
      funext i
      simp
    refine ⟨hInv, hClean, ?_⟩
    intro e δ hNe hDelta0
    rw [hInv e δ, hDelta0] at hNe
    have hZ : matVecMul3 MX (0 : Fin mX → ZMod 3) = 0 := by
      funext i; unfold matVecMul3; simp
    exact hNe hZ
  · intro m4 mZ n MZ HZ hMeta e δ
    rw [matVecMul3_add, matVecMul3_assoc, hMeta, matVecMul3_zero_mat]
    funext i
    simp
  · exact ⟨by decide, by decide, by decide⟩

/-! ## Section 5: Exhaustive Low-Weight Logical Exclusion Certificate & Weight-4 Separation -/

/-- Exact Hamming weight of a `ZMod 3` codeword `v : Fin n → ZMod 3`. -/
def hammingWeight3 {n : ℕ} (v : Fin n → ZMod 3) : ℕ :=
  (Finset.univ.filter (fun i : Fin n => v i ≠ 0)).card

/-- A vector `v` is a nontrivial `Z`-logical of `(H_X, H_Z)` iff `H_X v = 0` and `v ∉ im(H_Zᵀ)`. -/
def isNonTrivialLogical3 {mX mZ n : ℕ}
    (HX : Fin mX → Fin n → ZMod 3) (HZ : Fin mZ → Fin n → ZMod 3) (v : Fin n → ZMod 3) : Prop :=
  matVecMul3 HX v = 0 ∧ ¬ ∃ u : Fin mZ → ZMod 3, matVecMul3 (transpose3 HZ) u = v

/-- Self-orthogonal `5 × 11` ternary Golay CSS parity-check matrix `H_golay` (`[[11, 1, 5]]_3`,
    rows are the 5 cyclic shifts of `[1, 2, 2, 2, 1, 0, 1, 0, 0, 0, 0]`). -/
def golayRowBase : Fin 11 → ZMod 3
  | 0 => 1 | 1 => 2 | 2 => 2 | 3 => 2 | 4 => 1 | 5 => 0 | 6 => 1
  | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0

def golayH : Fin 5 → Fin 11 → ZMod 3 := fun r c =>
  if r.val ≤ c.val then golayRowBase ⟨c.val - r.val, by omega⟩ else 0

/-- Exact unique extension of `(a0, a1, a2, a3, a4, a5)` to `ker(golayH)` via the upper-triangular
    pivot columns `6, 7, 8, 9, 10` (every entry on the diagonal is `1`). -/
def golayExtend6 (a0 a1 a2 a3 a4 a5 : ZMod 3) : Fin 11 → ZMod 3 :=
  let v6 : ZMod 3 := -(a0 + 2 * a1 + 2 * a2 + 2 * a3 + a4)
  let v7 : ZMod 3 := -(a1 + 2 * a2 + 2 * a3 + 2 * a4 + a5)
  let v8 : ZMod 3 := -(a2 + 2 * a3 + 2 * a4 + 2 * a5 + v6)
  let v9 : ZMod 3 := -(a3 + 2 * a4 + 2 * a5 + 2 * v6 + v7)
  let v10 : ZMod 3 := -(a4 + 2 * a5 + 2 * v6 + 2 * v7 + v8)
  fun i => match i with
    | ⟨0, _⟩ => a0 | ⟨1, _⟩ => a1 | ⟨2, _⟩ => a2 | ⟨3, _⟩ => a3
    | ⟨4, _⟩ => a4 | ⟨5, _⟩ => a5 | ⟨6, _⟩ => v6 | ⟨7, _⟩ => v7
    | ⟨8, _⟩ => v8 | ⟨9, _⟩ => v9 | ⟨10, _⟩ => v10

/-- Explicit weight-5 ternary Golay logical witness `g(x) = [2, 0, 1, 2, 1, 1, 0, 0, 0, 0, 0]`. -/
def golayWeight5Witness : Fin 11 → ZMod 3
  | 0 => 2 | 1 => 0 | 2 => 1 | 3 => 2 | 4 => 1 | 5 => 1
  | 6 => 0 | 7 => 0 | 8 => 0 | 9 => 0 | 10 => 0

/-- Defective quotient CSS negative control (`n = 8`, `H_X_bad H_Z_badᵀ = 0 mod 3`) admitting an
    explicit weight-4 `Z`-logical witness. -/
def badCoverHX : Fin 2 → Fin 8 → ZMod 3
  | 0, 0 => 1 | 0, 1 => 2 | 0, 4 => 1 | 0, 5 => 2
  | 1, 2 => 1 | 1, 3 => 2 | 1, 6 => 1 | 1, 7 => 2
  | _, _ => 0

def badCoverHZ : Fin 2 → Fin 8 → ZMod 3
  | 0, 0 => 1 | 0, 1 => 1 | 0, 2 => 1 | 0, 3 => 1
  | 0, 4 => 2 | 0, 5 => 2 | 0, 6 => 2 | 0, 7 => 2
  | 1, 0 => 1 | 1, 1 => 1 | 1, 2 => 2 | 1, 3 => 2
  | 1, 4 => 1 | 1, 5 => 1 | 1, 6 => 2 | 1, 7 => 2

def badCoverWeight4Witness : Fin 8 → ZMod 3
  | 0 => 1 | 1 => 1 | 2 => 1 | 3 => 1
  | 4 => 0 | 5 => 0 | 6 => 0 | 7 => 0

private theorem sum_fin11 {M : Type*} [AddCommMonoid M] (f : Fin 11 → M) :
    ∑ i : Fin 11, f i =
      f 0 + f 1 + f 2 + f 3 + f 4 + f 5 + f 6 + f 7 + f 8 + f 9 + f 10 := by
  simp only [Fin.sum_univ_succ, Fin.sum_univ_zero, add_zero]
  change f 0 + (f 1 + (f 2 + (f 3 + (f 4 + (f 5 + (f 6 + (f 7 + (f 8 + (f 9 + f 10))))))))) = _
  simp only [add_assoc]

private theorem golay_ker_eq_extend (v : Fin 11 → ZMod 3)
    (hKer : matVecMul3 golayH v = 0) :
    v = golayExtend6 (v 0) (v 1) (v 2) (v 3) (v 4) (v 5) := by
  have hRow : ∀ r : Fin 5, ∑ j : Fin 11, golayH r j * v j = 0 := fun r =>
    congrFun hKer r
  have hr0 := hRow 0
  have hr1 := hRow 1
  have hr2 := hRow 2
  have hr3 := hRow 3
  have hr4 := hRow 4
  rw [sum_fin11] at hr0 hr1 hr2 hr3 hr4
  norm_num [golayH, golayRowBase] at hr0 hr1 hr2 hr3 hr4
  have h6 : v 6 = -(v 0 + 2 * v 1 + 2 * v 2 + 2 * v 3 + v 4) := by
    apply eq_neg_of_add_eq_zero_right
    linear_combination hr0
  have h7 : v 7 = -(v 1 + 2 * v 2 + 2 * v 3 + 2 * v 4 + v 5) := by
    apply eq_neg_of_add_eq_zero_right
    linear_combination hr1
  have h8 : v 8 = -(v 2 + 2 * v 3 + 2 * v 4 + 2 * v 5 + v 6) := by
    apply eq_neg_of_add_eq_zero_right
    linear_combination hr2
  have h9 : v 9 = -(v 3 + 2 * v 4 + 2 * v 5 + 2 * v 6 + v 7) := by
    apply eq_neg_of_add_eq_zero_right
    linear_combination hr3
  have h10 : v 10 = -(v 4 + 2 * v 5 + 2 * v 6 + 2 * v 7 + v 8) := by
    apply eq_neg_of_add_eq_zero_right
    linear_combination hr4
  funext i
  fin_cases i
  · rfl
  · rfl
  · rfl
  · rfl
  · rfl
  · rfl
  · simpa [golayExtend6] using h6
  · simpa [golayExtend6] using h7
  · simpa [golayExtend6, h6] using h8
  · simpa [golayExtend6, h6, h7] using h9
  · simpa [golayExtend6, h6, h7, h8] using h10

private def nz1 (x : ZMod 3) : ℕ := if x = 0 then 0 else 1

private theorem hammingWeight3_eq_sum11 (v : Fin 11 → ZMod 3) :
    hammingWeight3 v =
      nz1 (v 0) + nz1 (v 1) + nz1 (v 2) + nz1 (v 3) + nz1 (v 4) + nz1 (v 5) +
      nz1 (v 6) + nz1 (v 7) + nz1 (v 8) + nz1 (v 9) + nz1 (v 10) := by
  unfold hammingWeight3 nz1
  rw [Finset.card_filter, sum_fin11]
  have hIf : ∀ x : ZMod 3, (if x ≠ 0 then (1 : ℕ) else 0) = if x = 0 then 0 else 1 := by
    intro x; by_cases hx : x = 0 <;> simp [hx]
  simp only [hIf]

private def golayWeightAt (a0 a1 a2 a3 a4 a5 : ZMod 3) : ℕ :=
  let v6 : ZMod 3 := -(a0 + 2 * a1 + 2 * a2 + 2 * a3 + a4)
  let v7 : ZMod 3 := -(a1 + 2 * a2 + 2 * a3 + 2 * a4 + a5)
  let v8 : ZMod 3 := -(a2 + 2 * a3 + 2 * a4 + 2 * a5 + v6)
  let v9 : ZMod 3 := -(a3 + 2 * a4 + 2 * a5 + 2 * v6 + v7)
  let v10 : ZMod 3 := -(a4 + 2 * a5 + 2 * v6 + 2 * v7 + v8)
  nz1 a0 + nz1 a1 + nz1 a2 + nz1 a3 + nz1 a4 + nz1 a5 +
    nz1 v6 + nz1 v7 + nz1 v8 + nz1 v9 + nz1 v10

private theorem golay_extend_min_weight_five_aux :
    ∀ a0 a1 a2 a3 a4 a5 : ZMod 3,
      (a0 = 0 ∧ a1 = 0 ∧ a2 = 0 ∧ a3 = 0 ∧ a4 = 0 ∧ a5 = 0) ∨
      5 ≤ golayWeightAt a0 a1 a2 a3 a4 a5 := by
  decide

private theorem golay_witness_not_stabilizer :
    ¬ ∃ u : Fin 5 → ZMod 3, matVecMul3 (transpose3 golayH) u = golayWeight5Witness := by
  rintro ⟨u, hu⟩
  have hAll : ∀ u0 u1 u2 u3 u4 : ZMod 3,
      ¬ (u0 = 2 ∧ 2 * u0 + u1 = 0 ∧ 2 * u0 + 2 * u1 + u2 = 1 ∧
         2 * u0 + 2 * u1 + 2 * u2 + u3 = 2 ∧ u0 + 2 * u1 + 2 * u2 + 2 * u3 + u4 = 1 ∧
         u1 + 2 * u2 + 2 * u3 + 2 * u4 = 1) := by
    decide
  have hc0 := congrFun hu 0
  have hc1 := congrFun hu 1
  have hc2 := congrFun hu 2
  have hc3 := congrFun hu 3
  have hc4 := congrFun hu 4
  have hc5 := congrFun hu 5
  simp only [matVecMul3, transpose3, golayWeight5Witness, Fin.sum_univ_five] at hc0 hc1 hc2 hc3 hc4 hc5
  norm_num [golayH, golayRowBase] at hc0 hc1 hc2 hc3 hc4 hc5
  refine hAll (u 0) (u 1) (u 2) (u 3) (u 4) ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · linear_combination hc0
  · linear_combination hc1
  · linear_combination hc2
  · linear_combination hc3
  · linear_combination hc4
  · linear_combination hc5

private theorem bad_cover_witness_not_stabilizer :
    ¬ ∃ u : Fin 2 → ZMod 3, matVecMul3 (transpose3 badCoverHZ) u = badCoverWeight4Witness := by
  rintro ⟨u, hu⟩
  have hAll : ∀ u0 u1 : ZMod 3, ¬ (u0 + u1 = 1 ∧ 2 * u0 + u1 = 0 ∧ 2 * u0 + 2 * u1 = 0) := by
    decide
  have hc0 := congrFun hu 0
  have hc4 := congrFun hu 4
  have hc6 := congrFun hu 6
  simp only [matVecMul3, transpose3, badCoverHZ, badCoverWeight4Witness,
    Fin.sum_univ_two] at hc0 hc4 hc6
  refine hAll (u 0) (u 1) ⟨?_, ?_, ?_⟩
  · linear_combination hc0
  · linear_combination hc4
  · linear_combination hc6

private theorem hammingWeight3_comp_perm {n : ℕ} (e : Equiv.Perm (Fin n)) (v : Fin n → ZMod 3) :
    hammingWeight3 (fun i => v (e i)) = hammingWeight3 v := by
  unfold hammingWeight3
  refine Finset.card_bij (fun i _ => e i) ?_ ?_ ?_
  · intro i hi
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hi ⊢
    exact hi
  · intro i₁ _ i₂ _ hEq
    exact e.injective hEq
  · intro j hj
    simp only [Finset.mem_filter, Finset.mem_univ, true_and] at hj
    refine ⟨e.symm j, ?_, e.apply_symm_apply j⟩
    simp only [Finset.mem_filter, Finset.mem_univ, true_and, e.apply_symm_apply]
    exact hj

/-- **Headline Theorem 5 (Exhaustive Low-Weight Logical Exclusion Certificate & Weight-4 Separation):**
    1. **Orbit-Reduction Soundness:** For any `GF(3)` CSS code `(H_X, H_Z)` with deck-automorphism
       action `act : G → Equiv.Perm (Fin n)` preserving `ker(H_X)` and `im(H_Zᵀ)`, and any
       representative set `R ⊆ Fin n` meeting every `G`-orbit, certifying that NO nontrivial logical
       of Hamming weight `≤ W` is supported on `R` implies unconditionally that EVERY nontrivial
       logical anywhere in `Fin n` has Hamming weight `> W`.
    2. **Certified Weight-4-Free `[[11, 1, 5]]_3` CSS Code:** `golayH` satisfies exact CSS
       orthogonality `H Hᵀ = 0 mod 3`, ZERO nontrivial logicals (in fact zero nonzero kernel codewords)
       of Hamming weight `≤ 4` exist anywhere (`∀ v ∈ ker(H) \ im(Hᵀ), 5 ≤ hammingWeight3 v`), and
       `golayWeight5Witness` is an explicit nontrivial logical of exact weight `5`.
    3. **Defective Quotient Separation:** `badCoverHX, badCoverHZ` satisfy exact CSS orthogonality
       `H_X H_Zᵀ = 0 mod 3`, yet exhibit the explicit weight-4 `Z`-logical witness
       `badCoverWeight4Witness ∈ ker(H_X) \ im(H_Zᵀ)` with `hammingWeight3 = 4`. -/
theorem thm_bhsq_exhaustive_low_weight_logical_exclusion_certificate :
    (∀ {mX mZ n : ℕ} {G : Type}
      (HX : Fin mX → Fin n → ZMod 3) (HZ : Fin mZ → Fin n → ZMod 3)
      (act : G → Equiv.Perm (Fin n)) (R : Finset (Fin n)) (W : ℕ),
      (∀ (g : G) (v : Fin n → ZMod 3),
        isNonTrivialLogical3 HX HZ v → isNonTrivialLogical3 HX HZ (fun i => v ((act g).symm i))) →
      (∀ q : Fin n, ∃ g : G, act g q ∈ R) →
      (∀ v : Fin n → ZMod 3,
        isNonTrivialLogical3 HX HZ v → hammingWeight3 v ≤ W → ∀ q ∈ R, v q = 0) →
      ∀ v : Fin n → ZMod 3, isNonTrivialLogical3 HX HZ v → W < hammingWeight3 v) ∧
    (matMul3 golayH (transpose3 golayH) = (fun _ _ => 0) ∧
     (∀ v : Fin 11 → ZMod 3, isNonTrivialLogical3 golayH golayH v → 5 ≤ hammingWeight3 v) ∧
     isNonTrivialLogical3 golayH golayH golayWeight5Witness ∧
     hammingWeight3 golayWeight5Witness = 5) ∧
    (matMul3 badCoverHX (transpose3 badCoverHZ) = (fun _ _ => 0) ∧
     isNonTrivialLogical3 badCoverHX badCoverHZ badCoverWeight4Witness ∧
     hammingWeight3 badCoverWeight4Witness = 4) := by
  refine ⟨?_, ?_, ?_⟩
  · intro mX mZ n G HX HZ act R W hActPres hOrb hNoRep v hv
    by_contra hNotGt
    have hLe : hammingWeight3 v ≤ W := Nat.le_of_not_lt hNotGt
    have hNonZero : ∃ q : Fin n, v q ≠ 0 := by
      by_contra hAllZero
      have hV0 : v = 0 := by
        funext q
        by_contra hq
        exact hAllZero ⟨q, hq⟩
      have hZeroInIm : ∃ u : Fin mZ → ZMod 3, matVecMul3 (transpose3 HZ) u = v := by
        refine ⟨0, ?_⟩
        rw [hV0]
        funext i
        unfold matVecMul3
        simp
      exact hv.2 hZeroInIm
    rcases hNonZero with ⟨q, hqNe⟩
    rcases hOrb q with ⟨g, hgMem⟩
    let v' : Fin n → ZMod 3 := fun i => v ((act g).symm i)
    have hv'Log : isNonTrivialLogical3 HX HZ v' := hActPres g v hv
    have hv'Wt : hammingWeight3 v' ≤ W := by
      rw [hammingWeight3_comp_perm (act g).symm v]
      exact hLe
    have hv'Zero : v' (act g q) = 0 := hNoRep v' hv'Log hv'Wt (act g q) hgMem
    have hVal : v' (act g q) = v q := by
      dsimp [v']
      rw [(act g).symm_apply_apply q]
    exact hqNe (hVal.symm.trans hv'Zero)
  · refine ⟨by decide, ?_, ⟨by decide, golay_witness_not_stabilizer⟩, by decide⟩
    intro v hv
    have hExt := golay_ker_eq_extend v hv.1
    rcases golay_extend_min_weight_five_aux (v 0) (v 1) (v 2) (v 3) (v 4) (v 5) with hAll0 | hGe5
    · exfalso
      rcases hAll0 with ⟨h0, h1, h2, h3, h4, h5⟩
      have hv0 : v = 0 := by
        rw [hExt, h0, h1, h2, h3, h4, h5]
        decide
      have hZeroInIm : ∃ u : Fin 5 → ZMod 3, matVecMul3 (transpose3 golayH) u = v := by
        refine ⟨0, ?_⟩
        rw [hv0]
        funext i
        unfold matVecMul3
        simp
      exact hv.2 hZeroInIm
    · rw [hExt, hammingWeight3_eq_sum11]
      exact hGe5
  · exact ⟨by decide, ⟨by decide, bad_cover_witness_not_stabilizer⟩, by decide⟩

end BackreactingHorizonAndSystolicQLDPC
end Vibe
