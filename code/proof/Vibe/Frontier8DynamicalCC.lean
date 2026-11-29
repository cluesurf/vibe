module

public import Mathlib.Algebra.BigOperators.Fin
public import Mathlib.Algebra.BigOperators.Group.Finset.Basic
public import Mathlib.Analysis.Calculus.MeanValue
public import Mathlib.Analysis.Real.Sqrt
public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import Mathlib.Data.Fintype.BigOperators
public import Mathlib.Data.Matrix.Basic
public import Mathlib.Data.Rat.Defs
public import Mathlib.LinearAlgebra.Matrix.Trace
public import Vibe.CuspGrowth
public import Vibe.FrontierLorentzYMCC

import Mathlib.Algebra.BigOperators.Field
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.Order.Field.Rat
import Mathlib.Analysis.Calculus.Deriv.Pow
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Phase 8 Frontier 4 (`F-3`) — Dynamical Cosmological Constant Cancellation & `{3,4,3,4}` Holographic Horizon Residual

Lean `4.35.0` + Mathlib `v4.35.0` formalization extending `Vibe.FrontierLorentzYMCC` and
`Vibe.CuspGrowth` with six machine-checked theorems on multi-epoch radiative sequestration,
Cohen-Kaplan-Nelson (CKN) holographic UV/IR suppression, Padmanabhan holographic equipartition,
`{3,4,3,4}` non-amenable Cheeger isoperimetric horizon scaling, the `55`-to-`122` order vacuum-energy
hierarchy, and the exact honest scope boundary between Weinberg's local equilibrium no-go and the
remaining Tier C cosmological boundary selection ("Why-Now" / coincidence problem).

## Honest Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Unconditional Machine-Checked Theorems Below; `0 sorry`, `0 axiom`, `0 native_decide`,
  `0 open Classical`, axioms strictly within `{propext, Quot.sound, Classical.choice}`):**
  1. `Vibe.Frontier8.thm_f8_cc_multi_transition_radiative_sequestration`:
     Exact cancellation of ANY finite sequence of `K` cumulative homogeneous late-time constant
     vacuum-energy offsets `ΔV_1, ..., ΔV_K` accumulated across phase transitions (radiative loops
     and post-transition equilibrium VEVs acting as a spacetime-constant `ΔV · g_μν` across Planck,
     GUT, EW, and QCD scales) in BOTH mixed `(1,1)` / covariant `(0,2)` unimodular gravity
     (`frUnimodU`, `frUnimodCov`) AND global 4-volume Kaloper-Padilla sequestering
     (`frKPSequestered`, `frKPLambdaBare`, and the local field equation), while intentionally
     preserving 100% of time-dependent / spatially inhomogeneous localized matter contrasts
     (`T_0 ≠ T_1`) and traceless local contrasts (`Tr(ΔM) = 0`).
  2. `Vibe.Frontier8.thm_f8_cc_ckn_holographic_uv_ir_bound`:
     Uses **reduced Planck mass** `M_Pl = (8 π G)^{-1/2}` (with reduced Planck length
     `l_P = 1 / M_Pl = √(8 π G)`). Exact black-hole collapse equivalence
     `L^3 Λ_UV^4 ≤ L M_Pl^2 ↔ Λ_UV^4 ≤ M_Pl^2 / L^2 ↔ Λ_UV ≤ √(M_Pl / L)`, exact Planck-vacuum
     suppression ratio `(M_Pl^2 / L^2) / M_Pl^4 = (l_P / L)^2`, exact Hubble-radius identity
     `M_Pl^2 / (1 / H_0)^2 = M_Pl^2 H_0^2 = ρ_crit / 3`, and strict black-hole collapse violation
     of the naive QFT cutoff `Λ_UV = M_Pl` whenever `L * M_Pl > 1`.
  3. `Vibe.Frontier8.thm_f8_cc_padmanabhan_equipartition_and_3434_scaling`:
     Uses **unreduced Planck length** `L_P = √G` (in natural units `ħ = c = 1`, where
     `8 π G = 8 π L_P^2`). Exact holographic equipartition law `dV/dt = L_P^2 (N_sur - N_bulk)`
     with `N_sur = 4 π R_H^2 / L_P^2` and `N_bulk = E_K / ((1/2) k_B T_H)`, proving the exact
     de Sitter fixed point `N_sur = N_bulk` (`dV/dt = 0`, `Λ_eff = 3 H^2 = 3 / R_H^2`), exact FRW
     acceleration recovery `dV/dt = 4 π R_H^2 * (3/2)(1 + w)` across all equations of state `w`,
     and exact `{3,4,3,4}` bounded volume-to-boundary ratio `Vol(B_R) / Area(S_R) < 18 / 17` for
     ALL `R : ℕ` (both cusp and spherical balls) contrasted against unbounded flat `ℝ^4`
     (`Vol / Area = r / 4 → ∞`).
  4. `Vibe.Frontier8.thm_f8_cc_hyperbolic_cheeger_isoperimetric_residual`:
     General discrete hyperbolic isoperimetric theorem: for ANY shell sequence `a : ℕ → ℝ` with
     `a 0 > 0` and exponential growth `a (r + 1) ≥ λ a r` (`λ > 1`), proves
     `(λ - 1) / λ < a R / (∑_{r=0}^R a r) ≤ 1` for ALL `R : ℕ`, instantiated unconditionally on
     `{3,4,3,4}` via `Vibe.CuspGrowth` (`λ = 18 > 11`, `h_R ∈ (17 / 18, 1]` for all `R`, and
     sharper `1827 / 100` step rate for all `R ≥ 1`). Here `{3,4,3,4}` supplies ONLY the
     dimensionless `O(1)` non-amenable Cheeger factor `h_R ∈ (17/18, 1]`; the IR flat-FRW
     holographic suppression factor `M_Pl^2 / R_H^2` (`((λ - 1)/λ)(M_Pl^2 / R_H^2) < h_R (M_Pl^2 / R_H^2)
     ≤ M_Pl^2 / R_H^2`) is an external holographic input (Tier B), NOT derived from UV `{3,4,3,4}`
     shell growth.
  5. `Vibe.Frontier8.thm_f8_cc_horizon_entropy_and_hierarchy_bounds`:
     Uses **unreduced Planck length** `L_P = √G` (and corresponding unreduced `M_Pl = L_P^{-1} =
     G^{-1/2}`). Exact de Sitter entropy area-law identity `S_dS = A_H / (4 L_P^2)` with
     `(L_P / R_H)^2 = π / S_dS`, exact 120-to-122-order Planck cancellation bounds
     (`R_H / L_P ≥ 10^60 ⇒ (L_P / R_H)^2 ≤ 10^{-120}`, `R_H / L_P ≥ 10^61 ⇒ (L_P / R_H)^2 ≤ 10^{-122}`),
     exact 55-to-56-order electroweak hierarchy inequalities over `ℝ`, and an exact rational
     witness (`ΔV_EW = (1/8) * 125^2 * 246^2`, `ρ_Λ = 253 / 10^49`) lying strictly in `(10^54, 10^55)`.
  6. `Vibe.Frontier8.thm_f8_cc_weinberg_nogo_and_tier_c_boundary`:
     Algebraic/calculus formalization of Weinberg's (1989) local translation-invariant equilibrium
     no-go (scale-invariant dilation potential `V(s) = V_0 s^4` has zero non-degenerate equilibria
     for `V_0 ≠ 0`, and additive shifts `V + V_0` force single-point fine-tuning `V_0 = -V(φ_*)`),
     paired with a constructive proof of the exact Tier C scope boundary: unimodular + KP
     sequestration permits ANY real integration constant `Λ_target ∈ ℝ`, and the FRW density ratio
     `Ω_Λ / Ω_m` scales cubically as `a^3`, leaving the cosmic coincidence ("Why-Now") selection of
     `Λ_int = 3 Ω_Λ H_0^2` explicitly open at Tier C.

- **Tier B (External Holographic Input — Explicitly Separated from UV `{3,4,3,4}` Geometry):**
  - `{3,4,3,4}` Coxeter non-amenability supplies ONLY the dimensionless `O(1)` Cheeger factor
    `h_R ∈ (17/18, 1]`. The IR flat-FRW `M_Pl^2 / R_H^2 ~ 10^{-122} M_Pl^4` suppression scale
    (CKN black-hole entropy ceiling / Padmanabhan holographic equipartition) is an external
    holographic input (Tier B), NOT derived from UV `{3,4,3,4}` shell growth.

- **Tier C (Explicitly Open Boundary — Zero Overclaims):**
  - Unimodular / Kaloper-Padilla sequestration cancels all homogeneous late-time constant radiative
    and post-transition vacuum offsets `∑ ΔV_k` identically (while preserving time-dependent and
    spatially inhomogeneous matter contrasts). Combining the external Tier B holographic IR scale
    `M_Pl^2 / R_H^2` with the Tier A `O(1)` `{3,4,3,4}` Cheeger factor `h_R ∈ (17/18, 1]` yields
    a horizon-bound density scaling `~ 10^{-122} M_Pl^4`.
  - Why the surviving global integration constant `Λ_int` equals `3 Ω_Λ H_0^2` *today* (cosmic
    coincidence `Ω_Λ ≈ 0.69` vs `Ω_m ≈ 0.31`) rather than another constant value remains an open
    Tier C dynamical / boundary-condition problem.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Frontier8

open Matrix
open Vibe.Frontier

/-! ## Section 1: Multi-Transition Radiative Sequestration (`Planck + GUT + EW + QCD`) -/

/-- Total cumulative homogeneous late-time constant vacuum-energy offset accumulated across `K`
    cosmological phase transitions (radiative loops + post-transition equilibrium VEVs acting as
    a spacetime-constant `ΔV · g_μν`). Time-dependent and spatially inhomogeneous matter-energy
    contrasts are NOT modeled as part of `f8TotalVacuumShift` and are intentionally preserved
    (Theorem 1 part 4). -/
def f8TotalVacuumShift {K : ℕ} (jumps : Fin K → ℝ) : ℝ :=
  ∑ k : Fin K, jumps k

/-- Stress-energy tensor shifted by `K` cumulative homogeneous late-time constant vacuum offsets. -/
noncomputable def f8ShiftedTensor {K : ℕ} (M : Matrix (Fin 4) (Fin 4) ℝ)
    (jumps : Fin K → ℝ) : Matrix (Fin 4) (Fin 4) ℝ :=
  M + (f8TotalVacuumShift jumps) • (1 : Matrix (Fin 4) (Fin 4) ℝ)

/-- Iterated sequential application of a list of homogeneous constant vacuum-energy offsets to `M`. -/
noncomputable def f8SeqShift (M : Matrix (Fin 4) (Fin 4) ℝ) :
    List ℝ → Matrix (Fin 4) (Fin 4) ℝ
  | [] => M
  | d :: ds => f8SeqShift (M + d • (1 : Matrix (Fin 4) (Fin 4) ℝ)) ds

/-- `N`-block discrete spacetime stress-energy field shifted by `K` cumulative homogeneous late-time
    constant vacuum offsets across phase transitions (leaving spatial/temporal inhomogeneities in
    `T` intact). -/
noncomputable def f8MultiShiftField {N K : ℕ} (T : Fin N → Matrix (Fin 4) (Fin 4) ℝ)
    (jumps : Fin K → ℝ) : Fin N → Matrix (Fin 4) (Fin 4) ℝ :=
  fun i => T i + (f8TotalVacuumShift jumps) • (1 : Matrix (Fin 4) (Fin 4) ℝ)

private theorem f8SeqShift_eq (M : Matrix (Fin 4) (Fin 4) ℝ) (ds : List ℝ) :
    f8SeqShift M ds = M + ds.sum • (1 : Matrix (Fin 4) (Fin 4) ℝ) := by
  induction ds generalizing M with
  | nil =>
    simp only [f8SeqShift, List.sum_nil, zero_smul, add_zero]
  | cons d ds ih =>
    simp only [f8SeqShift, List.sum_cons]
    rw [ih]
    ext a b
    simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul]
    ring

/-- Headline 1 (`Phase 8 Frontier 4` Radiative Stability Across Multi-Epoch Phase Transitions):
    For ANY number `K : ℕ` of finite cumulative homogeneous late-time constant vacuum-energy
    offsets `jumps : Fin K → ℝ` accumulated across phase transitions (Planck/UV, GUT, electroweak,
    QCD radiative loops and post-transition equilibrium VEVs):
    1. Mixed `(1,1)` unimodular projection cancels the entire cumulative constant offset identically
       (`frUnimodU (f8ShiftedTensor M jumps) = frUnimodU M`) as well as any iterated sequential
       chain `f8SeqShift M ds`;
    2. Covariant `(0,2)` unimodular projection cancels `f8TotalVacuumShift jumps • g` identically
       for EVERY invertible metric `gInv * g = 1` (and concretely on Minkowski `η`);
    3. On any `N`-block discrete complex with normalized weights `∑ w_j = 1` and `κ ≠ 0`,
       Kaloper-Padilla sequestration cancels the full cumulative constant offset identically in
       `frKPSequestered`, absorbs it into `frKPLambdaBare`, and leaves the local gravitational
       source `κ (T_i - Λ_bare I_4)` 100% invariant;
    4. Time-dependent and spatially inhomogeneous localized matter contrasts (`T_0 ≠ T_1`) are
       intentionally preserved 100% by Kaloper-Padilla sequestration
       (`frKPSequestered w T' 0 - frKPSequestered w T' 1 = T 0 - T 1 ≠ 0`), and every traceless
       local contrast `ΔM` (`Tr(ΔM) = 0`) is 100% preserved by `frUnimodU`;
    5. Concrete 4-epoch instantiation `jumps4 = ![vPl, vGUT, vEW, vQCD]` yields exact total offset
       `vPl + vGUT + vEW + vQCD` and exact zero residual in both `frUnimodU` and `frKPSequestered`. -/
theorem thm_f8_cc_multi_transition_radiative_sequestration :
    (∀ (K : ℕ) (M : Matrix (Fin 4) (Fin 4) ℝ) (jumps : Fin K → ℝ) (ds : List ℝ),
      frUnimodU (f8ShiftedTensor M jumps) = frUnimodU M ∧
      frUnimodU (f8SeqShift M ds) = frUnimodU M) ∧
    (∀ (K : ℕ) (g gInv T : Matrix (Fin 4) (Fin 4) ℝ) (jumps : Fin K → ℝ),
      gInv * g = 1 →
      frUnimodCov g gInv (T + (f8TotalVacuumShift jumps) • g) = frUnimodCov g gInv T) ∧
    (∀ (N K : ℕ) (w : Fin N → ℝ) (T : Fin N → Matrix (Fin 4) (Fin 4) ℝ)
        (jumps : Fin K → ℝ) (R_avg κ : ℝ) (i : Fin N),
      (∑ j : Fin N, w j = 1) → κ ≠ 0 →
      let T' := f8MultiShiftField T jumps
      frKPSequestered w T' i = frKPSequestered w T i ∧
      frKPLambdaBare w T' R_avg κ = frKPLambdaBare w T R_avg κ + f8TotalVacuumShift jumps ∧
      κ • (T' i - frKPLambdaBare w T' R_avg κ • 1) =
        κ • (T i - frKPLambdaBare w T R_avg κ • 1)) ∧
    (∀ (K : ℕ) (w : Fin 2 → ℝ) (T : Fin 2 → Matrix (Fin 4) (Fin 4) ℝ) (jumps : Fin K → ℝ),
      let T' := f8MultiShiftField T jumps
      frKPSequestered w T' 0 - frKPSequestered w T' 1 = T 0 - T 1 ∧
      (T 0 ≠ T 1 → frKPSequestered w T' 0 ≠ frKPSequestered w T' 1)) ∧
    (∀ (K : ℕ) (M ΔM : Matrix (Fin 4) (Fin 4) ℝ) (jumps : Fin K → ℝ),
      ΔM.trace = 0 →
      frUnimodU (f8ShiftedTensor (M + ΔM) jumps) - frUnimodU (f8ShiftedTensor M jumps) = ΔM) ∧
    (∀ (N : ℕ) (w : Fin N → ℝ) (T : Fin N → Matrix (Fin 4) (Fin 4) ℝ)
        (M : Matrix (Fin 4) (Fin 4) ℝ) (vPl vGUT vEW vQCD : ℝ) (i : Fin N),
      (∑ j : Fin N, w j = 1) →
      let jumps4 : Fin 4 → ℝ := ![vPl, vGUT, vEW, vQCD]
      f8TotalVacuumShift jumps4 = vPl + vGUT + vEW + vQCD ∧
      frUnimodU (f8ShiftedTensor M jumps4) = frUnimodU M ∧
      frKPSequestered w (f8MultiShiftField T jumps4) i = frKPSequestered w T i) := by
  have hUnim := thm_f3_unimodular_24cell_ewsb_cc_decoupling.1
  have hCovBase := thm_f3_unimodular_24cell_ewsb_cc_decoupling.2.1
  have hKPBase := thm_f3_kaloper_padilla_sequestering_identity.2.2.1
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro K M jumps ds
    refine ⟨?_, ?_⟩
    · exact (hUnim M (f8TotalVacuumShift jumps)).2.2.2
    · rw [f8SeqShift_eq]
      exact (hUnim M ds.sum).2.2.2
  · intro K g gInv T jumps hInv
    exact (hCovBase g gInv T (f8TotalVacuumShift jumps) hInv).1
  · intro N K w T jumps R_avg κ i hw hκ
    have hRes := hKPBase N w T R_avg κ (f8TotalVacuumShift jumps) i hw hκ
    exact ⟨hRes.1, hRes.2.1, hRes.2.2.1⟩
  · intro K w T jumps
    dsimp only
    have hDiff : frKPSequestered w (f8MultiShiftField T jumps) 0 -
        frKPSequestered w (f8MultiShiftField T jumps) 1 = T 0 - T 1 := by
      ext a b
      simp only [frKPSequestered, f8MultiShiftField, Matrix.sub_apply, Matrix.add_apply,
        Matrix.smul_apply, smul_eq_mul]
      ring
    refine ⟨hDiff, ?_⟩
    intro hNe hEq
    apply hNe
    have hSub0 : T 0 - T 1 = 0 := by
      rw [← hDiff, hEq, sub_self]
    exact sub_eq_zero.mp hSub0
  · intro K M ΔM jumps hTr0
    unfold f8ShiftedTensor
    rw [(hUnim (M + ΔM) (f8TotalVacuumShift jumps)).2.2.2,
      (hUnim M (f8TotalVacuumShift jumps)).2.2.2]
    ext a b
    simp only [frUnimodU, Matrix.trace_add, hTr0, add_zero, Matrix.sub_apply, Matrix.add_apply,
      Matrix.smul_apply, smul_eq_mul]
    ring
  · intro N w T M vPl vGUT vEW vQCD i hw jumps4
    have hSum4 : f8TotalVacuumShift jumps4 = vPl + vGUT + vEW + vQCD := by
      simp [f8TotalVacuumShift, jumps4, Fin.sum_univ_four]
    refine ⟨hSum4, (hUnim M (f8TotalVacuumShift jumps4)).2.2.2, ?_⟩
    have hKP1 := hKPBase N w T 0 1 (f8TotalVacuumShift jumps4) i hw one_ne_zero
    exact hKP1.1


/-! ## Section 2: Cohen-Kaplan-Nelson (CKN) Holographic UV/IR Entropy Bound -/

/-- CKN holographic vacuum energy density ceiling `ρ_CKN(M_Pl, L) = M_Pl^2 / L^2`. -/
noncomputable def f8CknDensityCeiling (M_Pl L : ℝ) : ℝ :=
  M_Pl ^ 2 / L ^ 2

private theorem f8_pow4_le_pow4 {a b : ℝ} (ha : 0 ≤ a) (hab : a ≤ b) : a ^ 4 ≤ b ^ 4 := by
  have hb : 0 ≤ b := le_trans ha hab
  have h2 : a ^ 2 ≤ b ^ 2 := by nlinarith
  calc a ^ 4 = a ^ 2 * a ^ 2 := by ring
    _ ≤ b ^ 2 * b ^ 2 := mul_le_mul h2 h2 (sq_nonneg a) (sq_nonneg b)
    _ = b ^ 4 := by ring

private theorem f8_pow4_lt_pow4 {a b : ℝ} (ha : 0 ≤ a) (hab : a < b) : a ^ 4 < b ^ 4 := by
  have hb : 0 < b := lt_of_le_of_lt ha hab
  have h2 : a ^ 2 < b ^ 2 := by nlinarith
  have h4a : a ^ 4 = a ^ 2 * a ^ 2 := by ring
  have h4b : b ^ 4 = b ^ 2 * b ^ 2 := by ring
  have ha2 : 0 ≤ a ^ 2 := sq_nonneg a
  have hb2 : 0 < b ^ 2 := by positivity
  rw [h4a, h4b]
  nlinarith

/-- Headline 2 (`Phase 8 Frontier 4` Cohen-Kaplan-Nelson Holographic UV/IR Bound):
    Convention: **reduced Planck mass** `M_Pl = (8 π G)^{-1/2}` and reduced Planck length
    `l_P = 1 / M_Pl = √(8 π G)` (distinct from the unreduced Planck length `L_P = √G` used in
    Theorems 3 and 5).
    In a causal region of size `L > 0` with UV cutoff `Λ_UV > 0` and reduced Planck mass `M_Pl > 0`:
    1. The black-hole non-collapse condition `L^3 Λ_UV^4 ≤ L M_Pl^2` is equivalent to the exact
       holographic vacuum-density ceiling `Λ_UV^4 ≤ M_Pl^2 / L^2`;
    2. It is equally equivalent to the exact UV/IR cutoff bound `Λ_UV ≤ √(M_Pl / L)`;
    3. Relative to the naive QFT Planck density `M_Pl^4`, the CKN bound enforces the exact
       holographic suppression factor `(l_P / L)^2`:
       `f8CknDensityCeiling M_Pl L / M_Pl^4 = (l_P / L)^2` and
       `L^3 Λ_UV^4 ≤ L M_Pl^2 → Λ_UV^4 ≤ (l_P / L)^2 * M_Pl^4`;
    4. At the Hubble radius `L = 1 / H_0` (`H_0 > 0`), `f8CknDensityCeiling M_Pl (1 / H_0) =
       M_Pl^2 H_0^2 = (1 / 3) * (3 M_Pl^2 H_0^2)`, matching the observed critical-density scaling
       `ρ_Λ = 3 Ω_Λ M_Pl^2 H_0^2` with `O(1)` coefficient `c_CKN^2 = 3 Ω_Λ`;
    5. Whenever `L * M_Pl > 1` (any macroscopic box larger than one Planck length), the naive
       QFT cutoff `Λ_UV = M_Pl` strictly violates black-hole non-collapse (`L M_Pl^2 < L^3 M_Pl^4`). -/
theorem thm_f8_cc_ckn_holographic_uv_ir_bound :
    (∀ (L M_Pl Λ_UV : ℝ), 0 < L → 0 < M_Pl → 0 < Λ_UV →
      (L ^ 3 * Λ_UV ^ 4 ≤ L * M_Pl ^ 2 ↔ Λ_UV ^ 4 ≤ f8CknDensityCeiling M_Pl L)) ∧
    (∀ (L M_Pl Λ_UV : ℝ), 0 < L → 0 < M_Pl → 0 < Λ_UV →
      (L ^ 3 * Λ_UV ^ 4 ≤ L * M_Pl ^ 2 ↔ Λ_UV ≤ Real.sqrt (M_Pl / L))) ∧
    (∀ (L M_Pl Λ_UV : ℝ), 0 < L → 0 < M_Pl → 0 < Λ_UV →
      let l_P : ℝ := 1 / M_Pl
      f8CknDensityCeiling M_Pl L / M_Pl ^ 4 = (l_P / L) ^ 2 ∧
      (L ^ 3 * Λ_UV ^ 4 ≤ L * M_Pl ^ 2 → Λ_UV ^ 4 ≤ (l_P / L) ^ 2 * M_Pl ^ 4)) ∧
    (∀ (M_Pl H_0 Ω_Λ : ℝ), 0 < M_Pl → 0 < H_0 →
      f8CknDensityCeiling M_Pl (1 / H_0) = M_Pl ^ 2 * H_0 ^ 2 ∧
      f8CknDensityCeiling M_Pl (1 / H_0) = (1 / 3 : ℝ) * (3 * M_Pl ^ 2 * H_0 ^ 2) ∧
      (3 * Ω_Λ) * f8CknDensityCeiling M_Pl (1 / H_0) = Ω_Λ * (3 * M_Pl ^ 2 * H_0 ^ 2)) ∧
    (∀ (L M_Pl : ℝ), 0 < L → 0 < M_Pl → 1 < L * M_Pl →
      L * M_Pl ^ 2 < L ^ 3 * M_Pl ^ 4) := by
  have hDensIff : ∀ (L M_Pl Λ_UV : ℝ), 0 < L → 0 < M_Pl → 0 < Λ_UV →
      (L ^ 3 * Λ_UV ^ 4 ≤ L * M_Pl ^ 2 ↔ Λ_UV ^ 4 ≤ f8CknDensityCeiling M_Pl L) := by
    intro L M_Pl Λ_UV hL _ _
    unfold f8CknDensityCeiling
    have hL2 : 0 < L ^ 2 := by positivity
    rw [le_div_iff₀ hL2]
    have hEqL : L ^ 3 * Λ_UV ^ 4 = L * (Λ_UV ^ 4 * L ^ 2) := by ring
    constructor
    · intro h
      rw [hEqL] at h
      exact le_of_mul_le_mul_left h hL
    · intro h
      rw [hEqL]
      exact mul_le_mul_of_nonneg_left h (le_of_lt hL)
  have hSqrtIff : ∀ (L M_Pl Λ_UV : ℝ), 0 < L → 0 < M_Pl → 0 < Λ_UV →
      (L ^ 3 * Λ_UV ^ 4 ≤ L * M_Pl ^ 2 ↔ Λ_UV ≤ Real.sqrt (M_Pl / L)) := by
    intro L M_Pl Λ_UV hL hM hΛ
    rw [hDensIff L M_Pl Λ_UV hL hM hΛ]
    unfold f8CknDensityCeiling
    have hDivNonneg : 0 ≤ M_Pl / L := by positivity
    have hSq : (Real.sqrt (M_Pl / L)) ^ 2 = M_Pl / L := Real.sq_sqrt hDivNonneg
    have hSqrtNonneg : 0 ≤ Real.sqrt (M_Pl / L) := Real.sqrt_nonneg (M_Pl / L)
    have hPow4 : (Real.sqrt (M_Pl / L)) ^ 4 = M_Pl ^ 2 / L ^ 2 := by
      have h1 : (Real.sqrt (M_Pl / L)) ^ 4 = ((Real.sqrt (M_Pl / L)) ^ 2) ^ 2 := by ring
      rw [h1, hSq, div_pow]
    constructor
    · intro h4
      by_contra hNot
      have hLt : Real.sqrt (M_Pl / L) < Λ_UV := lt_of_not_ge hNot
      have hLt4 : (Real.sqrt (M_Pl / L)) ^ 4 < Λ_UV ^ 4 := f8_pow4_lt_pow4 hSqrtNonneg hLt
      linarith
    · intro hLe
      have hLe4 : Λ_UV ^ 4 ≤ (Real.sqrt (M_Pl / L)) ^ 4 := f8_pow4_le_pow4 (le_of_lt hΛ) hLe
      linarith
  refine ⟨hDensIff, hSqrtIff, ?_, ?_, ?_⟩
  · intro L M_Pl Λ_UV hL hM hΛ
    dsimp only
    have hLne : L ≠ 0 := ne_of_gt hL
    have hMne : M_Pl ≠ 0 := ne_of_gt hM
    have hRatio : f8CknDensityCeiling M_Pl L / M_Pl ^ 4 = ((1 / M_Pl) / L) ^ 2 := by
      unfold f8CknDensityCeiling
      field_simp [hLne, hMne]
    refine ⟨hRatio, ?_⟩
    intro hBH
    have h4 := (hDensIff L M_Pl Λ_UV hL hM hΛ).mp hBH
    have hEq : ((1 / M_Pl) / L) ^ 2 * M_Pl ^ 4 = f8CknDensityCeiling M_Pl L := by
      unfold f8CknDensityCeiling
      field_simp [hLne, hMne]
    linarith
  · intro M_Pl H_0 Ω_Λ _ hH
    have hHne : H_0 ≠ 0 := ne_of_gt hH
    have h1 : f8CknDensityCeiling M_Pl (1 / H_0) = M_Pl ^ 2 * H_0 ^ 2 := by
      unfold f8CknDensityCeiling
      field_simp [hHne]
    refine ⟨h1, ?_, ?_⟩
    · rw [h1]; ring
    · rw [h1]; ring
  · intro L M_Pl hL hM hLM
    have hProd : 1 < (L * M_Pl) ^ 2 := by nlinarith
    have hFactor : L ^ 3 * M_Pl ^ 4 - L * M_Pl ^ 2 = L * M_Pl ^ 2 * ((L * M_Pl) ^ 2 - 1) := by
      ring
    have hPos : 0 < L * M_Pl ^ 2 := by positivity
    have hMulPos : 0 < L * M_Pl ^ 2 * ((L * M_Pl) ^ 2 - 1) := mul_pos hPos (by linarith)
    linarith


/-! ## Section 3: Padmanabhan Holographic Equipartition & `{3,4,3,4}` Volume-to-Area Scaling -/

/-- Horizon area `A_H = 4 π R_H^2` of a Hubble sphere of radius `R_H`. -/
noncomputable def f8HorizonArea (R_H : ℝ) : ℝ :=
  4 * Real.pi * R_H ^ 2

/-- Horizon volume `V_H = (4 / 3) π R_H^3` of a Hubble sphere of radius `R_H`. -/
noncomputable def f8HorizonVol (R_H : ℝ) : ℝ :=
  (4 / 3 : ℝ) * Real.pi * R_H ^ 3

/-- Holographic surface degrees of freedom `N_sur = A_H / L_P^2 = 4 π R_H^2 / L_P^2`. -/
noncomputable def f8Nsur (L_P R_H : ℝ) : ℝ :=
  f8HorizonArea R_H / L_P ^ 2

/-- Gibbons-Hawking horizon temperature `T_H = 1 / (2 π k_B R_H)` (`k_B T_H = H / (2 π)`). -/
noncomputable def f8TempH (k_B R_H : ℝ) : ℝ :=
  1 / (2 * Real.pi * k_B * R_H)

/-- Bulk holographic equipartition degrees of freedom `N_bulk = E_K / ((1 / 2) k_B T_H)`. -/
noncomputable def f8Nbulk (E_K k_B R_H : ℝ) : ℝ :=
  E_K / ((1 / 2 : ℝ) * k_B * f8TempH k_B R_H)

/-- Padmanabhan cosmic expansion law `dV / dt = L_P^2 (N_sur - N_bulk)`. -/
noncomputable def f8PadmanabhanDVdt (L_P E_K k_B R_H : ℝ) : ℝ :=
  L_P ^ 2 * (f8Nsur L_P R_H - f8Nbulk E_K k_B R_H)

/-- Signed Komar active gravitational energy `E_K = -(ρ + 3 p) V_H` inside the Hubble sphere
    (positive `E_K = +2 ρ V_H` for de Sitter vacuum `p = -ρ`). -/
noncomputable def f8KomarEnergy (ρ p R_H : ℝ) : ℝ :=
  -(ρ + 3 * p) * f8HorizonVol R_H

/-- Flat 4D Euclidean ball volume-to-boundary-area ratio `Vol_4(B_r) / Area_3(S_r) = r / 4`. -/
noncomputable def f8FlatVolOverArea4D (r : ℝ) : ℝ :=
  r / 4

/-- Cumulative discrete `{3,4,3,4}` cusp ball volume `∑_{r=0}^R cuspShell r`. -/
def f8CuspBallVol (R : ℕ) : ℕ :=
  ∑ r ∈ Finset.range (R + 1), cuspShell r

/-- Cumulative discrete `{3,4,3,4}` spherical ball volume `∑_{r=0}^R ballShell r`. -/
def f8BallVol3434 (R : ℕ) : ℕ :=
  ∑ r ∈ Finset.range (R + 1), ballShell r

private theorem f8_ballShell_growth_ge_18 (r : ℕ) : 18 * ballShell r ≤ ballShell (r + 1) := by
  cases r with
  | zero =>
    have h0 := thm_foata_exact_initial_values.1.1
    have h1 := thm_foata_exact_initial_values.1.2.1
    change 18 * ballShell 0 ≤ ballShell 1
    omega
  | succ m =>
    have hB := (thm_cusp_and_ball_growth_rate_bounds.2.1 (m + 1) (by omega)).1
    omega

private theorem f8_cuspShell_pos (r : ℕ) : 0 < cuspShell r := by
  induction r with
  | zero =>
    have h0 := thm_cusp_growth_ge_18.1
    omega
  | succ m ih =>
    have hStep := thm_cusp_growth_ge_18.2 m
    omega

private theorem f8_ballShell_pos (r : ℕ) : 0 < ballShell r := by
  induction r with
  | zero =>
    have h0 := thm_foata_exact_initial_values.1.1
    omega
  | succ m ih =>
    have hStep := f8_ballShell_growth_ge_18 m
    omega

private theorem f8_cusp_vol_lt_ratio (R : ℕ) : 17 * f8CuspBallVol R < 18 * cuspShell R := by
  induction R with
  | zero =>
    unfold f8CuspBallVol
    rw [Finset.sum_range_succ, Finset.sum_range_zero, zero_add]
    have h0 := thm_cusp_growth_ge_18.1
    omega
  | succ m ih =>
    unfold f8CuspBallVol at ih ⊢
    rw [Finset.sum_range_succ]
    have hStep := thm_cusp_growth_ge_18.2 m
    omega

private theorem f8_ball_vol_lt_ratio (R : ℕ) : 17 * f8BallVol3434 R < 18 * ballShell R := by
  induction R with
  | zero =>
    unfold f8BallVol3434
    rw [Finset.sum_range_succ, Finset.sum_range_zero, zero_add]
    have h0 := thm_foata_exact_initial_values.1.1
    omega
  | succ m ih =>
    unfold f8BallVol3434 at ih ⊢
    rw [Finset.sum_range_succ]
    have hStep := f8_ballShell_growth_ge_18 m
    omega

/-- Headline 3 (`Phase 8 Frontier 4` Padmanabhan Holographic Equipartition & `{3,4,3,4}` Scaling):
    Convention: **unreduced Planck length** `L_P = √G` (`ħ = c = 1`, so `8 π G = 8 π L_P^2`,
    distinct from the reduced Planck mass `M_Pl = (8 π G)^{-1/2}` used in Theorem 2).
    1. Exact algebraic simplification of `N_bulk = 4 π R_H E_K` and
       `dV / dt = L_P^2 (N_sur - N_bulk) = 4 π R_H^2 (1 - L_P^2 E_K / R_H)`;
    2. Exact de Sitter fixed-point equilibrium at `R_H = 1 / H`, `p = -ρ_Λ`, and
       `ρ_Λ = 3 H^2 / (8 π L_P^2)`: `E_K = R_H / L_P^2`, `N_sur = N_bulk`, `dV / dt = 0`, and
       `Λ_eff = 8 π L_P^2 ρ_Λ = 3 H^2 = 3 / R_H^2`;
    3. Exact FRW cosmic expansion recovery for ANY equation-of-state parameter `w = p / ρ` at the
       Friedmann density `ρ = 3 / (8 π L_P^2 R_H^2)`:
       `dV / dt = 4 π R_H^2 * ((3 w + 3) / 2)` (reproducing `dR_H / dt = 3/2` for dust `w = 0`,
       `dR_H / dt = 2` for radiation `w = 1/3`, and `dR_H / dt = 0 ↔ w = -1` uniquely for de Sitter);
    4. Exact `{3,4,3,4}` hyperbolic volume-to-boundary ceiling `Vol(B_R) / Area(S_R) < 18 / 17`
       for ALL `R : ℕ` (both cusp and spherical shells, bridged unconditionally to `Vibe.CuspGrowth`),
       contrasted against flat `ℝ^4` where `Vol(B_r) / Area(S_r) = r / 4` grows without bound. -/
theorem thm_f8_cc_padmanabhan_equipartition_and_3434_scaling :
    (∀ (L_P E_K k_B R_H : ℝ), 0 < L_P → 0 < k_B → 0 < R_H →
      f8Nbulk E_K k_B R_H = 4 * Real.pi * R_H * E_K ∧
      f8PadmanabhanDVdt L_P E_K k_B R_H =
        4 * Real.pi * R_H ^ 2 * (1 - L_P ^ 2 * E_K / R_H)) ∧
    (∀ (L_P k_B H : ℝ), 0 < L_P → 0 < k_B → 0 < H →
      let R_H : ℝ := 1 / H
      let ρ_Λ : ℝ := 3 * H ^ 2 / (8 * Real.pi * L_P ^ 2)
      let E_dS : ℝ := f8KomarEnergy ρ_Λ (-ρ_Λ) R_H
      E_dS = R_H / L_P ^ 2 ∧
      f8Nsur L_P R_H = f8Nbulk E_dS k_B R_H ∧
      f8PadmanabhanDVdt L_P E_dS k_B R_H = 0 ∧
      8 * Real.pi * L_P ^ 2 * ρ_Λ = 3 * H ^ 2 ∧
      3 * H ^ 2 = 3 / R_H ^ 2) ∧
    (∀ (L_P k_B R_H w : ℝ), 0 < L_P → 0 < k_B → 0 < R_H →
      let ρ : ℝ := 3 / (8 * Real.pi * L_P ^ 2 * R_H ^ 2)
      let E_w : ℝ := f8KomarEnergy ρ (w * ρ) R_H
      f8PadmanabhanDVdt L_P E_w k_B R_H =
        4 * Real.pi * R_H ^ 2 * ((3 * w + 3) / 2) ∧
      (f8Nsur L_P R_H = f8Nbulk E_w k_B R_H ↔ w = -1)) ∧
    (∀ R : ℕ,
      (f8CuspBallVol R : ℝ) / (cuspShell R : ℝ) < 18 / 17 ∧
      (f8BallVol3434 R : ℝ) / (ballShell R : ℝ) < 18 / 17) ∧
    (∀ B : ℝ, ∃ r : ℝ, 0 < r ∧ B < f8FlatVolOverArea4D r) := by
  have hPiPos : (0 : ℝ) < Real.pi := Real.pi_pos
  have hPiNe : (Real.pi : ℝ) ≠ 0 := ne_of_gt hPiPos
  have hSimp : ∀ (L_P E_K k_B R_H : ℝ), 0 < L_P → 0 < k_B → 0 < R_H →
      f8Nbulk E_K k_B R_H = 4 * Real.pi * R_H * E_K ∧
      f8PadmanabhanDVdt L_P E_K k_B R_H =
        4 * Real.pi * R_H ^ 2 * (1 - L_P ^ 2 * E_K / R_H) := by
    intro L_P E_K k_B R_H hLP hkB hR
    have hLPne : L_P ≠ 0 := ne_of_gt hLP
    have hkBne : k_B ≠ 0 := ne_of_gt hkB
    have hRne : R_H ≠ 0 := ne_of_gt hR
    have hNb : f8Nbulk E_K k_B R_H = 4 * Real.pi * R_H * E_K := by
      unfold f8Nbulk f8TempH
      field_simp [hPiNe, hkBne, hRne]; ring
    refine ⟨hNb, ?_⟩
    unfold f8PadmanabhanDVdt f8Nsur f8HorizonArea
    rw [hNb]
    field_simp [hLPne, hRne]
  refine ⟨hSimp, ?_, ?_, ?_, ?_⟩
  · intro L_P k_B H hLP hkB hH
    dsimp only
    have hLPne : L_P ≠ 0 := ne_of_gt hLP
    have hHne : H ≠ 0 := ne_of_gt hH
    have hRPos : 0 < (1 / H : ℝ) := by positivity
    have hEdS : f8KomarEnergy (3 * H ^ 2 / (8 * Real.pi * L_P ^ 2))
        (-(3 * H ^ 2 / (8 * Real.pi * L_P ^ 2))) (1 / H) = (1 / H) / L_P ^ 2 := by
      unfold f8KomarEnergy f8HorizonVol
      field_simp [hPiNe, hLPne, hHne]; ring
    have hEqN : f8Nsur L_P (1 / H) =
        f8Nbulk (f8KomarEnergy (3 * H ^ 2 / (8 * Real.pi * L_P ^ 2))
          (-(3 * H ^ 2 / (8 * Real.pi * L_P ^ 2))) (1 / H)) k_B (1 / H) := by
      rw [hEdS, (hSimp L_P ((1 / H) / L_P ^ 2) k_B (1 / H) hLP hkB hRPos).1]
      unfold f8Nsur f8HorizonArea
      field_simp [hLPne, hHne]
    have hDV0 : f8PadmanabhanDVdt L_P
        (f8KomarEnergy (3 * H ^ 2 / (8 * Real.pi * L_P ^ 2))
          (-(3 * H ^ 2 / (8 * Real.pi * L_P ^ 2))) (1 / H)) k_B (1 / H) = 0 := by
      unfold f8PadmanabhanDVdt
      rw [hEqN, sub_self, mul_zero]
    have hLam1 : 8 * Real.pi * L_P ^ 2 * (3 * H ^ 2 / (8 * Real.pi * L_P ^ 2)) = 3 * H ^ 2 := by
      field_simp [hPiNe, hLPne]
    have hLam2 : 3 * H ^ 2 = 3 / (1 / H) ^ 2 := by
      field_simp [hHne]
    exact ⟨hEdS, hEqN, hDV0, hLam1, hLam2⟩
  · intro L_P k_B R_H w hLP hkB hR
    dsimp only
    have hLPne : L_P ≠ 0 := ne_of_gt hLP
    have hRne : R_H ≠ 0 := ne_of_gt hR
    have hEw : f8KomarEnergy (3 / (8 * Real.pi * L_P ^ 2 * R_H ^ 2))
        (w * (3 / (8 * Real.pi * L_P ^ 2 * R_H ^ 2))) R_H =
        (-(1 + 3 * w) / 2) * (R_H / L_P ^ 2) := by
      unfold f8KomarEnergy f8HorizonVol
      field_simp [hPiNe, hLPne, hRne]; ring
    have hDV : f8PadmanabhanDVdt L_P
        (f8KomarEnergy (3 / (8 * Real.pi * L_P ^ 2 * R_H ^ 2))
          (w * (3 / (8 * Real.pi * L_P ^ 2 * R_H ^ 2))) R_H) k_B R_H =
        4 * Real.pi * R_H ^ 2 * ((3 * w + 3) / 2) := by
      rw [hEw, (hSimp L_P _ k_B R_H hLP hkB hR).2]
      field_simp [hLPne, hRne]; ring
    refine ⟨hDV, ?_⟩
    have hPosFactor : 0 < 4 * Real.pi * R_H ^ 2 := by positivity
    have hLP2Pos : 0 < L_P ^ 2 := by positivity
    constructor
    · intro hEq
      have hZero : f8PadmanabhanDVdt L_P
          (f8KomarEnergy (3 / (8 * Real.pi * L_P ^ 2 * R_H ^ 2))
            (w * (3 / (8 * Real.pi * L_P ^ 2 * R_H ^ 2))) R_H) k_B R_H = 0 := by
        unfold f8PadmanabhanDVdt
        rw [hEq, sub_self, mul_zero]
      rw [hDV] at hZero
      have hW0 : (3 * w + 3) / 2 = 0 :=
        (mul_eq_zero.mp hZero).resolve_left (ne_of_gt hPosFactor)
      linarith
    · intro hw
      have hZero : f8PadmanabhanDVdt L_P
          (f8KomarEnergy (3 / (8 * Real.pi * L_P ^ 2 * R_H ^ 2))
            (w * (3 / (8 * Real.pi * L_P ^ 2 * R_H ^ 2))) R_H) k_B R_H = 0 := by
        rw [hDV, hw]; ring
      unfold f8PadmanabhanDVdt at hZero
      have hSub0 : f8Nsur L_P R_H -
          f8Nbulk (f8KomarEnergy (3 / (8 * Real.pi * L_P ^ 2 * R_H ^ 2))
            (w * (3 / (8 * Real.pi * L_P ^ 2 * R_H ^ 2))) R_H) k_B R_H = 0 :=
        (mul_eq_zero.mp hZero).resolve_left (ne_of_gt hLP2Pos)
      exact sub_eq_zero.mp hSub0
  · intro R
    have hCPos : (0 : ℝ) < (cuspShell R : ℝ) := by exact_mod_cast f8_cuspShell_pos R
    have hBPos : (0 : ℝ) < (ballShell R : ℝ) := by exact_mod_cast f8_ballShell_pos R
    have hCIn : (17 : ℝ) * (f8CuspBallVol R : ℝ) < 18 * (cuspShell R : ℝ) := by
      exact_mod_cast f8_cusp_vol_lt_ratio R
    have hBIn : (17 : ℝ) * (f8BallVol3434 R : ℝ) < 18 * (ballShell R : ℝ) := by
      exact_mod_cast f8_ball_vol_lt_ratio R
    constructor
    · rw [div_lt_div_iff₀ hCPos (by norm_num : (0 : ℝ) < 17)]
      linarith
    · rw [div_lt_div_iff₀ hBPos (by norm_num : (0 : ℝ) < 17)]
      linarith
  · intro B
    refine ⟨max 1 (4 * B + 1), ?_, ?_⟩
    · exact lt_of_lt_of_le zero_lt_one (le_max_left _ _)
    · unfold f8FlatVolOverArea4D
      have hMax : 4 * B + 1 ≤ max 1 (4 * B + 1) := le_max_right _ _
      linarith


/-! ## Section 4: Hyperbolic `{3,4,3,4}` Cheeger Isoperimetric Residual Theorem -/

private theorem f8_exp_shell_pos (a : ℕ → ℝ) (lam : ℝ)
    (ha0 : 0 < a 0) (hlam : 1 < lam) (hStep : ∀ r : ℕ, lam * a r ≤ a (r + 1)) :
    ∀ r : ℕ, 0 < a r := by
  intro r
  induction r with
  | zero => exact ha0
  | succ m ih =>
    have h1 := hStep m
    nlinarith

private theorem f8_exp_shell_sum_bound (a : ℕ → ℝ) (lam : ℝ)
    (ha0 : 0 < a 0) (_hlam : 1 < lam) (hStep : ∀ r : ℕ, lam * a r ≤ a (r + 1)) :
    ∀ R : ℕ, (lam - 1) * (∑ r ∈ Finset.range (R + 1), a r) < lam * a R := by
  intro R
  induction R with
  | zero =>
    rw [Finset.sum_range_succ, Finset.sum_range_zero, zero_add]
    nlinarith
  | succ m ih =>
    rw [Finset.sum_range_succ]
    have h1 := hStep m
    nlinarith

private theorem f8_exp_shell_sum_ge_last (a : ℕ → ℝ) (lam : ℝ)
    (ha0 : 0 < a 0) (hlam : 1 < lam) (hStep : ∀ r : ℕ, lam * a r ≤ a (r + 1)) :
    ∀ R : ℕ, a R ≤ ∑ r ∈ Finset.range (R + 1), a r := by
  intro R
  rw [Finset.sum_range_succ]
  have hNonneg : 0 ≤ ∑ r ∈ Finset.range R, a r := by
    apply Finset.sum_nonneg
    intro r _
    exact le_of_lt (f8_exp_shell_pos a lam ha0 hlam hStep r)
  linarith

/-- Headline 4 (`Phase 8 Frontier 4` Hyperbolic `{3,4,3,4}` Cheeger Isoperimetric Residual):
    Epistemic separation (Tier A vs Tier B): `{3,4,3,4}` non-amenable Coxeter geometry supplies
    ONLY the dimensionless `O(1)` Cheeger boundary-to-volume factor `h_R ∈ (17/18, 1]` (Tier A).
    The IR flat-FRW energy-density scale `M_Pl^2 / R_H^2` multiplied by `h_R` below is an external
    holographic input (CKN / Padmanabhan, Tier B) and is NOT derived from UV `{3,4,3,4}` shell
    growth.
    1. For ANY discrete hyperbolic shell sequence `a : ℕ → ℝ` with `a 0 > 0` and exponential
       growth `a (r + 1) ≥ λ a r` (`λ > 1`), the boundary-to-volume Cheeger ratio
       `h_R = a R / (∑_{r=0}^R a r)` is strictly bounded below by `(λ - 1) / λ > 0` and at most
       `1` for EVERY radius `R : ℕ` (never vanishing as `R → ∞`), so multiplying by any external
       positive holographic IR scale `M_Pl^2 / R_H^2` preserves the exact `O(1)` bracket
       `((λ - 1) / λ) * (M_Pl^2 / R_H^2) < h_R * (M_Pl^2 / R_H^2) ≤ M_Pl^2 / R_H^2`;
    2. Unconditional `{3,4,3,4}` Coxeter instantiation (bridged directly to `Vibe.CuspGrowth`):
       BOTH `cuspShell` and `ballShell` satisfy `18 * a r ≤ a (r + 1)` (`λ = 18 > 11 > 1`) for
       ALL `r : ℕ`, giving `h_R > 17 / 18 > 10 / 11` for ALL `R : ℕ`, AND the sharper Coxeter
       growth bound `1827 / 100 * a r ≤ a (r + 1)` for ALL `r ≥ 1`. -/
theorem thm_f8_cc_hyperbolic_cheeger_isoperimetric_residual :
    (∀ (a : ℕ → ℝ) (lam M_Pl R_H : ℝ) (R : ℕ),
      0 < a 0 → 1 < lam → (∀ r : ℕ, lam * a r ≤ a (r + 1)) → 0 < M_Pl → 0 < R_H →
      let vol : ℝ := ∑ r ∈ Finset.range (R + 1), a r
      let h_R : ℝ := a R / vol
      0 < a R ∧
      0 < vol ∧
      (lam - 1) * vol < lam * a R ∧
      (lam - 1) / lam < h_R ∧
      h_R ≤ 1 ∧
      ((lam - 1) / lam) * (M_Pl ^ 2 / R_H ^ 2) < h_R * (M_Pl ^ 2 / R_H ^ 2) ∧
      h_R * (M_Pl ^ 2 / R_H ^ 2) ≤ M_Pl ^ 2 / R_H ^ 2) ∧
    (∀ R : ℕ,
      (10 : ℝ) / 11 < (17 : ℝ) / 18 ∧
      (17 : ℝ) / 18 < (cuspShell R : ℝ) / (∑ r ∈ Finset.range (R + 1), (cuspShell r : ℝ)) ∧
      (17 : ℝ) / 18 < (ballShell R : ℝ) / (∑ r ∈ Finset.range (R + 1), (ballShell r : ℝ))) ∧
    (∀ r : ℕ, 1 ≤ r →
      (11 : ℝ) < 1827 / 100 ∧
      (1827 / 100 : ℝ) * (cuspShell r : ℝ) ≤ (cuspShell (r + 1) : ℝ) ∧
      (1827 / 100 : ℝ) * (ballShell r : ℝ) ≤ (ballShell (r + 1) : ℝ)) := by
  have hGen : ∀ (a : ℕ → ℝ) (lam M_Pl R_H : ℝ) (R : ℕ),
      0 < a 0 → 1 < lam → (∀ r : ℕ, lam * a r ≤ a (r + 1)) → 0 < M_Pl → 0 < R_H →
      let vol : ℝ := ∑ r ∈ Finset.range (R + 1), a r
      let h_R : ℝ := a R / vol
      0 < a R ∧
      0 < vol ∧
      (lam - 1) * vol < lam * a R ∧
      (lam - 1) / lam < h_R ∧
      h_R ≤ 1 ∧
      ((lam - 1) / lam) * (M_Pl ^ 2 / R_H ^ 2) < h_R * (M_Pl ^ 2 / R_H ^ 2) ∧
      h_R * (M_Pl ^ 2 / R_H ^ 2) ≤ M_Pl ^ 2 / R_H ^ 2 := by
    intro a lam M_Pl R_H R ha0 hlam hStep hM hRH
    dsimp only
    have haRPos : 0 < a R := f8_exp_shell_pos a lam ha0 hlam hStep R
    have hGeLast : a R ≤ ∑ r ∈ Finset.range (R + 1), a r :=
      f8_exp_shell_sum_ge_last a lam ha0 hlam hStep R
    have hVolPos : 0 < ∑ r ∈ Finset.range (R + 1), a r := lt_of_lt_of_le haRPos hGeLast
    have hBound := f8_exp_shell_sum_bound a lam ha0 hlam hStep R
    have hlamPos : 0 < lam := by linarith
    have hCheegerLo : (lam - 1) / lam < a R / (∑ r ∈ Finset.range (R + 1), a r) := by
      rw [div_lt_div_iff₀ hlamPos hVolPos]
      linarith
    have hCheegerHi : a R / (∑ r ∈ Finset.range (R + 1), a r) ≤ 1 := by
      rw [div_le_iff₀ hVolPos, one_mul]
      exact hGeLast
    have hScalePos : 0 < M_Pl ^ 2 / R_H ^ 2 := by positivity
    refine ⟨haRPos, hVolPos, hBound, hCheegerLo, hCheegerHi, ?_, ?_⟩
    · exact mul_lt_mul_of_pos_right hCheegerLo hScalePos
    · calc (a R / ∑ r ∈ Finset.range (R + 1), a r) * (M_Pl ^ 2 / R_H ^ 2)
          ≤ 1 * (M_Pl ^ 2 / R_H ^ 2) := mul_le_mul_of_nonneg_right hCheegerHi (le_of_lt hScalePos)
        _ = M_Pl ^ 2 / R_H ^ 2 := one_mul _
  refine ⟨hGen, ?_, ?_⟩
  · intro R
    have hC0 : (0 : ℝ) < (cuspShell 0 : ℝ) := by exact_mod_cast f8_cuspShell_pos 0
    have hB0 : (0 : ℝ) < (ballShell 0 : ℝ) := by exact_mod_cast f8_ballShell_pos 0
    have hCStep : ∀ r : ℕ, (18 : ℝ) * (cuspShell r : ℝ) ≤ (cuspShell (r + 1) : ℝ) := by
      intro r
      exact_mod_cast thm_cusp_growth_ge_18.2 r
    have hBStep : ∀ r : ℕ, (18 : ℝ) * (ballShell r : ℝ) ≤ (ballShell (r + 1) : ℝ) := by
      intro r
      exact_mod_cast f8_ballShell_growth_ge_18 r
    have hC := (hGen (fun r => (cuspShell r : ℝ)) 18 1 1 R hC0 (by norm_num) hCStep
      one_pos one_pos).2.2.2.1
    have hB := (hGen (fun r => (ballShell r : ℝ)) 18 1 1 R hB0 (by norm_num) hBStep
      one_pos one_pos).2.2.2.1
    have h17 : ((18 : ℝ) - 1) / 18 = 17 / 18 := by norm_num
    rw [h17] at hC hB
    exact ⟨by norm_num, hC, hB⟩
  · intro r hr
    have hCR : (1827 : ℝ) * (cuspShell r : ℝ) ≤ 100 * (cuspShell (r + 1) : ℝ) := by
      exact_mod_cast (thm_cusp_and_ball_growth_rate_bounds.1 r hr).1
    have hBR : (1827 : ℝ) * (ballShell r : ℝ) ≤ 100 * (ballShell (r + 1) : ℝ) := by
      exact_mod_cast (thm_cusp_and_ball_growth_rate_bounds.2.1 r hr).1
    exact ⟨by norm_num, by linarith, by linarith⟩


/-! ## Section 5: De Sitter Horizon Entropy & `55`-to-`122` Order Hierarchy Theorem -/

/-- Bekenstein-Hawking de Sitter horizon entropy `S_dS = A_H / (4 L_P^2) = π R_H^2 / L_P^2`. -/
noncomputable def f8DeSitterEntropy (L_P R_H : ℝ) : ℝ :=
  Real.pi * R_H ^ 2 / L_P ^ 2

/-- Headline 5 (`Phase 8 Frontier 4` De Sitter Horizon Entropy & `55`-to-`122` Hierarchy):
    Convention: **unreduced Planck length** `L_P = √G` (and corresponding unreduced Planck mass
    `M_Pl = L_P^{-1} = G^{-1/2}` in natural units `ħ = c = 1`, distinct from the reduced Planck
    mass `M_Pl = (8 π G)^{-1/2}` used in Theorem 2).
    1. Exact de Sitter entropy area law `S_dS = A_H / (4 L_P^2)` and inverse-entropy cosmological
       constant relation `(L_P / R_H)^2 = π / S_dS` and `S_dS / π = (R_H / L_P)^2`;
    2. Exact 120-order and 122-order Planck vacuum suppression bounds:
       `R_H / L_P ≥ 10^60 ⇒ (L_P / R_H)^2 ≤ 1 / 10^120 ∧ S_dS / π ≥ 10^120`, and
       `R_H / L_P ≥ 10^61 ⇒ (L_P / R_H)^2 ≤ 1 / 10^122`;
    3. Exact 55-to-56-order electroweak vacuum-energy hierarchy over `ℝ`:
       `M_EW / M_Pl ≤ 1 / 10^16 ∧ R_H / L_P ≤ 10^60 ⇒ (M_EW / M_Pl)^4 / (L_P / R_H)^2 ≤ 10^56`,
       and within the observed window `M_EW / M_Pl ∈ [10^{-17}, 10^{-16}]`,
       `R_H / L_P ∈ [10^60, 10^61]`, the ratio lies strictly in `[10^52, 10^58]`;
    4. Exact physical rational witness over `ℚ` (`m_H = 125 GeV`, `v_EW = 246 GeV`,
       `ΔV_EW = (1/8) m_H^2 v_EW^2`, `ρ_Λ = 253 / 10^49 GeV^4`), proving
       `10^54 < ΔV_EW / ρ_Λ < 10^55` (the `~54.7` dex electroweak hierarchy). -/
theorem thm_f8_cc_horizon_entropy_and_hierarchy_bounds :
    (∀ (L_P R_H : ℝ), 0 < L_P → 0 < R_H →
      f8DeSitterEntropy L_P R_H = f8HorizonArea R_H / (4 * L_P ^ 2) ∧
      (L_P / R_H) ^ 2 = Real.pi / f8DeSitterEntropy L_P R_H ∧
      f8DeSitterEntropy L_P R_H / Real.pi = (R_H / L_P) ^ 2) ∧
    (∀ (L_P R_H : ℝ), 0 < L_P → 0 < R_H → (10 : ℝ) ^ 60 ≤ R_H / L_P →
      (L_P / R_H) ^ 2 ≤ 1 / (10 : ℝ) ^ 120 ∧
      (10 : ℝ) ^ 120 ≤ f8DeSitterEntropy L_P R_H / Real.pi) ∧
    (∀ (L_P R_H : ℝ), 0 < L_P → 0 < R_H → (10 : ℝ) ^ 61 ≤ R_H / L_P →
      (L_P / R_H) ^ 2 ≤ 1 / (10 : ℝ) ^ 122) ∧
    (∀ (M_EW M_Pl L_P R_H : ℝ), 0 < M_EW → 0 < M_Pl → 0 < L_P → 0 < R_H →
      M_EW / M_Pl ≤ 1 / (10 : ℝ) ^ 16 → R_H / L_P ≤ (10 : ℝ) ^ 60 →
      (M_EW / M_Pl) ^ 4 / (L_P / R_H) ^ 2 ≤ (10 : ℝ) ^ 56) ∧
    (∀ (M_EW M_Pl L_P R_H : ℝ), 0 < M_EW → 0 < M_Pl → 0 < L_P → 0 < R_H →
      1 / (10 : ℝ) ^ 17 ≤ M_EW / M_Pl → M_EW / M_Pl ≤ 1 / (10 : ℝ) ^ 16 →
      (10 : ℝ) ^ 60 ≤ R_H / L_P → R_H / L_P ≤ (10 : ℝ) ^ 61 →
      (10 : ℝ) ^ 52 ≤ (M_EW / M_Pl) ^ 4 / (L_P / R_H) ^ 2 ∧
      (M_EW / M_Pl) ^ 4 / (L_P / R_H) ^ 2 ≤ (10 : ℝ) ^ 58) ∧
    (let ΔV_EW : ℚ := (1 / 8 : ℚ) * (125 : ℚ) ^ 2 * (246 : ℚ) ^ 2
     let ρ_Λ : ℚ := (253 : ℚ) / (10 : ℚ) ^ 49
     (10 : ℚ) ^ 54 < ΔV_EW / ρ_Λ ∧ ΔV_EW / ρ_Λ < (10 : ℚ) ^ 55) := by
  have hPiNe : (Real.pi : ℝ) ≠ 0 := ne_of_gt Real.pi_pos
  have hEnt : ∀ (L_P R_H : ℝ), 0 < L_P → 0 < R_H →
      f8DeSitterEntropy L_P R_H = f8HorizonArea R_H / (4 * L_P ^ 2) ∧
      (L_P / R_H) ^ 2 = Real.pi / f8DeSitterEntropy L_P R_H ∧
      f8DeSitterEntropy L_P R_H / Real.pi = (R_H / L_P) ^ 2 := by
    intro L_P R_H hLP hR
    have hLPne : L_P ≠ 0 := ne_of_gt hLP
    have hRne : R_H ≠ 0 := ne_of_gt hR
    refine ⟨?_, ?_, ?_⟩
    · unfold f8DeSitterEntropy f8HorizonArea
      field_simp [hLPne]
    · unfold f8DeSitterEntropy
      field_simp [hPiNe, hLPne, hRne]
    · unfold f8DeSitterEntropy
      field_simp [hPiNe, hLPne]
  have hInvBound : ∀ (L_P R_H C : ℝ), 0 < L_P → 0 < R_H → 0 < C → C ≤ R_H / L_P →
      (L_P / R_H) ^ 2 ≤ 1 / C ^ 2 ∧ C ^ 2 ≤ (R_H / L_P) ^ 2 := by
    intro L_P R_H C hLP hR hC hGe
    have hLPne : L_P ≠ 0 := ne_of_gt hLP
    have hRne : R_H ≠ 0 := ne_of_gt hR
    have hSqGe : C ^ 2 ≤ (R_H / L_P) ^ 2 := by nlinarith
    have hC2Pos : 0 < C ^ 2 := by positivity
    have hInvEq : (L_P / R_H) ^ 2 = 1 / (R_H / L_P) ^ 2 := by
      field_simp [hLPne, hRne]
    have hInvLe : 1 / (R_H / L_P) ^ 2 ≤ 1 / C ^ 2 := by
      rw [div_le_div_iff₀ (by positivity) hC2Pos]
      linarith
    exact ⟨by rw [hInvEq]; exact hInvLe, hSqGe⟩
  refine ⟨hEnt, ?_, ?_, ?_, ?_, ?_⟩
  · intro L_P R_H hLP hR hGe
    have h1 := hInvBound L_P R_H ((10 : ℝ) ^ 60) hLP hR (by positivity) hGe
    have hPow : ((10 : ℝ) ^ 60) ^ 2 = (10 : ℝ) ^ 120 := by norm_num
    rw [hPow] at h1
    rw [(hEnt L_P R_H hLP hR).2.2]
    exact h1
  · intro L_P R_H hLP hR hGe
    have h1 := (hInvBound L_P R_H ((10 : ℝ) ^ 61) hLP hR (by positivity) hGe).1
    have hPow : ((10 : ℝ) ^ 61) ^ 2 = (10 : ℝ) ^ 122 := by norm_num
    rw [hPow] at h1
    exact h1
  · intro M_EW M_Pl L_P R_H hEW hPl hLP hR hRatio hHub
    have hLPne : L_P ≠ 0 := ne_of_gt hLP
    have hRne : R_H ≠ 0 := ne_of_gt hR
    have hRewrite : (M_EW / M_Pl) ^ 4 / (L_P / R_H) ^ 2 = (M_EW / M_Pl) ^ 4 * (R_H / L_P) ^ 2 := by
      field_simp [hLPne, hRne]
    rw [hRewrite]
    have hRPos : 0 < M_EW / M_Pl := by positivity
    have hHPos : 0 < R_H / L_P := by positivity
    have hEW4 : (M_EW / M_Pl) ^ 4 ≤ (1 / (10 : ℝ) ^ 16) ^ 4 :=
      f8_pow4_le_pow4 (le_of_lt hRPos) hRatio
    have hHub2 : (R_H / L_P) ^ 2 ≤ ((10 : ℝ) ^ 60) ^ 2 := by nlinarith
    have hMul : (M_EW / M_Pl) ^ 4 * (R_H / L_P) ^ 2 ≤
        (1 / (10 : ℝ) ^ 16) ^ 4 * ((10 : ℝ) ^ 60) ^ 2 :=
      mul_le_mul hEW4 hHub2 (by positivity) (by positivity)
    have hNum : (1 / (10 : ℝ) ^ 16) ^ 4 * ((10 : ℝ) ^ 60) ^ 2 = (10 : ℝ) ^ 56 := by norm_num
    linarith
  · intro M_EW M_Pl L_P R_H hEW hPl hLP hR hEWLo hEWHi hHLo hHHi
    have hLPne : L_P ≠ 0 := ne_of_gt hLP
    have hRne : R_H ≠ 0 := ne_of_gt hR
    have hRewrite : (M_EW / M_Pl) ^ 4 / (L_P / R_H) ^ 2 = (M_EW / M_Pl) ^ 4 * (R_H / L_P) ^ 2 := by
      field_simp [hLPne, hRne]
    rw [hRewrite]
    have hRPos : 0 < M_EW / M_Pl := by positivity
    have hHPos : 0 < R_H / L_P := by positivity
    have hEWLo4 : (1 / (10 : ℝ) ^ 17) ^ 4 ≤ (M_EW / M_Pl) ^ 4 :=
      f8_pow4_le_pow4 (by positivity) hEWLo
    have hHLo2 : ((10 : ℝ) ^ 60) ^ 2 ≤ (R_H / L_P) ^ 2 := by nlinarith
    have hLoMul : (1 / (10 : ℝ) ^ 17) ^ 4 * ((10 : ℝ) ^ 60) ^ 2 ≤
        (M_EW / M_Pl) ^ 4 * (R_H / L_P) ^ 2 :=
      mul_le_mul hEWLo4 hHLo2 (by positivity) (by positivity)
    have hLoNum : (1 / (10 : ℝ) ^ 17) ^ 4 * ((10 : ℝ) ^ 60) ^ 2 = (10 : ℝ) ^ 52 := by norm_num
    have hEWHi4 : (M_EW / M_Pl) ^ 4 ≤ (1 / (10 : ℝ) ^ 16) ^ 4 :=
      f8_pow4_le_pow4 (le_of_lt hRPos) hEWHi
    have hHHi2 : (R_H / L_P) ^ 2 ≤ ((10 : ℝ) ^ 61) ^ 2 := by nlinarith
    have hHiMul : (M_EW / M_Pl) ^ 4 * (R_H / L_P) ^ 2 ≤
        (1 / (10 : ℝ) ^ 16) ^ 4 * ((10 : ℝ) ^ 61) ^ 2 :=
      mul_le_mul hEWHi4 hHHi2 (by positivity) (by positivity)
    have hHiNum : (1 / (10 : ℝ) ^ 16) ^ 4 * ((10 : ℝ) ^ 61) ^ 2 = (10 : ℝ) ^ 58 := by norm_num
    exact ⟨by linarith, by linarith⟩
  · dsimp only
    constructor <;> norm_num


/-! ## Section 6: Exact Honest Scope Boundary (Weinberg No-Go vs Tier C Selection) -/

/-- Scale-invariant Weinberg dilation potential `V_dil(V_0, s) = V_0 * s^4` (`s = e^{φ/c} > 0`). -/
def f8WeinbergDilationPot (V_0 s : ℝ) : ℝ :=
  V_0 * s ^ 4

/-- FRW dark-energy-to-matter density ratio `Ω_Λ(a) / Ω_m(a) = ρ_Λ / (ρ_m0 / a^3)`. -/
noncomputable def f8OmegaRatio (ρ_Λ ρ_m0 a : ℝ) : ℝ :=
  ρ_Λ / (ρ_m0 / a ^ 3)

/-- Headline 6 (`Phase 8 Frontier 4` Honest Scope Boundary — Weinberg No-Go vs Tier C Selection):
    1. **Weinberg (1989) Dilation No-Go (Tier A):** For `V_dil(s) = V_0 s^4` at any non-degenerate
       metric scale `s > 0`, `dV_dil/ds = 4 V_0 s^3`, `s * (dV_dil/ds) = 4 V_dil(s)`, and BOTH
       equilibrium (`4 V_0 s^3 = 0`) and vanishing vacuum energy (`V_0 s^4 = 0`) hold if and only
       if `V_0 = 0` (exact fine-tuning; no finite non-degenerate equilibrium exists for `V_0 ≠ 0`);
    2. **Additive Potential Fine-Tuning Obstruction (Tier A):** For ANY differentiable local
       potential `V : ℝ → ℝ` with stationary point `HasDerivAt V 0 φ_*`, adding a constant radiative
       shift `V_0` preserves the stationary point `HasDerivAt (fun x => V x + V_0) 0 φ_*` while
       vanishing vacuum energy `V φ_* + V_0 = 0` holds if and only if `V_0 = -V φ_*`;
    3. **Unconstrained Integration Constant (Exact Tier C Boundary):** For EVERY target value
       `Λ_target ∈ ℝ` (whether `0`, `3 / R_H^2`, or any arbitrary value `Λ_target ≠ 3 / R_H^2`) and
       EVERY `κ ≠ 0`, `R = Λ_target • I_4, T = 0` is an exact vacuum solution of unimodular gravity
       (`frUnimodU R = κ • frUnimodU 0`, `G + Λ_target • I_4 = 0`), AND `R_avg = 4 Λ_target, T = 0`
       is an exact vacuum solution of Kaloper-Padilla sequestration (`G_0 = (-Λ_target) • I_4`,
       `-Tr(G_0) = 4 Λ_target`), proving that sequestration alone does NOT select `Λ_int = 3 / R_H^2`;
    4. **Cosmic Coincidence ("Why-Now") Scaling (Exact Tier C Boundary):** Along FRW expansion,
       `f8OmegaRatio ρ_Λ ρ_m0 (k * a) = k^3 * f8OmegaRatio ρ_Λ ρ_m0 a`, equality `Ω_Λ = Ω_m` occurs
       at the unique scale factor `a^3 = ρ_m0 / ρ_Λ`, and for observed `Ω_Λ = 69/100, Ω_m = 31/100`,
       today's ratio sits in `(2, 3)` whereas at `z = 10` (`a = 1/11`) it was `< 1 / 500`. -/
theorem thm_f8_cc_weinberg_nogo_and_tier_c_boundary :
    (∀ (V_0 s : ℝ), 0 < s →
      HasDerivAt (f8WeinbergDilationPot V_0) (4 * V_0 * s ^ 3) s ∧
      s * (4 * V_0 * s ^ 3) = 4 * f8WeinbergDilationPot V_0 s ∧
      (4 * V_0 * s ^ 3 = 0 ↔ V_0 = 0) ∧
      (f8WeinbergDilationPot V_0 s = 0 ↔ V_0 = 0)) ∧
    (∀ (V : ℝ → ℝ) (φ_star V_0 : ℝ),
      HasDerivAt V 0 φ_star →
      HasDerivAt (fun x : ℝ => V x + V_0) 0 φ_star ∧
      (V φ_star + V_0 = 0 ↔ V_0 = -V φ_star)) ∧
    (∀ (N : ℕ) (w : Fin N → ℝ) (Λ_target κ : ℝ), κ ≠ 0 →
      let R : Matrix (Fin 4) (Fin 4) ℝ := Λ_target • (1 : Matrix (Fin 4) (Fin 4) ℝ)
      let G : Matrix (Fin 4) (Fin 4) ℝ := R - (R.trace / 2) • (1 : Matrix (Fin 4) (Fin 4) ℝ)
      let G_kp : Matrix (Fin 4) (Fin 4) ℝ :=
        κ • ((0 : Matrix (Fin 4) (Fin 4) ℝ) -
          frKPLambdaBare w (fun _ : Fin N => (0 : Matrix (Fin 4) (Fin 4) ℝ))
            (4 * Λ_target) κ • 1)
      frUnimodU R = κ • frUnimodU (0 : Matrix (Fin 4) (Fin 4) ℝ) ∧
      G = (-Λ_target) • (1 : Matrix (Fin 4) (Fin 4) ℝ) ∧
      G + Λ_target • (1 : Matrix (Fin 4) (Fin 4) ℝ) = 0 ∧
      G_kp = (-Λ_target) • (1 : Matrix (Fin 4) (Fin 4) ℝ) ∧
      -G_kp.trace = 4 * Λ_target) ∧
    (∀ (ρ_Λ ρ_m0 a k : ℝ), 0 < ρ_Λ → 0 < ρ_m0 → 0 < a → 0 < k →
      f8OmegaRatio ρ_Λ ρ_m0 (k * a) = k ^ 3 * f8OmegaRatio ρ_Λ ρ_m0 a ∧
      (f8OmegaRatio ρ_Λ ρ_m0 a = 1 ↔ a ^ 3 = ρ_m0 / ρ_Λ)) ∧
    ((2 : ℝ) < f8OmegaRatio (69 / 100) (31 / 100) 1 ∧
      f8OmegaRatio (69 / 100) (31 / 100) 1 < 3 ∧
      f8OmegaRatio (69 / 100) (31 / 100) (1 / 11) < 1 / 500) := by
  have hTr1 : (1 : Matrix (Fin 4) (Fin 4) ℝ).trace = 4 := by
    simp [Matrix.trace_one]
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro V_0 s hs
    have hDeriv : HasDerivAt (f8WeinbergDilationPot V_0) (4 * V_0 * s ^ 3) s := by
      have h1 := (hasDerivAt_pow 4 s).const_mul V_0
      refine h1.congr_deriv ?_
      simp only [Nat.cast_ofNat, Nat.reduceSub]
      ring
    have hs4Pos : 0 < s ^ 4 := by positivity
    refine ⟨hDeriv, ?_, ?_, ?_⟩
    · unfold f8WeinbergDilationPot; ring
    · constructor
      · intro h0
        have h4s3 : 4 * s ^ 3 ≠ 0 := ne_of_gt (by positivity)
        have hEq : V_0 * (4 * s ^ 3) = 0 := by linear_combination h0
        exact (mul_eq_zero.mp hEq).resolve_right h4s3
      · intro hV0; rw [hV0]; ring
    · unfold f8WeinbergDilationPot
      constructor
      · intro h0
        exact (mul_eq_zero.mp h0).resolve_right (ne_of_gt hs4Pos)
      · intro hV0; rw [hV0]; ring
  · intro V φ_star V_0 hV
    have hShift : HasDerivAt (fun x : ℝ => V x + V_0) 0 φ_star := by
      have h1 := hV.add (hasDerivAt_const φ_star V_0)
      refine h1.congr_deriv ?_
      ring
    refine ⟨hShift, ?_⟩
    constructor
    · intro h; linarith
    · intro h; linarith
  · intro N w Λ_target κ hκ
    dsimp only
    have hU : frUnimodU (Λ_target • (1 : Matrix (Fin 4) (Fin 4) ℝ)) =
        κ • frUnimodU (0 : Matrix (Fin 4) (Fin 4) ℝ) := by
      ext a b
      simp only [frUnimodU, Matrix.trace_smul, Matrix.trace_zero, smul_eq_mul, hTr1,
        Matrix.sub_apply, Matrix.smul_apply, Matrix.zero_apply]
      ring
    have hG : Λ_target • (1 : Matrix (Fin 4) (Fin 4) ℝ) -
        ((Λ_target • (1 : Matrix (Fin 4) (Fin 4) ℝ)).trace / 2) •
          (1 : Matrix (Fin 4) (Fin 4) ℝ) =
        (-Λ_target) • (1 : Matrix (Fin 4) (Fin 4) ℝ) := by
      ext a b
      simp only [Matrix.trace_smul, smul_eq_mul, hTr1, Matrix.sub_apply, Matrix.smul_apply]
      ring
    have hGPlus : (-Λ_target) • (1 : Matrix (Fin 4) (Fin 4) ℝ) +
        Λ_target • (1 : Matrix (Fin 4) (Fin 4) ℝ) = 0 := by
      ext a b
      simp only [Matrix.add_apply, Matrix.smul_apply, smul_eq_mul, Matrix.zero_apply]
      ring
    have hKPdS := thm_f3_kaloper_padilla_sequestering_identity.2.2.2.2.2 N w Λ_target κ hκ
    refine ⟨hU, hG, ?_, hKPdS.1, hKPdS.2⟩
    rw [hG]
    exact hGPlus
  · intro ρ_Λ ρ_m0 a k hL hM ha hk
    have hLne : ρ_Λ ≠ 0 := ne_of_gt hL
    have hMne : ρ_m0 ≠ 0 := ne_of_gt hM
    have hane : a ≠ 0 := ne_of_gt ha
    have hkne : k ≠ 0 := ne_of_gt hk
    have hSimpR : ∀ x : ℝ, x ≠ 0 → f8OmegaRatio ρ_Λ ρ_m0 x = ρ_Λ * x ^ 3 / ρ_m0 := by
      intro x hx
      unfold f8OmegaRatio
      have hx3 : x ^ 3 ≠ 0 := pow_ne_zero 3 hx
      have hDen : ρ_m0 / x ^ 3 ≠ 0 := div_ne_zero hMne hx3
      rw [div_eq_iff hDen, eq_comm, div_mul_div_comm, div_eq_iff (mul_ne_zero hMne hx3)]
      ring
    refine ⟨?_, ?_⟩
    · rw [hSimpR (k * a) (mul_ne_zero hkne hane), hSimpR a hane]
      ring
    · rw [hSimpR a hane]
      constructor
      · intro h
        rw [div_eq_iff hMne, one_mul] at h
        rw [eq_div_iff hLne]
        rw [mul_comm]
        exact h
      · intro h
        rw [eq_div_iff hLne] at h
        rw [div_eq_iff hMne, one_mul]
        rw [mul_comm]
        exact h
  · unfold f8OmegaRatio
    refine ⟨by norm_num, by norm_num, by norm_num⟩

end Frontier8
end Vibe

end
